import { NextResponse } from "next/server";
import { fetchDrivingRoute } from "@/lib/directions";
import { apiCacheHeaders } from "@/lib/api-cache";

type CacheEntry = { at: number; coordinates: [number, number][] };
const ROUTE_CACHE = new Map<string, CacheEntry>();
const ROUTE_CACHE_TTL = 5 * 60 * 1000;
const ROUTE_CACHE_MAX = 200;

function roundCoord(n: number): number {
  return Math.round(n * 1000) / 1000;
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const fromLat = Number(searchParams.get("fromLat"));
  const fromLng = Number(searchParams.get("fromLng"));
  const toLat = Number(searchParams.get("toLat"));
  const toLng = Number(searchParams.get("toLng"));

  if (![fromLat, fromLng, toLat, toLng].every(Number.isFinite)) {
    return NextResponse.json({ error: "fromLat, fromLng, toLat, toLng required" }, { status: 400 });
  }

  const cacheKey = [fromLat, fromLng, toLat, toLng].map(roundCoord).join(",");
  const cached = ROUTE_CACHE.get(cacheKey);
  if (cached && Date.now() - cached.at < ROUTE_CACHE_TTL) {
    return NextResponse.json({ coordinates: cached.coordinates }, { headers: apiCacheHeaders() });
  }

  try {
    const coordinates = await fetchDrivingRoute(
      { lat: fromLat, lng: fromLng },
      { lat: toLat, lng: toLng },
    );
    if (ROUTE_CACHE.size >= ROUTE_CACHE_MAX) {
      const oldestKey = ROUTE_CACHE.keys().next().value;
      if (oldestKey) ROUTE_CACHE.delete(oldestKey);
    }
    ROUTE_CACHE.set(cacheKey, { at: Date.now(), coordinates });
    return NextResponse.json({ coordinates }, { headers: apiCacheHeaders() });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ coordinates: [], error: "Route unavailable" }, { status: 502 });
  }
}
