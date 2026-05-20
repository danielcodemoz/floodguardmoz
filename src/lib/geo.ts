export type GeoPlace = {
  province: string;
  district: string;
  neighborhood: string;
};

const CACHE_PREFIX = "fg-geo:";
const TTL_MS = 24 * 60 * 60 * 1000;

const memoryCache = new Map<string, GeoPlace>();
const inflight = new Map<string, Promise<GeoPlace>>();

function bucketKey(lat: number, lng: number): string {
  // 0.01° ≈ 1.1 km — coarse enough to dedupe nearby reads.
  return `${CACHE_PREFIX}${lat.toFixed(2)}_${lng.toFixed(2)}`;
}

function readSession(key: string): GeoPlace | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { at: number; place: GeoPlace };
    if (Date.now() - parsed.at > TTL_MS) return null;
    return parsed.place;
  } catch {
    return null;
  }
}

function writeSession(key: string, place: GeoPlace) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), place }));
  } catch {
    // storage full or unavailable — ignore
  }
}

export async function reverseGeocode(lat: number, lng: number): Promise<GeoPlace> {
  const key = bucketKey(lat, lng);

  const mem = memoryCache.get(key);
  if (mem) return mem;

  const session = readSession(key);
  if (session) {
    memoryCache.set(key, session);
    return session;
  }

  const existing = inflight.get(key);
  if (existing) return existing;

  const promise = (async () => {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat.toFixed(4)}&lon=${lng.toFixed(4)}`;
    try {
      const res = await fetch(url, {
        headers: {
          "Accept-Language": "en",
        },
      });
      if (!res.ok) return fallbackPlace(lat, lng);
      const data = (await res.json()) as {
        address?: Record<string, string>;
        display_name?: string;
      };
      const addr = data.address ?? {};
      const province =
        addr.state || addr.region || addr.county || addr.city || addr.town || "Mozambique";
      const district =
        addr.city_district ||
        addr.city ||
        addr.town ||
        addr.village ||
        addr.hamlet ||
        addr.suburb ||
        "District pending";
      const neighborhood =
        addr.suburb ||
        addr.neighbourhood ||
        addr.quarter ||
        addr.hamlet ||
        data.display_name?.split(",")[0] ||
        "Neighborhood pending";
      const place: GeoPlace = { province, district, neighborhood };
      memoryCache.set(key, place);
      writeSession(key, place);
      return place;
    } catch {
      const fb = fallbackPlace(lat, lng);
      memoryCache.set(key, fb);
      return fb;
    } finally {
      inflight.delete(key);
    }
  })();

  inflight.set(key, promise);
  return promise;
}

export function fallbackPlace(lat: number, lng: number): GeoPlace {
  return {
    province: lat < -22 ? "Southern corridor" : lat < -18 ? "Central Zambezi" : "Northern plateau",
    district: `Grid ${Math.abs(lat).toFixed(1)}°S / ${Math.abs(lng).toFixed(1)}°E`,
    neighborhood: "GPS vicinity",
  };
}
