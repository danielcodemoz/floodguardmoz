import { NextResponse } from "next/server";
import { fetchGdacsAlerts } from "@/lib/external-apis";
import { apiCacheHeaders } from "@/lib/api-cache";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const dbAlerts = await prisma.alert.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  let gdacs: Awaited<ReturnType<typeof fetchGdacsAlerts>> = [];
  try {
    gdacs = await fetchGdacsAlerts();
  } catch {
    // DB + community alerts still available
  }

  const merged = [
    ...gdacs.map((a) => ({
      id: a.id,
      title: a.title,
      body: a.body,
      type: a.type,
      severity: a.severity,
      province: a.province ?? null,
      district: a.district ?? null,
      lat: a.lat ?? null,
      lng: a.lng ?? null,
      active: true,
      metadata: { ...a.metadata, source: "gdacs" },
      createdAt: new Date().toISOString(),
    })),
    ...dbAlerts.map((a) => ({
      ...a,
      metadata: { ...(a.metadata as object), source: "community" },
    })),
  ];

  return NextResponse.json(
    {
      alerts: merged.slice(0, 60),
      sources: { gdacs: gdacs.length, community: dbAlerts.length },
    },
    { headers: apiCacheHeaders() },
  );
}
