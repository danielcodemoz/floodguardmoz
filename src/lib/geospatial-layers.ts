import { MOZAMBIQUE_RIVER_GAUGES } from "@/lib/mozambique-sites";
import { getSentinelHubWmsConfig, isSentinelHubConfigured } from "@/lib/sentinel-hub";

const CACHE_MS = 20 * 60 * 1000;

type CacheEntry<T> = { at: number; data: T };

let cycloneCache: CacheEntry<CycloneTrack[]> | null = null;
let riverCache: CacheEntry<RiverGaugeReading[]> | null = null;
let satelliteCache: CacheEntry<SatelliteLayerConfig> | null = null;

export type CycloneTrack = {
  id: string;
  name: string;
  source: "gdacs" | "noaa-proxy";
  severity: string;
  coordinates: [number, number][];
  forecast?: boolean;
};

export type RiverGaugeReading = {
  id: string;
  name: string;
  river: string;
  province: string;
  lat: number;
  lng: number;
  dischargeM3s: number | null;
  dischargeMeanM3s: number | null;
  alertLevel: "normal" | "elevated" | "high";
  source: "glofas-open-meteo" | "unavailable";
  recordedAt: string;
};

export type SatelliteLayerConfig = {
  available: boolean;
  provider: "sentinel-hub" | "glofas-wms" | "none";
  wmsUrl?: string;
  wmsLayers?: string;
  attribution?: string;
  /** Pass as access_token query param for Sentinel Hub WMS when required */
  authToken?: string;
};

function fresh<T>(entry: CacheEntry<T> | null): entry is CacheEntry<T> {
  return !!entry && Date.now() - entry.at < CACHE_MS;
}

/** SW Indian Ocean + Mozambique bounding box for cyclone relevance. */
const MOZ_BBOX = { minLat: -30, maxLat: -8, minLng: 28, maxLng: 45 };

function inMozambiqueRegion(lat: number, lng: number): boolean {
  return (
    lat >= MOZ_BBOX.minLat &&
    lat <= MOZ_BBOX.maxLat &&
    lng >= MOZ_BBOX.minLng &&
    lng <= MOZ_BBOX.maxLng
  );
}

function coordsFromGeometry(geometry: unknown): [number, number][] {
  if (!geometry || typeof geometry !== "object") return [];
  const g = geometry as {
    type?: string;
    coordinates?: unknown;
  };
  const type = g.type;
  const c = g.coordinates;
  if (!c) return [];

  if (type === "Point" && Array.isArray(c) && c.length >= 2) {
    const lng = Number(c[0]);
    const lat = Number(c[1]);
    if (Number.isFinite(lat) && Number.isFinite(lng)) return [[lat, lng]];
  }

  if (type === "LineString" && Array.isArray(c)) {
    return c
      .map((pt) => {
        if (!Array.isArray(pt) || pt.length < 2) return null;
        return [Number(pt[1]), Number(pt[0])] as [number, number];
      })
      .filter((pt): pt is [number, number] => !!pt && Number.isFinite(pt[0]) && Number.isFinite(pt[1]));
  }

  if (type === "MultiLineString" && Array.isArray(c)) {
    const lines: [number, number][] = [];
    for (const line of c) {
      lines.push(...coordsFromGeometry({ type: "LineString", coordinates: line }));
    }
    return lines;
  }

  if (type === "Polygon" && Array.isArray(c) && Array.isArray(c[0])) {
    return coordsFromGeometry({ type: "LineString", coordinates: c[0] });
  }

  return [];
}

/** GDACS tropical cyclone tracks (public JTWC/NOAA-sourced global feed). */
export async function fetchCycloneTracks(): Promise<CycloneTrack[]> {
  if (fresh(cycloneCache)) return cycloneCache.data;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8_000);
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
        eventtype?: string;
        alertlevel?: string;
        episodealertlevel?: string;
        country?: string;
      };
      geometry?: unknown;
    }>;
  };

  const tcFeatures = (json.features ?? []).filter((f) => {
    const type = (f.properties?.eventtype ?? "").toUpperCase();
    if (type !== "TC") return false;
    const country = (f.properties?.country ?? "").toLowerCase();
    if (country.includes("mozambique")) return true;
    const coords = coordsFromGeometry(f.geometry);
    return coords.some(([lat, lng]) => inMozambiqueRegion(lat, lng));
  });

  const tracks: CycloneTrack[] = [];

  for (const feature of tcFeatures.slice(0, 6)) {
    const p = feature.properties ?? {};
    const eventId = p.eventid;
    let coordinates = coordsFromGeometry(feature.geometry);

    if (eventId) {
      try {
        const detail = await fetchGdacsEventTrack("TC", eventId);
        if (detail.length > 1) coordinates = detail;
      } catch {
        // keep list geometry
      }
    }

    if (!coordinates.length) continue;

    const level = p.episodealertlevel ?? p.alertlevel ?? "Green";
    tracks.push({
      id: `gdacs-tc-${eventId ?? tracks.length}`,
      name: p.eventname ?? "Tropical cyclone",
      source: "gdacs",
      severity: level,
      coordinates,
      forecast: level.toLowerCase().includes("orange") || level.toLowerCase().includes("red"),
    });
  }

  cycloneCache = { at: Date.now(), data: tracks };
  return tracks;
}

async function fetchGdacsEventTrack(eventType: string, eventId: number): Promise<[number, number][]> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 6_000);
  const res = await fetch(
    `https://www.gdacs.org/gdacsapi/api/events/geteventdata/${eventType}/${eventId}`,
    { signal: controller.signal, next: { revalidate: 600 } },
  );
  clearTimeout(timer);
  if (!res.ok) return [];

  const json = (await res.json()) as {
    features?: Array<{ geometry?: unknown }>;
    geometry?: unknown;
  };

  const all: [number, number][] = [];
  if (json.geometry) all.push(...coordsFromGeometry(json.geometry));
  for (const f of json.features ?? []) {
    all.push(...coordsFromGeometry(f.geometry));
  }
  return all;
}

function riverAlertLevel(
  discharge: number | null,
  mean: number | null,
): "normal" | "elevated" | "high" {
  if (discharge == null || mean == null || mean <= 0) return "normal";
  const ratio = discharge / mean;
  if (ratio >= 2.5) return "high";
  if (ratio >= 1.5) return "elevated";
  return "normal";
}

/** River discharge via Open-Meteo Flood API (GLOFAS ensemble). */
export async function fetchRiverGauges(): Promise<RiverGaugeReading[]> {
  if (fresh(riverCache)) return riverCache.data;

  const now = new Date().toISOString();
  const readings = await Promise.all(
    MOZAMBIQUE_RIVER_GAUGES.map(async (gauge) => {
      try {
        const url = new URL("https://flood-api.open-meteo.com/v1/forecast");
        url.searchParams.set("latitude", String(gauge.lat));
        url.searchParams.set("longitude", String(gauge.lng));
        url.searchParams.set("hourly", "river_discharge");
        url.searchParams.set("timezone", "Africa/Maputo");
        url.searchParams.set("forecast_days", "3");

        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 6_000);
        const res = await fetch(url.toString(), { signal: controller.signal, next: { revalidate: 900 } });
        clearTimeout(timer);
        if (!res.ok) throw new Error(`Flood API ${res.status}`);

        const json = (await res.json()) as {
          hourly?: {
            time?: string[];
            river_discharge?: Array<number | null>;
          };
        };

        const series = json.hourly?.river_discharge ?? [];
        const valid = series.filter((v): v is number => typeof v === "number" && Number.isFinite(v));
        const discharge = valid.length ? valid[valid.length - 1] : null;
        const mean =
          valid.length > 24
            ? valid.slice(0, -1).reduce((a, b) => a + b, 0) / (valid.length - 1)
            : valid.length
              ? valid.reduce((a, b) => a + b, 0) / valid.length
              : null;

        return {
          id: gauge.id,
          name: gauge.name,
          river: gauge.river,
          province: gauge.province,
          lat: gauge.lat,
          lng: gauge.lng,
          dischargeM3s: discharge,
          dischargeMeanM3s: mean,
          alertLevel: riverAlertLevel(discharge, mean),
          source: "glofas-open-meteo" as const,
          recordedAt: json.hourly?.time?.[json.hourly.time.length - 1] ?? now,
        };
      } catch {
        return {
          id: gauge.id,
          name: gauge.name,
          river: gauge.river,
          province: gauge.province,
          lat: gauge.lat,
          lng: gauge.lng,
          dischargeM3s: null,
          dischargeMeanM3s: null,
          alertLevel: "normal" as const,
          source: "unavailable" as const,
          recordedAt: now,
        };
      }
    }),
  );

  riverCache = { at: Date.now(), data: readings };
  return readings;
}

/** Satellite / inundation WMS layer (Sentinel Hub if configured, else GLOFAS flood extent). */
export async function fetchSatelliteLayerConfig(): Promise<SatelliteLayerConfig> {
  if (fresh(satelliteCache)) return satelliteCache.data;

  if (isSentinelHubConfigured()) {
    const sh = await getSentinelHubWmsConfig();
    if (sh) {
      const config: SatelliteLayerConfig = {
        available: true,
        provider: "sentinel-hub",
        wmsUrl: sh.url,
        wmsLayers: sh.layers,
        attribution: sh.attribution,
        authToken: sh.authToken,
      };
      satelliteCache = { at: Date.now(), data: config };
      return config;
    }
  }

  const config: SatelliteLayerConfig = {
    available: true,
    provider: "glofas-wms",
    wmsUrl: "https://ows.globalfloods.eu/glofas-ows/geonetwork/wms/glofas",
    wmsLayers: "ensemble_perturbed_forecast",
    attribution: "GLOFAS / Copernicus EMS",
  };
  satelliteCache = { at: Date.now(), data: config };
  return config;
}
