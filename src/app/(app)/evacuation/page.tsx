"use client";

import { useMemo } from "react";
import { GitBranch, Shield } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";

export default function EvacuationPage() {
  const { locale } = useLocale();

  const checklist = [t("evacuation", "c1", locale), t("evacuation", "c2", locale), t("evacuation", "c3", locale)];

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/evacuation", locale),
        [
          {
            heading: t("evacuation", "corridorTitle", locale),
            lines: [t("evacuation", "route1", locale), t("evacuation", "route2", locale), t("evacuation", "route3", locale)],
          },
          {
            heading: t("evacuation", "checklistTitle", locale),
            lines: checklist,
          },
        ],
        t("evacuation", "subtitle", locale),
      ),
    [locale, checklist],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-16">
      <Card className="border-border shadow-sm">
        <CardHeader>
          <Badge variant="info">{t("flood", "badge", locale)}</Badge>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <GitBranch className="h-6 w-6 text-primary" />
            {t("evacuation", "title", locale)}
          </CardTitle>
          <CardDescription>{t("evacuation", "subtitle", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-border bg-muted/20 p-5">
            <p className="text-base font-semibold">{t("evacuation", "corridorTitle", locale)}</p>
            <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
              <li>{t("evacuation", "route1", locale)}</li>
              <li>{t("evacuation", "route2", locale)}</li>
              <li>{t("evacuation", "route3", locale)}</li>
            </ul>
          </div>
          <div className="rounded-xl border border-border bg-background p-5">
            <div className="flex items-center gap-2 pb-3">
              <Shield className="h-5 w-5 text-emerald-600" />
              <p className="font-semibold">{t("evacuation", "checklistTitle", locale)}</p>
            </div>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {checklist.map((item) => (
                <li key={item} className="rounded-lg border border-border bg-muted/30 px-3 py-2">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
