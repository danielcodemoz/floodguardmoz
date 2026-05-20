"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { format, parseISO } from "date-fns";
import { CloudOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { WeatherProvinceGrid } from "@/components/weather/weather-province-grid";
import { WeatherProvinceHero } from "@/components/weather/weather-province-hero";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { MOZAMBIQUE_WEATHER_SITES } from "@/lib/mozambique-sites";
import type { HourlyChartPoint } from "@/components/weather/hourly-forecast-chart";

const HourlyForecastChart = dynamic(
  () =>
    import("@/components/weather/hourly-forecast-chart").then((m) => m.HourlyForecastChart),
  { ssr: false, loading: () => <Skeleton className="h-full w-full rounded-lg" /> },
);

type WeatherRow = {
  province: string;
  district?: string | null;
  rainfallMm: number;
  windSpeed: number;
  humidity: number;
  temperature: number;
  lightningProb: number;
  weatherCode?: number;
  recordedAt?: string;
};

type HourlyPoint = {
  time: string;
  temperature: number;
  precipitation: number;
  windSpeed: number;
  humidity: number;
  weatherCode: number;
};

const PROVINCES = [...new Set(MOZAMBIQUE_WEATHER_SITES.map((s) => s.province))];

function weatherCondition(row: WeatherRow, locale: Parameters<typeof t>[2]): string {
  if (row.lightningProb > 0.5) return t("weather", "stormRisk", locale);
  if (row.rainfallMm > 2) return t("weather", "rainLikely", locale);
  return t("weather", "clear", locale);
}

export default function WeatherLabPage() {
  const { locale } = useLocale();
  const [rows, setRows] = useState<WeatherRow[]>([]);
  const [source, setSource] = useState<string>("");
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [selectedProvince, setSelectedProvince] = useState<string>(PROVINCES[0]);
  const [hourlyPoints, setHourlyPoints] = useState<HourlyPoint[]>([]);
  const [hourlyLoading, setHourlyLoading] = useState(true);

  useEffect(() => {
    void fetchJsonCached<{ weather: WeatherRow[]; source?: string; updatedAt?: string }>(
      "/api/weather",
    ).then((data) => {
      setRows(data.weather);
      setSource(data.source ?? "");
      setUpdatedAt(data.updatedAt ?? null);
    });
  }, []);

  useEffect(() => {
    if (!selectedProvince) return;
    setHourlyLoading(true);
    void fetch(`/api/weather/hourly?province=${encodeURIComponent(selectedProvince)}`)
      .then((r) => r.json())
      .then((data: { forecasts: Array<{ province: string; hours: HourlyPoint[] }> }) => {
        const match =
          data.forecasts?.find((f) => f.province === selectedProvince) ?? data.forecasts?.[0];
        setHourlyPoints(match?.hours ?? []);
      })
      .catch(() => setHourlyPoints([]))
      .finally(() => setHourlyLoading(false));
  }, [selectedProvince]);

  const selectedRow = useMemo(
    () => rows.find((r) => r.province === selectedProvince) ?? null,
    [rows, selectedProvince],
  );

  const chartData: HourlyChartPoint[] = useMemo(
    () =>
      hourlyPoints.map((h) => {
        let label = h.time;
        try {
          label = format(parseISO(h.time), "HH:mm");
        } catch {
          // keep raw
        }
        return {
          time: h.time,
          label,
          temperature: Math.round(h.temperature * 10) / 10,
          precipitation: Math.round(h.precipitation * 10) / 10,
          windSpeed: Math.round(h.windSpeed),
        };
      }),
    [hourlyPoints],
  );

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/weather", locale),
        [
          {
            heading: t("weather", "hourlyTitle", locale),
            icon: "~",
            lines: chartData.length
              ? chartData.map(
                  (h) =>
                    `${h.label}: ${h.temperature}°C, ${h.precipitation}mm rain, ${h.windSpeed} km/h wind`,
                )
              : [t("weather", "hourlyCaption", locale)],
          },
          {
            heading: t("weather", "allProvinces", locale),
            icon: "~",
            table: rows.length
              ? {
                  columns: [
                    t("dashboard", "weatherTitle", locale),
                    "Condition",
                    "Temp (°C)",
                    `${t("dashboard", "rain", locale)} (mm)`,
                    `${t("dashboard", "wind", locale)} (km/h)`,
                    `${t("dashboard", "humidity", locale)} (%)`,
                    `${t("weather", "lightningLabel", locale)} (%)`,
                  ],
                  rows: rows.map((row) => [
                    row.district ? `${row.province} · ${row.district}` : row.province,
                    weatherCondition(row, locale),
                    `${Math.round(row.temperature)}`,
                    row.rainfallMm.toFixed(1),
                    `${Math.round(row.windSpeed)}`,
                    `${Math.round(row.humidity)}`,
                    `${Math.round(row.lightningProb * 100)}`,
                  ]),
                }
              : undefined,
            lines: rows.length ? undefined : [t("weather", "chartCaption", locale)],
          },
        ],
        t("weather", "subtitle", locale),
      ),
    [locale, rows, chartData],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-16">
      <PageHeader title={t("weather", "title", locale)} description={t("weather", "subtitle", locale)}>
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <Badge variant="success">{t("dashboard", "liveData", locale)}</Badge>
          {source ? <Badge variant="outline">{t("weather", "dataSource", locale)}</Badge> : null}
        </div>
      </PageHeader>

      <Card className="border-border shadow-sm">
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <CardTitle className="text-lg">{t("weather", "hourlyTitle", locale)}</CardTitle>
              <p className="text-sm text-muted-foreground">{t("weather", "hourlyCaption", locale)}</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="province-select">{t("weather", "selectProvince", locale)}</Label>
              <Select value={selectedProvince} onValueChange={setSelectedProvince}>
                <SelectTrigger id="province-select" className="w-[220px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVINCES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          {updatedAt ? (
            <p className="text-xs text-muted-foreground">
              {t("weather", "updated", locale)}: {new Date(updatedAt).toLocaleString()}
            </p>
          ) : null}
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-[minmax(260px,1fr)_minmax(0,2fr)]">
            <WeatherProvinceHero row={selectedRow} locale={locale} />
            <div className="h-80 rounded-xl border border-border bg-muted/20 p-3 md:h-auto md:min-h-[280px]">
              {hourlyLoading ? (
                <Skeleton className="h-full w-full rounded-lg" />
              ) : chartData.length ? (
                <HourlyForecastChart data={chartData} />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
                  <CloudOff className="h-10 w-10 text-muted-foreground/60" />
                  <p className="text-sm text-muted-foreground">
                    {t("weather", "hourlyUnavailable", locale)}
                  </p>
                  <p className="text-xs text-muted-foreground/80">
                    {t("weather", "hourlyCaption", locale)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle className="text-lg">{t("weather", "snapshotTitle", locale)}</CardTitle>
          <p className="text-sm text-muted-foreground">{t("weather", "visualCaption", locale)}</p>
        </CardHeader>
        <CardContent>
          {!rows.length ? (
            <Skeleton className="h-32 w-full rounded-lg" />
          ) : (
            <WeatherProvinceGrid rows={rows} locale={locale} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
