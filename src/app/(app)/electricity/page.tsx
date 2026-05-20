"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Gauge, Lightbulb, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { severityBadgeVariant, severityLabel } from "@/lib/severity";
import { translateAlertBody, translateAlertTitle, translateProvince } from "@/lib/translate-content";

type AlertLite = {
  id: string;
  title: string;
  body: string;
  severity: string;
  type: string;
  province?: string | null;
  metadata?: { source?: string };
};

export default function ElectricityPage() {
  const { locale } = useLocale();
  const [alerts, setAlerts] = useState<AlertLite[]>([]);

  useEffect(() => {
    void fetchJsonCached<{ alerts: AlertLite[] }>("/api/alerts").then((data) =>
      setAlerts(data.alerts.filter((a) => a.type === "blackout")),
    );
  }, []);

  const posture = useMemo(() => {
    if (!alerts.length) return t("electricity", "postureOk", locale);
    return t("electricity", "postureWatch", locale);
  }, [alerts, locale]);

  const reliability = alerts.length ? Math.max(35, 88 - alerts.length * 12) : 94;

  const nodes = Array.from({ length: 24 }).map((_, idx) => ({
    id: idx,
    healthy: idx % 5 !== 0 && idx % 7 !== 0 && (alerts.length === 0 || idx % 3 !== 0),
  }));

  const safetyTips = ["safety1", "safety2", "safety3"] as const;

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/electricity", locale),
        [
          {
            heading: t("electricity", "posture", locale),
            lines: [
              posture,
              `${t("electricity", "telemetryTitle", locale)}: ${reliability}%`,
              ...safetyTips.map((key) => t("electricity", key, locale)),
            ],
          },
          {
            heading: t("electricity", "listTitle", locale),
            lines: alerts.length
              ? alerts.map(
                  (a) =>
                    `${severityLabel(a.severity, locale)} — ${translateAlertTitle(a.title, locale)}: ${translateAlertBody(a.body, locale)}`,
                )
              : [t("electricity", "noOutages", locale)],
          },
        ],
        t("electricity", "subtitle", locale),
      ),
    [locale, alerts, posture, reliability, safetyTips],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-16">
      <Card className="border-border shadow-sm">
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="success">{t("dashboard", "liveData", locale)}</Badge>
            <Badge variant="outline">{t("electricity", "dataSource", locale)}</Badge>
          </div>
          <CardTitle className="text-2xl">{t("electricity", "title", locale)}</CardTitle>
          <CardDescription>{t("electricity", "subtitle", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-xl border border-border bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-5 text-slate-50 shadow-inner">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-sky-200">{t("electricity", "posture", locale)}</p>
                <p className="text-2xl font-semibold">{posture}</p>
              </div>
              <Gauge className="h-8 w-8 text-amber-300" />
            </div>
            <div className="mt-6 grid grid-cols-6 gap-2 md:grid-cols-8">
              {nodes.map((node) => (
                <div
                  key={node.id}
                  className={`aspect-square rounded-md border transition-colors ${
                    node.healthy
                      ? "border-emerald-400/50 bg-emerald-500/35"
                      : "border-orange-400/70 bg-orange-500/50"
                  }`}
                />
              ))}
            </div>
            <p className="mt-4 text-sm text-slate-300">{t("electricity", "gridHint", locale)}</p>
          </div>

          <div className="space-y-4">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Zap className="h-4 w-4 text-primary" />
                  {t("electricity", "telemetryTitle", locale)}
                </CardTitle>
                <CardDescription>{t("electricity", "telemetryDesc", locale)}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Progress value={reliability} />
                <p className="text-right text-xs tabular-nums text-muted-foreground">{reliability}%</p>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Lightbulb className="h-4 w-4 text-amber-500" />
                  {t("electricity", "safetyTitle", locale)}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {safetyTips.map((key) => (
                    <li key={key} className="flex gap-2">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      {t("electricity", key, locale)}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">{t("electricity", "listTitle", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {!alerts.length ? (
                  <p className="text-muted-foreground">{t("electricity", "noOutages", locale)}</p>
                ) : (
                  alerts.map((a) => (
                    <div key={a.id} className="rounded-lg border border-border bg-muted/20 p-3">
                      <div className="mb-1 flex flex-wrap items-center gap-2">
                        <Badge variant={severityBadgeVariant(a.severity)}>{severityLabel(a.severity, locale)}</Badge>
                        {a.province && (
                          <Badge variant="outline">{translateProvince(a.province, locale)}</Badge>
                        )}
                      </div>
                      <p className="font-semibold">{translateAlertTitle(a.title, locale)}</p>
                      <p className="text-muted-foreground">{translateAlertBody(a.body, locale)}</p>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
