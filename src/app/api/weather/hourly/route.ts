import { NextResponse } from "next/server";
import { fetchHourlyForecasts } from "@/lib/external-apis";
import { apiCacheHeaders } from "@/lib/api-cache";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const province = searchParams.get("province") ?? undefined;

  try {
    const forecasts = await fetchHourlyForecasts(province);
    const primary = forecasts[0];
    return NextResponse.json(
      {
        forecasts,
        province: province ?? null,
        source: "open-meteo" as const,
        updatedAt: primary?.hours[primary.hours.length - 1]?.time ?? null,
      },
      { headers: apiCacheHeaders() },
    );
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { forecasts: [], province: province ?? null, source: "unavailable", updatedAt: null },
      { status: 200, headers: apiCacheHeaders() },
    );
  }
}
