"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CloudRain,
  Compass,
  Flame,
  Loader2,
  MapPin,
  ShieldCheck,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { StatCard } from "@/components/dashboard/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useGeolocation } from "@/hooks/use-geolocation";
import { useLocale } from "@/hooks/use-locale";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { riskLevelLabel, severityBadgeVariant, severityLabel } from "@/lib/severity";
import { translateAlertBody, translateAlertTitle } from "@/lib/translate-content";
import { reverseGeocode, fallbackPlace } from "@/lib/geo";
import { computeFloodRisk } from "@/lib/mock/risk-engine";
import { fetchJsonCached } from "@/lib/client-fetch";
import { usePageExport } from "@/hooks/use-page-export";
import type { PdfExportPayload } from "@/lib/pdf-export";
import { SectionCard } from "@/components/shared/section-card";
import { WeatherRegionCard } from "@/components/shared/weather-region-card";
import { cn } from "@/lib/utils";

const QUICK_ACTION_ICON_COLORS = [
  "[&_svg:first-child]:text-sky-600 dark:[&_svg:first-child]:text-sky-400",
  "[&_svg:first-child]:text-emerald-600 dark:[&_svg:first-child]:text-emerald-400",
  "[&_svg:first-child]:text-amber-600 dark:[&_svg:first-child]:text-amber-400",
  "[&_svg:first-child]:text-violet-600 dark:[&_svg:first-child]:text-violet-400",
] as const;

type AlertLite = {
  id: string;
  title: string;
  body: string;
  severity: string;
  type: string;
};

type WeatherLite = {
  province: string;
  rainfallMm: number;
  windSpeed: number;
  humidity: number;
  lightningProb: number;
};

export default function DashboardHomePage() {
  const { locale } = useLocale();
  const geo = useGeolocation();
  const [place, setPlace] = useState<{ province: string; district: string; neighborhood: string } | null>(null);
  const [alerts, setAlerts] = useState<AlertLite[] | null>(null);
  const [weather, setWeather] = useState<WeatherLite[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetchJsonCached<{ alerts: AlertLite[] }>("/api/alerts")
      .then((d) => {
        if (!cancelled) setAlerts(d.alerts.slice(0, 6));
      })
      .catch(() => {
        if (!cancelled) setAlerts([]);
      });
    void fetchJsonCached<{ weather: WeatherLite[] }>("/api/weather")
      .then((d) => {
        if (!cancelled) setWeather(d.weather.slice(0, 4));
      })
      .catch(() => {
        if (!cancelled) setWeather([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const lat = geo.status === "ready" ? geo.lat : null;
  const lng = geo.status === "ready" ? geo.lng : null;
  useEffect(() => {
    if (lat == null || lng == null) return;
    let cancelled = false;
    void reverseGeocode(lat, lng)
      .then((p) => {
        if (!cancelled) setPlace(p);
      })
      .catch(() => {
        if (!cancelled) setPlace(fallbackPlace(lat, lng));
      });
    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  const risk = useMemo(() => {
    if (geo.status !== "ready") return null;
    return computeFloodRisk(geo.lat, geo.lng);
  }, [geo]);

  const blackout = (alerts ?? []).find((a) => a.type === "blackout");
  const powerLabel = blackout ? t("dashboard", "statPowerElevated", locale) : t("dashboard", "statPowerStable", locale);
  const powerHint = blackout ? `${blackout.title}` : t("dashboard", "statPowerStable", locale);

  const topAlerts = (alerts ?? []).slice(0, 3);

  const exportPayload = useMemo((): PdfExportPayload | null => {
    const sections: PdfExportPayload["sections"] = [
      {
        heading: t("dashboard", "title", locale),
        icon: "★",
        table: {
          columns: ["Indicator", "Value"],
          rows: [
            [
              t("dashboard", "statFlood", locale),
              risk ? `${risk.probability}%` : t("dashboard", "statFloodStable", locale),
            ],
            [t("dashboard", "statPower", locale), powerLabel],
            [
              t("dashboard", "statLightning", locale),
              `${Math.round(((weather ?? [])[0]?.lightningProb ?? 0) * 100)}%`,
            ],
            [t("dashboard", "statCommunity", locale), `${alerts?.length ?? 0}`],
          ],
        },
      },
    ];
    if (topAlerts.length) {
      sections.push({
        heading: t("dashboard", "alertsTitle", locale),
        icon: "!",
        table: {
          columns: ["Severity", "Title", "Details"],
          rows: topAlerts.map((a) => [
            severityLabel(a.severity, locale),
            translateAlertTitle(a.title, locale),
            translateAlertBody(a.body, locale),
          ]),
        },
      });
    }
    if (weather?.length) {
      sections.push({
        heading: t("dashboard", "weatherTitle", locale),
        icon: "~",
        table: {
          columns: [
            t("dashboard", "weatherTitle", locale),
            `${t("dashboard", "rain", locale)} (mm)`,
            `${t("dashboard", "wind", locale)} (km/h)`,
            `${t("dashboard", "humidity", locale)} (%)`,
          ],
          rows: weather.map((w) => [
            w.province,
            `${Math.round(w.rainfallMm)}`,
            `${Math.round(w.windSpeed)}`,
            `${Math.round(w.humidity)}`,
          ]),
        },
      });
    }
    if (place) {
      sections.push({
        heading: t("dashboard", "locTitle", locale),
        icon: "@",
        lines: [`${place.province} · ${place.district} · ${place.neighborhood}`],
      });
    }
    return {
      pageTitle: routeLabelFromPath("/dashboard", locale),
      subtitle: t("dashboard", "subtitle", locale),
      sections,
    };
  }, [locale, alerts, weather, risk, place, powerLabel, topAlerts]);

  usePageExport(exportPayload);

  const quickActions = [
    { href: "/map", icon: Compass, label: t("dashboard", "openMap", locale) },
    { href: "/shelters", icon: ShieldCheck, label: t("dashboard", "shelters", locale) },
    { href: "/reports", icon: AlertTriangle, label: t("dashboard", "report", locale) },
    { href: "/family", icon: MapPin, label: t("dashboard", "family", locale) },
  ] as const;

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 pb-16 font-sans">
      <div className="animate-in fade-in slide-in-from-bottom-2 duration-300">
        <Card className="overflow-hidden border-border bg-card shadow-md">
          <CardHeader className="space-y-4">
            <div className="inline-flex flex-wrap gap-3">
              <Badge variant="info">{t("flood", "badge", locale)}</Badge>
              <Badge variant="outline">{t("common", "learnMore", locale)}</Badge>
            </div>
            <CardTitle className="text-2xl">{t("dashboard", "title", locale)}</CardTitle>
            <CardDescription className="text-base">{t("dashboard", "subtitle", locale)}</CardDescription>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-3">
              {quickActions.map((action, i) => {
                const Icon = action.icon;
                return (
                  <Button
                    key={action.href}
                    asChild
                    className={cn("w-full gap-2 text-foreground", QUICK_ACTION_ICON_COLORS[i])}
                    variant="outline"
                  >
                    <Link href={action.href} prefetch={false}>
                      <Icon className="h-4 w-4" />
                      <span>{action.label}</span>
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  </Button>
                );
              })}
            </div>
            <Button asChild className="w-full gap-2 sm:w-auto">
              <Link href="/education" prefetch={false}>
                {t("dashboard", "education", locale)}
              </Link>
            </Button>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          index={0}
          title={t("dashboard", "statFlood", locale)}
          value={risk ? `${risk.probability}%` : geo.status === "pending" ? "…" : "—"}
          hint={risk ? `${t("dashboard", "riskHeadlinePrefix", locale)} · ${risk.headline}` : t("dashboard", "statFloodStable", locale)}
          icon={CloudRain}
          tone="sky"
        />
        <StatCard
          index={1}
          title={t("dashboard", "statPower", locale)}
          value={powerLabel}
          hint={powerHint}
          icon={Zap}
          tone="amber"
        />
        <StatCard
          index={2}
          title={t("dashboard", "statLightning", locale)}
          value={`${Math.round(((weather ?? [])[0]?.lightningProb ?? 0.12) * 100)}%`}
          hint={(weather ?? [])[0]?.province ?? t("dashboard", "alertsLoading", locale)}
          icon={Flame}
          tone="rose"
        />
        <StatCard
          index={3}
          title={t("dashboard", "statCommunity", locale)}
          value={`${alerts?.length ?? 0}`}
          hint={t("dashboard", "bulletinTitle", locale)}
          icon={ShieldCheck}
          tone="emerald"
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <SectionCard title={t("dashboard", "alertsTitle", locale)} tone="amber">
            {alerts === null ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("dashboard", "alertsLoading", locale)}
              </div>
            ) : topAlerts.length === 0 ? (
              <p className="text-sm text-muted-foreground">{t("dashboard", "alertsEmpty", locale)}</p>
            ) : (
              topAlerts.map((alert) => (
                <div
                  key={alert.id}
                  className={cn(
                    "rounded-lg border border-l-4 bg-card/80 p-4 text-sm shadow-sm transition-transform hover:scale-[1.01]",
                    alert.severity === "extreme" && "border-l-rose-500",
                    alert.severity === "high" && "border-l-orange-500",
                    alert.severity === "medium" && "border-l-amber-500",
                    alert.severity === "low" && "border-l-sky-500",
                    !["extreme", "high", "medium", "low"].includes(alert.severity) && "border-l-slate-400",
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={severityBadgeVariant(alert.severity)}>{severityLabel(alert.severity, locale)}</Badge>
                    <p className="font-semibold text-foreground">{translateAlertTitle(alert.title, locale)}</p>
                  </div>
                  <p className="mt-2 text-muted-foreground">{translateAlertBody(alert.body, locale)}</p>
                </div>
              ))
            )}
        </SectionCard>

        <SectionCard title={t("dashboard", "locTitle", locale)} description={t("dashboard", "locDesc", locale)} tone="sky">
            {geo.status === "pending" || geo.status === "idle" ? (
              <Skeleton className="h-24 w-full rounded-lg" />
            ) : geo.status !== "ready" ? (
              <p className="text-sm font-medium text-amber-800 dark:text-amber-300">{t("dashboard", "locNoGps", locale)}</p>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">{place?.province ?? "…"}</Badge>
                  <Badge variant="secondary">{place?.district ?? "…"}</Badge>
                  <Badge variant="secondary">{place?.neighborhood ?? "…"}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {t("dashboard", "gpsLabel", locale)}:{" "}
                  <span className="font-semibold text-foreground">
                    {geo.lat.toFixed(3)}, {geo.lng.toFixed(3)}
                  </span>
                </p>

              {risk ? (
                <div className="border border-border bg-muted/40 p-4 dark:bg-muted/20">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase text-muted-foreground">{t("dashboard", "etaLabel", locale)}</p>
                        <p className="text-2xl font-semibold text-foreground">{risk.etaHours}h</p>
                      </div>
                      <Badge variant={severityBadgeVariant(risk.level)}>{riskLevelLabel(risk.level, locale)}</Badge>
                    </div>
                    <Progress className="mt-4" value={risk.probability} />
                    <p className="mt-3 text-sm text-muted-foreground">{risk.headline}</p>
                  </div>
                ) : null}
              </div>
            )}
        </SectionCard>
      </div>

      <SectionCard title={t("dashboard", "weatherTitle", locale)} tone="emerald">
        <div className="grid gap-3 md:grid-cols-2">
          {!weather ? (
            <Skeleton className="h-36 w-full rounded-lg md:col-span-2" />
          ) : (
            weather.map((row, i) => (
              <WeatherRegionCard key={row.province} province={row.province} index={i}>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{t("dashboard", "rain", locale)}</p>
                    <p className="text-xl font-semibold text-foreground">{Math.round(row.rainfallMm)} mm</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{t("dashboard", "wind", locale)}</p>
                    <p className="text-xl font-semibold text-foreground">{Math.round(row.windSpeed)} km/h</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">{t("dashboard", "humidity", locale)}</p>
                    <p className="text-xl font-semibold text-foreground">{Math.round(row.humidity)}%</p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      {t("dashboard", "statLightning", locale)}
                    </p>
                    <p className="text-xl font-semibold text-foreground">{Math.round(row.lightningProb * 100)}%</p>
                  </div>
                </div>
              </WeatherRegionCard>
            ))
          )}
        </div>
      </SectionCard>
    </div>
  );
}
