import { NextResponse } from "next/server";
import { fetchLiveWeather } from "@/lib/external-apis";
import { apiCacheHeaders } from "@/lib/api-cache";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const province = searchParams.get("province");

  try {
    const live = await fetchLiveWeather();
    if (live.length) {
      const filtered = province ? live.filter((r) => r.province === province) : live;
      const slice = province ? filtered.slice(0, 6) : filtered.slice(0, 50);
      return NextResponse.json(
        {
          weather: slice.map((row) => ({
            province: row.province,
            district: row.district,
            recordedAt: row.recordedAt,
            temperature: row.temperature,
            humidity: row.humidity,
            rainfallMm: row.rainfallMm,
            windSpeed: row.windSpeed,
            lightningProb: row.lightningProb,
            weatherCode: row.weatherCode,
          })),
          source: "open-meteo" as const,
          updatedAt: slice[0]?.recordedAt ?? null,
        },
        { headers: apiCacheHeaders() },
      );
    }
  } catch {
    // fall through to database
  }

  const rows = await prisma.weatherData.findMany({
    where: province ? { province } : undefined,
    orderBy: { recordedAt: "desc" },
    take: province ? 6 : 50,
  });

  return NextResponse.json(
    {
      weather: rows,
      source: "database" as const,
      updatedAt: rows[0]?.recordedAt ?? null,
    },
    { headers: apiCacheHeaders() },
  );
}
