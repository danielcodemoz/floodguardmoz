"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer } from "@/components/charts/chart-container";
import { t, type Locale } from "@/lib/i18n";

type AnalyticsChartsProps = {
  locale: Locale;
  floodTrend: Array<{ year: string; events: number }>;
  blackoutTrend: Array<{ year: string; hours: number }>;
  regionChart: Array<{ province: string; reports: number }>;
  reliability: Array<{ province: string; score: number }>;
  climateSignal: Array<{ season: string; anomaly: number }>;
};

export function AnalyticsCharts({
  locale,
  floodTrend,
  blackoutTrend,
  regionChart,
  reliability,
  climateSignal,
}: AnalyticsChartsProps) {
  return (
    <>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>{t("analytics", "chartFloodFreq", locale)}</CardTitle>
            <CardDescription>{t("analytics", "chartFloodDesc", locale)}</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ChartContainer className="h-full">
              {({ width, height }) => (
                <AreaChart width={width} height={height} data={floodTrend}>
                  <defs>
                    <linearGradient id="floodFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.7} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" opacity={0.25} />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="events"
                    stroke="#0284c7"
                    fillOpacity={1}
                    fill="url(#floodFill)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              )}
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>{t("analytics", "chartBlackout", locale)}</CardTitle>
            <CardDescription>{t("analytics", "chartBlackoutDesc", locale)}</CardDescription>
          </CardHeader>
          <CardContent className="h-72">
            <ChartContainer className="h-full">
              {({ width, height }) => (
                <LineChart width={width} height={height} data={blackoutTrend}>
                  <CartesianGrid strokeDasharray="3 6" opacity={0.25} />
                  <XAxis dataKey="year" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="hours"
                    stroke="#f97316"
                    strokeWidth={2}
                    dot={{ r: 3 }}
                    isAnimationActive={false}
                  />
                </LineChart>
              )}
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>{t("analytics", "provinceDensity", locale)}</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ChartContainer className="h-full">
              {({ width, height }) => (
                <BarChart width={width} height={height} data={regionChart}>
                  <CartesianGrid strokeDasharray="3 6" opacity={0.25} />
                  <XAxis dataKey="province" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="reports" fill="#6366f1" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              )}
            </ChartContainer>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardHeader>
            <CardTitle>{t("analytics", "reliability", locale)}</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            <ChartContainer className="h-full">
              {({ width, height }) => (
                <LineChart width={width} height={height} data={reliability}>
                  <CartesianGrid strokeDasharray="3 6" opacity={0.25} />
                  <XAxis dataKey="province" hide />
                  <YAxis domain={[40, 100]} />
                  <Tooltip />
                  <Line
                    type="monotone"
                    dataKey="score"
                    stroke="#22c55e"
                    strokeWidth={2}
                    isAnimationActive={false}
                  />
                </LineChart>
              )}
            </ChartContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle>{t("analytics", "climate", locale)}</CardTitle>
          <CardDescription>{t("analytics", "climateDesc", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="h-64">
          <ChartContainer className="h-full">
            {({ width, height }) => (
              <AreaChart width={width} height={height} data={climateSignal}>
                <CartesianGrid strokeDasharray="3 6" opacity={0.25} />
                <XAxis dataKey="season" />
                <YAxis />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="anomaly"
                  stroke="#a855f7"
                  fill="#a855f733"
                  isAnimationActive={false}
                />
              </AreaChart>
            )}
          </ChartContainer>
        </CardContent>
      </Card>
    </>
  );
}
