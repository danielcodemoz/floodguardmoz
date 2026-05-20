"use client";

import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/shared/page-header";
import { Progress } from "@/components/ui/progress";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { translateAccessibility, translateProvince } from "@/lib/translate-content";
import { EmergencyContactsCard } from "@/components/shared/emergency-contacts";
import { MOZAMBIQUE_EMERGENCY_CONTACTS } from "@/lib/emergency-contacts";

type Shelter = {
  id: string;
  name: string;
  province: string;
  capacity: number;
  occupied: number;
  accessibility?: string | null;
  hospital: boolean;
};

export default function SheltersPage() {
  const { locale } = useLocale();
  const [shelters, setShelters] = useState<Shelter[]>([]);

  useEffect(() => {
    void fetchJsonCached<{ shelters: Shelter[] }>("/api/shelters").then((data) => setShelters(data.shelters));
  }, []);

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/shelters", locale),
        [
          {
            heading: t("shelters", "title", locale),
            icon: "#",
            table: shelters.length
              ? {
                  columns: [
                    "Name",
                    "Province",
                    "Type",
                    t("shelters", "utilization", locale),
                    "Notes",
                  ],
                  rows: shelters.map((site) => [
                    site.name,
                    translateProvince(site.province, locale),
                    site.hospital
                      ? t("shelters", "typeHospital", locale)
                      : t("shelters", "typeShelter", locale),
                    `${site.occupied}/${site.capacity}`,
                    site.accessibility
                      ? translateAccessibility(site.accessibility, locale)
                      : t("shelters", "accessibilityPending", locale),
                  ]),
                }
              : undefined,
            lines: shelters.length ? undefined : [t("shelters", "subtitle", locale)],
          },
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
        t("shelters", "subtitle", locale),
      ),
    [locale, shelters],
  );
  usePageExport(exportPayload);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 pb-16">
      <PageHeader title={t("shelters", "title", locale)} description={t("shelters", "subtitle", locale)}>
        <Badge variant="success" className="w-fit">
          {t("shelters", "dataSource", locale)}
        </Badge>
      </PageHeader>

      <EmergencyContactsCard locale={locale} />

      <Card className="border-border shadow-sm">
        <CardContent className="grid gap-4 p-6 md:grid-cols-2">
          {shelters.map((site) => {
            const utilization = Math.min(100, Math.round((site.occupied / Math.max(site.capacity, 1)) * 100));
            return (
              <Card key={site.id} className="border-border shadow-xs transition-shadow hover:shadow-md">
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <div>
                    <CardTitle className="text-lg">{site.name}</CardTitle>
                    <CardDescription>{translateProvince(site.province, locale)}</CardDescription>
                  </div>
                  <Badge variant={site.hospital ? "danger" : "info"}>
                    {site.hospital ? t("shelters", "typeHospital", locale) : t("shelters", "typeShelter", locale)}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="flex justify-between text-xs uppercase tracking-wide text-muted-foreground">
                      <span>{t("shelters", "utilization", locale)}</span>
                      <span>
                        {site.occupied}/{site.capacity}
                      </span>
                    </div>
                    <Progress className="mt-2" value={utilization} />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {site.accessibility
                      ? translateAccessibility(site.accessibility, locale)
                      : t("shelters", "accessibilityPending", locale)}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
