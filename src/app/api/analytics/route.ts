import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const floodTrend = [
    { year: "2021", events: 18 },
    { year: "2022", events: 22 },
    { year: "2023", events: 26 },
    { year: "2024", events: 31 },
    { year: "2025", events: 27 },
  ];

  const blackoutTrend = [
    { year: "2021", hours: 420 },
    { year: "2022", hours: 510 },
    { year: "2023", hours: 465 },
    { year: "2024", hours: 602 },
    { year: "2025", hours: 488 },
  ];

  const regions = await prisma.alert.groupBy({
    by: ["province"],
    where: { province: { not: null } },
    _count: { province: true },
    orderBy: { _count: { province: "desc" } },
    take: 8,
  });

  const reliability = regions.map((row, idx) => ({
    province: row.province ?? "National",
    score: Math.max(52, 94 - idx * 6 - Math.round(Math.random() * 4)),
  }));

  const climateSignal = floodTrend.map((point, idx) => ({
    season: point.year,
    anomaly: Number((0.35 + idx * 0.08 + Math.sin(idx) * 0.05).toFixed(2)),
  }));

  const totals = await prisma.$transaction([
    prisma.floodReport.count(),
    prisma.blackoutReport.count(),
    prisma.emergencyRequest.count(),
  ]);

  return NextResponse.json({
    floodTrend,
    blackoutTrend,
    regions,
    reliability,
    climateSignal,
    totals: {
      floodReports: totals[0],
      blackoutReports: totals[1],
      sosRequests: totals[2],
    },
  });
}
