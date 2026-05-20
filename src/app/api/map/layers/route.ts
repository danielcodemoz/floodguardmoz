import { NextResponse } from "next/server";
import {
  fetchCycloneTracks,
  fetchRiverGauges,
  fetchSatelliteLayerConfig,
} from "@/lib/geospatial-layers";
import { apiCacheHeaders } from "@/lib/api-cache";

export async function GET() {
  const [cycloneTracks, riverGauges, satellite] = await Promise.allSettled([
    fetchCycloneTracks(),
    fetchRiverGauges(),
    fetchSatelliteLayerConfig(),
  ]);

  return NextResponse.json(
    {
      cycloneTracks: cycloneTracks.status === "fulfilled" ? cycloneTracks.value : [],
      riverGauges: riverGauges.status === "fulfilled" ? riverGauges.value : [],
      satellite:
        satellite.status === "fulfilled"
          ? satellite.value
          : { available: false, provider: "none" as const },
      updatedAt: new Date().toISOString(),
    },
    { headers: apiCacheHeaders() },
  );
}
