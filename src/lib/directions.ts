/** Driving route via OSRM (free, no API key). Returns [lat, lng][] for Leaflet. */
export async function fetchDrivingRoute(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): Promise<[number, number][]> {
  const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 10_000);
  const res = await fetch(url, { signal: controller.signal, next: { revalidate: 3600 } });
  clearTimeout(timer);

  if (!res.ok) throw new Error(`OSRM ${res.status}`);

  const json = (await res.json()) as {
    routes?: Array<{ geometry?: { coordinates?: [number, number][] } }>;
  };

  const coords = json.routes?.[0]?.geometry?.coordinates ?? [];
  return coords.map(([lng, lat]) => [lat, lng] as [number, number]);
}
