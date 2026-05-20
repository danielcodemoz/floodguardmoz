import { KNOWN_SHELTERS, MOZAMBIQUE_WEATHER_SITES } from "@/lib/mozambique-sites";

const CACHE_MS = 15 * 60 * 1000;

type CacheEntry<T> = { at: number; data: T };

let weatherCache: CacheEntry<WeatherSnapshot[]> | null = null;
let hourlyCache: CacheEntry<ProvinceHourlyForecast[]> | null = null;
let alertsCache: CacheEntry<ExternalAlert[]> | null = null;
let shelterCache: CacheEntry<ExternalShelter[]> | null = null;

export type WeatherSnapshot = {
  province: string;
  district: string;
  temperature: number;
  humidity: number;
  rainfallMm: number;
  windSpeed: number;
  lightningProb: number;
  weatherCode: number;
  recordedAt: Date;
  source: "open-meteo";
};

export type ExternalAlert = {
  id: string;
  title: string;
  body: string;
  type: string;
  severity: string;
  province?: string;
  district?: string;
  lat?: number;
  lng?: number;
  active: boolean;
  source: "gdacs" | "community";
  metadata?: Record<string, unknown>;
};

export type HourlyPoint = {
  time: string;
  temperature: number;
  precipitation: number;
  windSpeed: number;
  humidity: number;
  weatherCode: number;
};

export type ProvinceHourlyForecast = {
  province: string;
  district: string;
  lat: number;
  lng: number;
  hours: HourlyPoint[];
  source: "open-meteo";
};

export type ExternalShelter = {
  id: string;
  name: string;
  province: string;
  lat: number;
  lng: number;
  capacity: number;
  occupied: number;
  accessibility?: string;
  hospital: boolean;
  source: "osm" | "known";
};

function fresh<T>(entry: CacheEntry<T> | null): entry is CacheEntry<T> {
  return !!entry && Date.now() - entry.at < CACHE_MS;
}

/** WMO weather code → rough thunderstorm probability (0–1). */
function lightningFromWeatherCode(code: number): number {
  if (code >= 95) return 0.85;
  if (code >= 80) return 0.55;
  if (code >= 61) return 0.25;
  return 0.05;
}

function gdacsSeverity(level: string): string {
  const n = level.toLowerCase();
  if (n.includes("red")) return "extreme";
  if (n.includes("orange")) return "high";
  if (n.includes("green")) return "moderate";
  return "info";
}

function eventType(code: string): string {
  const c = code.toUpperCase();
  if (c === "FL") return "flood";
  if (c === "TC" || c === "DR") return "cyclone";
  if (c === "EQ") return "earthquake";
  return "broadcast";
}

/** Live weather from Open-Meteo (free, no API key). */
export async function fetchLiveWeather(): Promise<WeatherSnapshot[]> {
  if (fresh(weatherCache)) return weatherCache.data;

  const lats = MOZAMBIQUE_WEATHER_SITES.map((s) => s.lat).join(",");
  const lngs = MOZAMBIQUE_WEATHER_SITES.map((s) => s.lng).join(",");

  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", lats);
  url.searchParams.set("longitude", lngs);
  url.searchParams.set(
    "current",
    "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
  );
  url.searchParams.set("timezone", "Africa/Maputo");
  url.searchParams.set("wind_speed_unit", "kmh");

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5_000);
  const res = await fetch(url.toString(), { signal: controller.signal, next: { revalidate: 900 } });
  clearTimeout(timer);
  if (!res.ok) throw new Error(`Open-Meteo ${res.status}`);

  const json = (await res.json()) as {
    current?: {
      temperature_2m: number | number[];
      relative_humidity_2m: number | number[];
      precipitation: number | number[];
      wind_speed_10m: number | number[];
      weather_code: number | number[];
    };
  };

  const now = new Date();
  const snapshots: WeatherSnapshot[] = [];
  const cur = json.current;

  if (cur && Array.isArray(cur.temperature_2m)) {
    const n = cur.temperature_2m.length;
    for (let i = 0; i < n && i < MOZAMBIQUE_WEATHER_SITES.length; i++) {
      const site = MOZAMBIQUE_WEATHER_SITES[i];
      const code = (cur.weather_code as number[])[i];
      snapshots.push({
        province: site.province,
        district: site.name,
        temperature: (cur.temperature_2m as number[])[i],
        humidity: (cur.relative_humidity_2m as number[])[i],
        rainfallMm: (cur.precipitation as number[])[i],
        windSpeed: (cur.wind_speed_10m as number[])[i],
        lightningProb: lightningFromWeatherCode(code),
        weatherCode: code,
        recordedAt: now,
        source: "open-meteo",
      });
    }
  } else if (cur && typeof cur.temperature_2m === "number") {
    const site = MOZAMBIQUE_WEATHER_SITES[0];
    snapshots.push({
      province: site.province,
      district: site.name,
      temperature: cur.temperature_2m,
      humidity: cur.relative_humidity_2m as number,
      rainfallMm: cur.precipitation as number,
      windSpeed: cur.wind_speed_10m as number,
      lightningProb: lightningFromWeatherCode(cur.weather_code as number),
      weatherCode: cur.weather_code as number,
      recordedAt: now,
      source: "open-meteo",
    });
  }

  if (!snapshots.length) {
    const results = await Promise.all(
      MOZAMBIQUE_WEATHER_SITES.map(async (site) => {
        const u = new URL("https://api.open-meteo.com/v1/forecast");
        u.searchParams.set("latitude", String(site.lat));
        u.searchParams.set("longitude", String(site.lng));
        u.searchParams.set(
          "current",
          "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
        );
        u.searchParams.set("timezone", "Africa/Maputo");
        u.searchParams.set("wind_speed_unit", "kmh");
        const r = await fetch(u.toString(), { next: { revalidate: 900 } });
        if (!r.ok) return null;
        const data = (await r.json()) as {
          current: {
            temperature_2m: number;
            relative_humidity_2m: number;
            precipitation: number;
            wind_speed_10m: number;
            weather_code: number;
          };
        };
        return {
          province: site.province,
          district: site.name,
          temperature: data.current.temperature_2m,
          humidity: data.current.relative_humidity_2m,
          rainfallMm: data.current.precipitation,
          windSpeed: data.current.wind_speed_10m,
          lightningProb: lightningFromWeatherCode(data.current.weather_code),
          weatherCode: data.current.weather_code,
          recordedAt: now,
          source: "open-meteo" as const,
        };
      }),
    );
    for (const row of results) {
      if (row) snapshots.push(row);
    }
  }

  if (snapshots.length) {
    weatherCache = { at: Date.now(), data: snapshots };
  }
  return snapshots;
}

/** 48-hour hourly forecast per weather site (Open-Meteo). */
export async function fetchHourlyForecasts(provinceFilter?: string): Promise<ProvinceHourlyForecast[]> {
  if (!provinceFilter && fresh(hourlyCache)) return hourlyCache.data;

  const sites = provinceFilter
    ? MOZAMBIQUE_WEATHER_SITES.filter((s) => s.province === provinceFilter)
    : [...MOZAMBIQUE_WEATHER_SITES];

  if (!sites.length) return [];

  async function fetchSiteHourly(site: (typeof sites)[number]): Promise<ProvinceHourlyForecast | null> {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", String(site.lat));
    url.searchParams.set("longitude", String(site.lng));
    url.searchParams.set(
      "hourly",
      "temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code",
    );
    url.searchParams.set("timezone", "Africa/Maputo");
    url.searchParams.set("wind_speed_unit", "kmh");
    url.searchParams.set("forecast_days", "2");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6_000);
    const res = await fetch(url.toString(), { signal: controller.signal, next: { revalidate: 900 } });
    clearTimeout(timer);
    if (!res.ok) return null;

    const json = (await res.json()) as {
      hourly?: {
        time: string[];
        temperature_2m: number[];
        relative_humidity_2m: number[];
        precipitation: number[];
        wind_speed_10m: number[];
        weather_code: number[];
      };
    };

    const hourly = json.hourly;
    if (!hourly?.time?.length) return null;

    const hours: HourlyPoint[] = hourly.time.map((time, idx) => ({
      time,
      temperature: hourly.temperature_2m[idx] ?? 0,
      precipitation: hourly.precipitation[idx] ?? 0,
      windSpeed: hourly.wind_speed_10m[idx] ?? 0,
      humidity: hourly.relative_humidity_2m[idx] ?? 0,
      weatherCode: hourly.weather_code[idx] ?? 0,
    }));

    return {
      province: site.province,
      district: site.name,
      lat: site.lat,
      lng: site.lng,
      hours,
      source: "open-meteo",
    };
  }

  const results = await Promise.all(sites.map((site) => fetchSiteHourly(site)));
  const forecasts = results.filter((f): f is ProvinceHourlyForecast => f !== null);

  if (!provinceFilter && forecasts.length) {
    hourlyCache = { at: Date.now(), data: forecasts };
  }
  return forecasts;
}

/** GDACS global disaster feed filtered for Mozambique. */
export async function fetchGdacsAlerts(): Promise<ExternalAlert[]> {
  if (fresh(alertsCache)) return alertsCache.data;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5_000);
  const res = await fetch("https://www.gdacs.org/gdacsapi/api/events/geteventlist/MAP", {
    signal: controller.signal,
    next: { revalidate: 600 },
  });
  clearTimeout(timer);
  if (!res.ok) throw new Error(`GDACS ${res.status}`);

  const json = (await res.json()) as {
    features?: Array<{
      properties?: {
        eventid?: number;
        eventname?: string;
        description?: string;
        htmldescription?: string;
        alertlevel?: string;
        episodealertlevel?: string;
        country?: string;
        eventtype?: string;
        fromdate?: string;
        todate?: string;
        severitydata?: { severitytext?: string };
      };
      geometry?: { coordinates?: [number, number] };
    }>;
  };

  const alerts: ExternalAlert[] = (json.features ?? [])
    .filter((f) => {
      const country = (f.properties?.country ?? "").toLowerCase();
      return country.includes("mozambique");
    })
    .map((f) => {
      const p = f.properties ?? {};
      const level = p.episodealertlevel ?? p.alertlevel ?? "Green";
      const coords = f.geometry?.coordinates;
      return {
        id: `gdacs-${p.eventid ?? Math.random()}`,
        title: p.eventname ?? "GDACS event",
        body: (p.description ?? p.htmldescription ?? p.severitydata?.severitytext ?? "").slice(0, 500),
        type: eventType(p.eventtype ?? ""),
        severity: gdacsSeverity(level),
        lat: coords?.[1],
        lng: coords?.[0],
        active: true,
        source: "gdacs" as const,
        metadata: { alertLevel: level, eventType: p.eventtype },
      };
    });

  alertsCache = { at: Date.now(), data: alerts };
  return alerts;
}

/** Hospitals & assembly points from OpenStreetMap Overpass (free). */
export async function fetchOsmShelters(): Promise<ExternalShelter[]> {
  if (fresh(shelterCache)) return shelterCache.data;

  const query = `
    [out:json][timeout:8];
    area["ISO3166-1"="MZ"]->.mz;
    (
      node["amenity"="hospital"](area.mz);
      way["amenity"="hospital"](area.mz);
      node["amenity"="clinic"]["healthcare"="hospital"](area.mz);
    );
    out center 25;
  `;

  const shelters: ExternalShelter[] = KNOWN_SHELTERS.map((s, i) => ({
    id: `known-${i}`,
    name: s.name,
    province: s.province,
    lat: s.lat,
    lng: s.lng,
    capacity: s.capacity,
    occupied: Math.floor(s.capacity * 0.35),
    accessibility: s.accessibility,
    hospital: s.hospital,
    source: "known" as const,
  }));

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6_000);
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `data=${encodeURIComponent(query)}`,
      signal: controller.signal,
      next: { revalidate: 86400 },
    });
    clearTimeout(timer);
    if (res.ok) {
      const json = (await res.json()) as {
        elements?: Array<{
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: { name?: string; "addr:province"?: string; capacity?: string };
        }>;
      };

      for (const el of json.elements ?? []) {
        const lat = el.lat ?? el.center?.lat;
        const lng = el.lon ?? el.center?.lon;
        const name = el.tags?.name;
        if (!lat || !lng || !name) continue;
        if (shelters.some((s) => s.name === name)) continue;
        shelters.push({
          id: `osm-${el.id}`,
          name,
          province: el.tags?.["addr:province"] ?? "Mozambique",
          lat,
          lng,
          capacity: Number(el.tags?.capacity) || 300,
          occupied: 0,
          accessibility: "OpenStreetMap — confirm locally before travel",
          hospital: true,
          source: "osm",
        });
      }
    }
  } catch {
    // Known shelters still returned
  }

  shelterCache = { at: Date.now(), data: shelters.slice(0, 40) };
  return shelterCache.data;
}
