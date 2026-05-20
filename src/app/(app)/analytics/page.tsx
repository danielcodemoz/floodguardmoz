"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";

const AnalyticsCharts = dynamic(
  () => import("@/components/analytics/analytics-charts").then((m) => m.AnalyticsCharts),
  { ssr: false, loading: () => <Skeleton className="h-[520px] w-full rounded-xl" /> },
);

type AnalyticsPayload = {
  floodTrend: Array<{ year: string; events: number }>;
  blackoutTrend: Array<{ year: string; hours: number }>;
  regions: Array<{ province: string | null; _count: { province?: number; _all?: number } }>;
  reliability: Array<{ province: string; score: number }>;
  climateSignal: Array<{ season: string; anomaly: number }>;
  totals: { floodReports: number; blackoutReports: number; sosRequests: number };
};

export default function AnalyticsPage() {
  const { locale } = useLocale();
  const [data, setData] = useState<AnalyticsPayload | null>(null);

  useEffect(() => {
    void fetchJsonCached<AnalyticsPayload>("/api/analytics").then(setData);
  }, []);

  const regionChart =
    data?.regions?.map((row) => ({
      province: row.province ?? "National",
      reports: row._count.province ?? row._count._all ?? 0,
    })) ?? [];

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/analytics", locale),
        data
          ? [
              {
                heading: t("analytics", "title", locale),
                lines: [
                  `${t("analytics", "totalsFlood", locale)}: ${data.totals.floodReports}`,
                  `${t("analytics", "totalsBlackout", locale)}: ${data.totals.blackoutReports}`,
                  `${t("analytics", "totalsSos", locale)}: ${data.totals.sosRequests}`,
                ],
              },
              {
                heading: t("analytics", "chartFloodFreq", locale),
                lines: data.floodTrend.map((row) => `${row.year}: ${row.events}`),
              },
              {
                heading: t("analytics", "chartBlackout", locale),
                lines: data.blackoutTrend.map((row) => `${row.year}: ${row.hours}h`),
              },
              {
                heading: t("analytics", "provinceDensity", locale),
                lines: regionChart.map((row) => `${row.province}: ${row.reports}`),
              },
              {
                heading: t("analytics", "reliability", locale),
                lines: data.reliability.map((row) => `${row.province}: ${row.score}%`),
              },
              {
                heading: t("analytics", "climate", locale),
                lines: data.climateSignal.map((row) => `${row.season}: ${row.anomaly > 0 ? "+" : ""}${row.anomaly}%`),
              },
            ]
          : [{ heading: t("analytics", "title", locale), lines: [t("analytics", "subtitle", locale)] }],
        t("analytics", "subtitle", locale),
      ),
    [locale, data, regionChart],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-16">
      <div>
        <h2 className="text-2xl font-bold">{t("analytics", "title", locale)}</h2>
        <p className="mt-2 text-muted-foreground">{t("analytics", "subtitle", locale)}</p>
      </div>

      {!data ? (
        <Skeleton className="h-32 w-full rounded-xl" />
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>{t("analytics", "totalsFlood", locale)}</CardTitle>
              <CardDescription>{t("analytics", "totalsFloodDesc", locale)}</CardDescription>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">{data.totals.floodReports}</CardContent>
          </Card>
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>{t("analytics", "totalsBlackout", locale)}</CardTitle>
              <CardDescription>{t("analytics", "totalsBlackoutDesc", locale)}</CardDescription>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">{data.totals.blackoutReports}</CardContent>
          </Card>
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>{t("analytics", "totalsSos", locale)}</CardTitle>
              <CardDescription>{t("analytics", "totalsSosDesc", locale)}</CardDescription>
            </CardHeader>
            <CardContent className="text-3xl font-semibold">{data.totals.sosRequests}</CardContent>
          </Card>
        </div>
      )}

      {data ? (
        <AnalyticsCharts
          locale={locale}
          floodTrend={data.floodTrend}
          blackoutTrend={data.blackoutTrend}
          regionChart={regionChart}
          reliability={data.reliability}
          climateSignal={data.climateSignal}
        />
      ) : (
        <Skeleton className="h-[520px] w-full rounded-xl" />
      )}
    </div>
  );
}
