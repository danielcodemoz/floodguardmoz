"use client";

import { useEffect, useMemo, useState } from "react";
import { Clock3, Compass, Wind } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { severityLabel } from "@/lib/severity";
import { translateAlertBody, translateAlertTitle } from "@/lib/translate-content";

type CycloneAlert = {
  title: string;
  body: string;
  severity: string;
  type?: string;
  metadata?: { windKmh?: number; category?: string; landfallEtaHours?: number };
};

export default function CyclonePage() {
  const { locale } = useLocale();
  const [cyclone, setCyclone] = useState<CycloneAlert | null>(null);

  useEffect(() => {
    void fetchJsonCached<{ alerts: CycloneAlert[] }>("/api/alerts").then((data) => {
      const hit = data.alerts.find(
        (a) => a.type === "cyclone" || /cyclone|tropical|tempestade|channel/i.test(a.title),
      );
      setCyclone(hit ?? null);
    });
  }, []);

  const wind = cyclone?.metadata?.windKmh ?? 85;
  const category = cyclone?.metadata?.category ?? "TD";
  const eta = cyclone?.metadata?.landfallEtaHours ?? 48;

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/cyclone", locale),
        [
          {
            heading: t("cyclone", "title", locale),
            lines: cyclone
              ? [
                  `${severityLabel(cyclone.severity, locale)} — ${translateAlertTitle(cyclone.title, locale)}`,
                  translateAlertBody(cyclone.body, locale),
                  `${t("cyclone", "windLabel", locale)}: ${wind} km/h`,
                  `${t("cyclone", "categoryLabel", locale)}: ${category}`,
                  `${t("cyclone", "etaLabel", locale)}: ${eta}h`,
                ]
              : [t("cyclone", "noActive", locale)],
          },
          {
            heading: t("cyclone", "sideTitle", locale),
            lines: [t("cyclone", "kit1", locale), t("cyclone", "kit2", locale), t("cyclone", "kit3", locale)],
          },
        ],
        t("cyclone", "subtitle", locale),
      ),
    [locale, cyclone, wind, category, eta],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-16">
      <Card className="border-border shadow-sm">
        <CardHeader className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant="destructive">{t("cyclone", "liveBadge", locale)}</Badge>
            {cyclone && (
              <Badge variant="warning">{severityLabel(cyclone.severity, locale)}</Badge>
            )}
          </div>
          <CardTitle className="text-2xl">{t("cyclone", "title", locale)}</CardTitle>
          <CardDescription>{t("cyclone", "subtitle", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="rounded-xl border border-border bg-gradient-to-br from-sky-900 to-slate-900 p-6 text-white">
            <svg viewBox="0 0 100 100" className="h-60 w-full" role="img" aria-label={t("cyclone", "trackAria", locale)}>
              <defs>
                <radialGradient id="cycloneGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#312e81" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect x="0" y="0" width="100" height="100" fill="url(#cycloneGlow)" opacity="0.35" />
              <path
                d="M 10 70 L 28 62 L 46 44 L 62 28 L 78 18"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="1.5"
                strokeDasharray="4 4"
              />
              <circle cx="78" cy="18" r="3" fill="#fbbf24" />
            </svg>
            {cyclone ? (
              <p className="mt-4 text-sm text-sky-100">{translateAlertTitle(cyclone.title, locale)}</p>
            ) : (
              <p className="mt-4 text-sm text-sky-200">{t("cyclone", "noActive", locale)}</p>
            )}
            <div className="mt-4 grid gap-3 md:grid-cols-3">
              <div className="rounded-lg bg-white/10 p-3">
                <p className="text-xs uppercase text-sky-100">{t("cyclone", "windLabel", locale)}</p>
                <p className="mt-1 flex items-center gap-2 text-xl font-semibold">
                  <Wind className="h-4 w-4" />
                  {wind} km/h
                </p>
              </div>
              <div className="rounded-lg bg-white/10 p-3">
                <p className="text-xs uppercase text-sky-100">{t("cyclone", "categoryLabel", locale)}</p>
                <p className="mt-1 text-xl font-semibold">{category}</p>
              </div>
              <div className="rounded-lg bg-white/10 p-3">
                <p className="text-xs uppercase text-sky-100">{t("cyclone", "etaLabel", locale)}</p>
                <p className="mt-1 flex items-center gap-2 text-xl font-semibold">
                  <Clock3 className="h-4 w-4" />
                  {eta}h
                </p>
              </div>
            </div>
          </div>

          <Card className="border-border bg-muted/20 shadow-none">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Compass className="h-4 w-4 text-primary" />
                {t("cyclone", "sideTitle", locale)}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-muted-foreground">
              <p>{t("cyclone", "kit1", locale)}</p>
              <p>{t("cyclone", "kit2", locale)}</p>
              <p>{t("cyclone", "kit3", locale)}</p>
              {cyclone?.body && (
                <p className="border-t border-border pt-3 text-foreground/80">
                  {translateAlertBody(cyclone.body, locale)}
                </p>
              )}
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </div>
  );
}
