"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { UploadCloud } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { TranslatedFileInput } from "@/components/ui/translated-file-input";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached, invalidateFetchCache } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { getOrCreateUserId } from "@/lib/session";
import { useGeolocation } from "@/hooks/use-geolocation";

export default function ReportsPage() {
  const { locale } = useLocale();
  const geo = useGeolocation();
  const [reports, setReports] = useState<{ flood: unknown[]; blackout: unknown[] }>({ flood: [], blackout: [] });

  const [category, setCategory] = useState("flood");
  const [severity, setSeverity] = useState("moderate");
  const [blackoutSeverity, setBlackoutSeverity] = useState("minor");

  useEffect(() => {
    void fetchJsonCached<{ flood: unknown[]; blackout: unknown[] }>("/api/reports")
      .then(setReports)
      .catch(() => {});
  }, []);

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/reports", locale),
        [
          {
            heading: t("reports", "sectionFlood", locale),
            lines: (reports.flood as Array<{ title: string; description: string }>).length
              ? (reports.flood as Array<{ title: string; description: string }>).map(
                  (item) => `${item.title}: ${item.description}`,
                )
              : [t("reports", "awaitingUplinks", locale)],
          },
          {
            heading: t("reports", "sectionBlackout", locale),
            lines: (reports.blackout as Array<{ description: string; estimatedRestore?: string | null }>).length
              ? (reports.blackout as Array<{ description: string; estimatedRestore?: string | null }>).map(
                  (item) => `${item.description} (${item.estimatedRestore ?? t("reports", "etaPending", locale)})`,
                )
              : [t("reports", "awaitingUplinks", locale)],
          },
        ],
        t("reports", "subtitle", locale),
      ),
    [locale, reports],
  );
  usePageExport(exportPayload);

  async function pushReport(kind: "flood" | "blackout", formData: FormData) {
    const userId = getOrCreateUserId();
    formData.append("userId", userId);
    formData.append("type", kind);

    if (geo.status !== "ready") {
      toast.error(t("reports", "toastGps", locale));
      return;
    }
    formData.append("lat", String(geo.lat));
    formData.append("lng", String(geo.lng));

    const res = await fetch("/api/reports", { method: "POST", body: formData });
    if (!res.ok) {
      toast.error(t("reports", "toastFail", locale));
      return;
    }
    toast.success(t("reports", "toastOk", locale));
    invalidateFetchCache("/api/reports");
    void fetchJsonCached<{ flood: unknown[]; blackout: unknown[] }>("/api/reports").then(setReports);
  }

  async function handleFlood(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("category", category);
    form.set("severity", severity);
    await pushReport("flood", form);
    e.currentTarget.reset();
    setCategory("flood");
    setSeverity("moderate");
  }

  async function handleBlackout(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("severity", blackoutSeverity);
    await pushReport("blackout", form);
    e.currentTarget.reset();
    setBlackoutSeverity("minor");
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-6 pb-16 lg:grid-cols-2">
      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle>{t("reports", "title", locale)}</CardTitle>
          <CardDescription>{t("reports", "subtitle", locale)}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={(event) => void handleFlood(event)}>
            <div className="grid gap-3">
              <div className="space-y-2">
                <Label>{t("reports", "category", locale)}</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="flood">{t("reports", "catFlood", locale)}</SelectItem>
                    <SelectItem value="road">{t("reports", "catRoad", locale)}</SelectItem>
                    <SelectItem value="bridge">{t("reports", "catBridge", locale)}</SelectItem>
                    <SelectItem value="pole">{t("reports", "catPole", locale)}</SelectItem>
                    <SelectItem value="drainage">{t("reports", "catDrain", locale)}</SelectItem>
                    <SelectItem value="trapped">{t("reports", "catTrapped", locale)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">{t("reports", "titleLabel", locale)}</Label>
                <Input id="title" name="title" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">{t("reports", "descLabel", locale)}</Label>
                <Textarea id="description" name="description" required rows={4} />
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                <div className="space-y-2">
                  <Label>{t("reports", "severity", locale)}</Label>
                  <Select value={severity} onValueChange={setSeverity}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">{t("reports", "sevLow", locale)}</SelectItem>
                      <SelectItem value="moderate">{t("reports", "sevModerate", locale)}</SelectItem>
                      <SelectItem value="high">{t("reports", "sevHigh", locale)}</SelectItem>
                      <SelectItem value="critical">{t("reports", "sevCritical", locale)}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="photo">{t("reports", "photoLabel", locale)}</Label>
                  <TranslatedFileInput id="photo" name="photo" accept="image/*" />
                </div>
              </div>
              <Button type="submit">
                <UploadCloud className="h-4 w-4" />
                {t("reports", "submitFlood", locale)}
              </Button>
            </div>
          </form>

          <Separator className="my-8" />

          <form className="space-y-4" onSubmit={(event) => void handleBlackout(event)}>
            <CardTitle className="text-lg">{t("reports", "blackoutFormTitle", locale)}</CardTitle>
            <div className="space-y-2">
              <Label htmlFor="bdesc">{t("reports", "blackoutObservation", locale)}</Label>
              <Textarea id="bdesc" name="description" required rows={4} />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-2">
                <Label>{t("reports", "blackoutSeverity", locale)}</Label>
                <Select value={blackoutSeverity} onValueChange={setBlackoutSeverity}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="minor">{t("reports", "sevMinor", locale)}</SelectItem>
                    <SelectItem value="major">{t("reports", "sevMajor", locale)}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="restore">{t("reports", "restoreEta", locale)}</Label>
                <Input id="restore" name="estimatedRestore" placeholder="~6h" />
              </div>
            </div>
            <Button type="submit" variant="secondary">
              {t("reports", "submitBlackout", locale)}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border shadow-sm">
        <CardHeader>
          <CardTitle>{t("reports", "ledgerTitle", locale)}</CardTitle>
          <CardDescription>{t("reports", "ledgerDesc", locale)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("reports", "sectionFlood", locale)}</p>
            <div className="mt-3 space-y-3">
              {(reports.flood as Array<{ id: string; title: string; description: string }>).slice(0, 8).map((item) => (
                <div key={item.id} className="rounded-lg border border-border bg-muted/20 p-3 text-sm">
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-muted-foreground">{item.description}</p>
                </div>
              ))}
              {!reports.flood?.length && <p className="text-sm text-muted-foreground">{t("reports", "awaitingUplinks", locale)}</p>}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{t("reports", "sectionBlackout", locale)}</p>
            <div className="mt-3 space-y-3">
              {(reports.blackout as Array<{ id: string; description: string; estimatedRestore?: string | null }>)
                .slice(0, 8)
                .map((item) => (
                  <div key={item.id} className="rounded-lg border border-border bg-muted/20 p-3 text-sm">
                    <p className="font-semibold">{item.description}</p>
                    <p className="text-xs text-muted-foreground">{item.estimatedRestore ?? t("reports", "etaPending", locale)}</p>
                  </div>
                ))}
              {!reports.blackout?.length && <p className="text-sm text-muted-foreground">{t("reports", "awaitingUplinks", locale)}</p>}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
