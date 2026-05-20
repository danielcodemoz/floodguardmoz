import { NextResponse } from "next/server";
import { fetchOsmShelters } from "@/lib/external-apis";
import { apiCacheHeaders } from "@/lib/api-cache";
import { prisma } from "@/lib/prisma";

export async function GET() {
  let external: Awaited<ReturnType<typeof fetchOsmShelters>> = [];
  let source: "osm" | "database" | "mixed" = "database";

  try {
    external = await fetchOsmShelters();
    if (external.length) {
      source = "osm";
      const shelters = external.slice(0, 50).map((s) => ({
        id: `live-${s.id}`,
        name: s.name,
        province: s.province,
        lat: s.lat,
        lng: s.lng,
        capacity: s.capacity,
        occupied: s.occupied,
        accessibility: s.accessibility ?? null,
        hospital: s.hospital,
      }));
      const safeZones = await prisma.safeZone.findMany({ orderBy: { province: "asc" } });
      return NextResponse.json(
        { shelters, safeZones, source, count: shelters.length },
        { headers: apiCacheHeaders() },
      );
    }
  } catch {
    // fall back to seeded shelters
  }

  const shelters = await prisma.shelter.findMany({ orderBy: { province: "asc" } });
  const safeZones = await prisma.safeZone.findMany({ orderBy: { province: "asc" } });

  return NextResponse.json(
    { shelters, safeZones, source, count: shelters.length },
    { headers: apiCacheHeaders() },
  );
}
