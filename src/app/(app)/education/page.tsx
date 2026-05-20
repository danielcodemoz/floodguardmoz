"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  BookMarked,
  Droplets,
  HeartPulse,
  Phone,
  Shield,
  Users,
  Waves,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { EmergencyContactsCard } from "@/components/shared/emergency-contacts";
import { MOZAMBIQUE_EMERGENCY_CONTACTS } from "@/lib/emergency-contacts";

const cards = ["card1", "card2", "card3", "card4", "card5", "card6", "card7", "card8"] as const;

const iconFor = {
  card1: Droplets,
  card2: Zap,
  card3: HeartPulse,
  card4: Shield,
  card5: Waves,
  card6: Droplets,
  card7: Users,
  card8: Phone,
} as const;

const stepKeys: Partial<Record<(typeof cards)[number], readonly string[]>> = {
  card1: ["card1s1", "card1s2", "card1s3"],
  card2: ["card2s1", "card2s2", "card2s3"],
  card3: ["card3s1", "card3s2", "card3s3"],
  card5: ["card5s1", "card5s2", "card5s3"],
};

export default function EducationHubPage() {
  const { locale } = useLocale();

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/education", locale),
        [
          ...cards.map((key) => {
            const steps = stepKeys[key];
            const stepLines = steps?.map((stepKey, i) => `${i + 1}. ${t("education", stepKey, locale)}`) ?? [];
            return {
              heading: t("education", `${key}Title`, locale),
              lines: [t("education", `${key}Body`, locale), ...stepLines],
            };
          }),
          {
            heading: t("emergency", "title", locale),
            icon: "!",
            table: {
              columns: [
                t("emergency", "colService", locale),
                t("emergency", "colOrganisation", locale),
                t("emergency", "colNumber", locale),
              ],
              rows: MOZAMBIQUE_EMERGENCY_CONTACTS.map((c) => [
                t("emergency", c.nameKey, locale),
                c.orgKey ? t("emergency", c.orgKey, locale) : "",
                c.displayNumber,
              ]),
            },
          },
        ],
        t("education", "subtitle", locale),
      ),
    [locale],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-16">
      <Card className="border-border bg-gradient-to-br from-primary/5 to-transparent shadow-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <BookMarked className="h-6 w-6 text-primary" />
            {t("education", "title", locale)}
          </CardTitle>
          <CardDescription>{t("education", "subtitle", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/offline">{t("education", "checklist", locale)}</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/dashboard">{t("education", "backDash", locale)}</Link>
          </Button>
        </CardContent>
      </Card>

      <EmergencyContactsCard locale={locale} />

      <div className="grid gap-4 md:grid-cols-2">
        {cards.map((key) => {
          const Icon = iconFor[key];
          const steps = stepKeys[key];
          return (
            <Card key={key} className="h-full border-border shadow-sm transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-start gap-3 space-y-0">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <CardTitle className="text-lg">{t("education", `${key}Title`, locale)}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm leading-relaxed text-muted-foreground">{t("education", `${key}Body`, locale)}</p>
                {steps && (
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      {t("education", "stepsLabel", locale)}
                    </p>
                    <ol className="list-decimal space-y-1.5 pl-4 text-sm text-muted-foreground">
                      {steps.map((stepKey) => (
                        <li key={stepKey}>{t("education", stepKey, locale)}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
