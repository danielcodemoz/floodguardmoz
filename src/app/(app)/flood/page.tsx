"use client";

import { useMemo } from "react";
import { Droplets, Gauge, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale } from "@/hooks/use-locale";
import { riskLevelLabel, severityBadgeVariant } from "@/lib/severity";
import { computeFloodRisk } from "@/lib/mock/risk-engine";
import { useGeolocation } from "@/hooks/use-geolocation";
import { usePageExport } from "@/hooks/use-page-export";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";

const levelKeys = ["safe", "moderate", "high", "extreme"] as const;

export default function FloodPredictionPage() {
  const { locale } = useLocale();
  const geo = useGeolocation();
  const risk = geo.status === "ready" ? computeFloodRisk(geo.lat, geo.lng) : null;

  const levelBody: Record<(typeof levelKeys)[number], string> = {
    safe: t("flood", "safeExplain", locale),
    moderate: t("flood", "modExplain", locale),
    high: t("flood", "highExplain", locale),
    extreme: t("flood", "extremeExplain", locale),
  };

  const levelTitle: Record<(typeof levelKeys)[number], string> = {
    safe: t("flood", "levelSafe", locale),
    moderate: t("flood", "levelModerate", locale),
    high: t("flood", "levelHigh", locale),
    extreme: t("flood", "levelExtreme", locale),
  };

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/flood", locale),
        [
          {
            heading: t("flood", "scoreLabel", locale),
            lines: risk
              ? [
                  `${risk.probability}% — ${riskLevelLabel(risk.level, locale)}`,
                  `${t("flood", "rainfall", locale)}: ${risk.rainfallMm} mm`,
                  `${t("flood", "river", locale)}: ${risk.riverLevelM} m`,
                  risk.headline,
                ]
              : [t("dashboard", "locNoGps", locale)],
          },
          {
            heading: t("flood", "tabMatrix", locale),
            lines: levelKeys.map((k) => `${levelTitle[k]}: ${levelBody[k]}`),
          },
        ],
        t("flood", "subtitle", locale),
      ),
    [locale, risk, levelBody, levelTitle],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-16">
      <Card className="border-border shadow-sm">
        <CardHeader className="space-y-3">
          <Badge variant="info">{t("flood", "badge", locale)}</Badge>
          <CardTitle className="text-2xl">{t("flood", "title", locale)}</CardTitle>
          <CardDescription>{t("flood", "subtitle", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="space-y-3 text-sm text-muted-foreground">
            <p>{t("flood", "matrixFooter", locale)}</p>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-50">
              <div className="flex items-start gap-2">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <p className="text-sm font-medium">{t("flood", "pulseBanner", locale)}</p>
              </div>
            </div>
          </div>

          <Card className="border-border bg-muted/30 shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Gauge className="h-4 w-4 text-primary" />
                {t("flood", "scoreLabel", locale)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {risk ? (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-3xl font-semibold">{risk.probability}%</p>
                    <Badge variant={severityBadgeVariant(risk.level)}>{riskLevelLabel(risk.level, locale)}</Badge>
                  </div>
                  <Progress value={risk.probability} />
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="rounded-lg border border-border bg-background p-3">
                      <p className="text-xs uppercase text-muted-foreground">{t("flood", "rainfall", locale)}</p>
                      <p className="text-xl font-semibold">{risk.rainfallMm} mm</p>
                    </div>
                    <div className="rounded-lg border border-border bg-background p-3">
                      <p className="text-xs uppercase text-muted-foreground">{t("flood", "river", locale)}</p>
                      <p className="text-xl font-semibold">{risk.riverLevelM} m</p>
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">{t("flood", "awaitingGps", locale)}</p>
              )}
            </CardContent>
          </Card>
        </CardContent>
      </Card>

      <Tabs defaultValue="matrix" className="space-y-4">
        <TabsList>
          <TabsTrigger value="matrix">{t("flood", "tabMatrix", locale)}</TabsTrigger>
          <TabsTrigger value="playbooks">{t("flood", "tabChecklist", locale)}</TabsTrigger>
        </TabsList>
        <TabsContent value="matrix">
          <div className="grid gap-3 md:grid-cols-2">
            {levelKeys.map((key) => (
              <Card key={key} className="border-border shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-base">{levelTitle[key]}</CardTitle>
                  <Droplets className="h-4 w-4 text-primary" />
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  <p>{levelBody[key]}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
        <TabsContent value="playbooks">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>{t("flood", "checklistLead", locale)}</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3 text-sm text-muted-foreground">
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <p className="font-semibold text-foreground">{t("flood", "beforeFloodTitle", locale)}</p>
                <ul className="mt-3 list-disc space-y-2 pl-4">
                  <li>{t("flood", "beforeFlood1", locale)}</li>
                  <li>{t("flood", "beforeFlood2", locale)}</li>
                  <li>{t("flood", "beforeFlood3", locale)}</li>
                </ul>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <p className="font-semibold text-foreground">{t("flood", "duringFloodTitle", locale)}</p>
                <ul className="mt-3 list-disc space-y-2 pl-4">
                  <li>{t("flood", "duringFlood1", locale)}</li>
                  <li>{t("flood", "duringFlood2", locale)}</li>
                  <li>{t("flood", "duringFlood3", locale)}</li>
                </ul>
              </div>
              <div className="rounded-lg border border-border bg-muted/20 p-4">
                <p className="font-semibold text-foreground">{t("flood", "afterFloodTitle", locale)}</p>
                <ul className="mt-3 list-disc space-y-2 pl-4">
                  <li>{t("flood", "afterFlood1", locale)}</li>
                  <li>{t("flood", "afterFlood2", locale)}</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
