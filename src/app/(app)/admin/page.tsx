"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Palette, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale } from "@/hooks/use-locale";
import { usePageExport } from "@/hooks/use-page-export";
import { fetchJsonCached, invalidateFetchCache } from "@/lib/client-fetch";
import { buildExportPayload } from "@/lib/page-export-builders";
import { routeLabelFromPath, t } from "@/lib/i18n";
import { DEFAULT_BRAND } from "@/lib/brand-settings";
import { invalidateBrandCache, useBrand } from "@/hooks/use-brand";

type AdminPayload = {
  pendingReports: Array<{ id: string; title: string; severity: string }>;
  alerts: Array<{ id: string; title: string; severity: string }>;
  sos: Array<{ id: string; status: string }>;
};

export default function AdminPage() {
  const { locale } = useLocale();
  const { brandPrimary, brandSecondary, setLocal, refresh: refreshBrand } = useBrand();
  const [data, setData] = useState<AdminPayload | null>(null);
  const [severity, setSeverity] = useState("info");
  const [type, setType] = useState("broadcast");
  const [logoPrimary, setLogoPrimary] = useState(brandPrimary);
  const [logoSecondary, setLogoSecondary] = useState(brandSecondary);
  const [savingLogo, setSavingLogo] = useState(false);

  async function refresh() {
    setData(await fetchJsonCached<AdminPayload>("/api/admin"));
  }

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    setLogoPrimary(brandPrimary);
    setLogoSecondary(brandSecondary);
  }, [brandPrimary, brandSecondary]);

  const exportPayload = useMemo(
    () =>
      buildExportPayload(
        routeLabelFromPath("/admin", locale),
        [
          {
            heading: t("admin", "queueReports", locale),
            lines: data?.pendingReports?.length
              ? data.pendingReports.map((r) => `${r.title} (${r.severity})`)
              : [t("admin", "loading", locale)],
          },
          {
            heading: t("admin", "queueAlerts", locale),
            lines: data?.alerts?.length
              ? data.alerts.map((a) => `${a.title} (${a.severity})`)
              : [t("admin", "loading", locale)],
          },
          {
            heading: t("admin", "queueSos", locale),
            lines: data?.sos?.length
              ? data.sos.map((req) => `${req.id}: ${req.status}`)
              : [t("admin", "loading", locale)],
          },
        ],
        t("admin", "subtitle", locale),
      ),
    [locale, data],
  );
  usePageExport(exportPayload);

  async function broadcast(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      title: String(form.get("title") ?? ""),
      body: String(form.get("body") ?? ""),
      severity,
      type,
      province: form.get("province") ? String(form.get("province")) : undefined,
    };
    const whatsappTo = form.get("whatsapp") ? String(form.get("whatsapp")) : undefined;
    const res = await fetch("/api/admin", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, whatsappTo }),
    });
    if (!res.ok) {
      toast.error(t("admin", "toastFail", locale));
      return;
    }
    const json = (await res.json()) as { whatsapp?: { sent?: boolean } };
    if (json.whatsapp?.sent) {
      toast.success(`${t("admin", "toastOk", locale)} ${t("admin", "whatsappSent", locale)}`);
    } else if (whatsappTo) {
      toast.success(t("admin", "whatsappSkipped", locale));
    } else {
      toast.success(t("admin", "toastOk", locale));
    }
    e.currentTarget.reset();
    invalidateFetchCache("/api/admin");
    void refresh();
  }

  async function saveBrand(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingLogo(true);
    try {
      const res = await fetch("/api/settings/brand", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandPrimary: logoPrimary,
          brandSecondary: logoSecondary,
        }),
      });
      if (!res.ok) {
        const err = (await res.json().catch(() => ({}))) as { error?: string };
        toast.error(err.error ?? t("admin", "brandSaveFail", locale));
        return;
      }
      const json = (await res.json()) as { brandPrimary: string; brandSecondary: string };
      setLocal(json);
      invalidateBrandCache();
      await refreshBrand();
      toast.success(t("admin", "brandSaved", locale));
    } catch {
      toast.error(t("admin", "brandSaveFail", locale));
    } finally {
      setSavingLogo(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6 pb-16">
      <Card className="border-border shadow-sm">
        <CardHeader>
          <Badge variant="destructive" className="mb-2 w-fit">
            {t("admin", "badge", locale)}
          </Badge>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <ShieldAlert className="h-6 w-6 text-destructive" />
            {t("admin", "title", locale)}
          </CardTitle>
          <CardDescription>{t("admin", "subtitle", locale)}</CardDescription>
        </CardHeader>
      </Card>

      <Tabs defaultValue="broadcast">
        <TabsList>
          <TabsTrigger value="broadcast">{t("admin", "tabBroadcast", locale)}</TabsTrigger>
          <TabsTrigger value="branding">{t("admin", "tabBranding", locale)}</TabsTrigger>
          <TabsTrigger value="queues">{t("admin", "tabQueues", locale)}</TabsTrigger>
        </TabsList>
        <TabsContent value="broadcast">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle>{t("admin", "composeTitle", locale)}</CardTitle>
              <CardDescription>{t("admin", "composeDesc", locale)}</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid gap-4 md:grid-cols-2" onSubmit={(event) => void broadcast(event)}>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="title">{t("admin", "headline", locale)}</Label>
                  <Input id="title" name="title" required placeholder={t("admin", "headlinePlaceholder", locale)} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="body">{t("admin", "body", locale)}</Label>
                  <Textarea id="body" name="body" required rows={5} />
                </div>
                <div className="space-y-2">
                  <Label>{t("admin", "severity", locale)}</Label>
                  <Select value={severity} onValueChange={setSeverity}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="info">Info</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="extreme">Extreme</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>{t("admin", "type", locale)}</Label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="broadcast">Broadcast</SelectItem>
                      <SelectItem value="flood">Flood</SelectItem>
                      <SelectItem value="cyclone">Cyclone</SelectItem>
                      <SelectItem value="blackout">Blackout</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="province">{t("admin", "province", locale)}</Label>
                  <Input id="province" name="province" placeholder="Sofala" />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="whatsapp">{t("admin", "whatsappLabel", locale)}</Label>
                  <Input id="whatsapp" name="whatsapp" placeholder="+25884..." />
                  <p className="text-xs text-muted-foreground">{t("admin", "whatsappHint", locale)}</p>
                </div>
                <Button type="submit" size="sm" className="w-fit md:col-span-2">
                  {t("admin", "publish", locale)}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="branding">
          <Card className="border-border shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Palette className="h-5 w-5 text-primary" />
                {t("admin", "brandingTitle", locale)}
              </CardTitle>
              <CardDescription>{t("admin", "brandingDesc", locale)}</CardDescription>
            </CardHeader>
            <CardContent>
              <form className="grid max-w-lg gap-4" onSubmit={(event) => void saveBrand(event)}>
                <div className="space-y-2">
                  <Label htmlFor="brandPrimary">{t("admin", "brandPrimaryLabel", locale)}</Label>
                  <Input
                    id="brandPrimary"
                    value={logoPrimary}
                    onChange={(e) => setLogoPrimary(e.target.value)}
                    required
                    maxLength={48}
                    placeholder={DEFAULT_BRAND.brandPrimary}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="brandSecondary">{t("admin", "brandSecondaryLabel", locale)}</Label>
                  <Input
                    id="brandSecondary"
                    value={logoSecondary}
                    onChange={(e) => setLogoSecondary(e.target.value)}
                    required
                    maxLength={48}
                    placeholder={DEFAULT_BRAND.brandSecondary}
                  />
                </div>
                <div className="rounded-lg border border-border bg-muted/30 px-4 py-3">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    {t("admin", "brandPreview", locale)}
                  </p>
                  <p className="text-lg leading-tight">
                    <span className="font-bold text-primary">{logoPrimary || DEFAULT_BRAND.brandPrimary}</span>{" "}
                    <span className="font-semibold text-foreground">
                      {logoSecondary || DEFAULT_BRAND.brandSecondary}
                    </span>
                  </p>
                </div>
                <Button type="submit" size="sm" className="w-fit" disabled={savingLogo}>
                  {t("admin", "brandSave", locale)}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="queues">
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">{t("admin", "queueReports", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {data?.pendingReports?.map((report) => (
                  <div key={report.id} className="rounded-lg border border-border bg-muted/20 p-3">
                    <p className="font-semibold">{report.title}</p>
                    <Badge variant="outline">{report.severity}</Badge>
                  </div>
                )) ?? <p className="text-muted-foreground">{t("admin", "loading", locale)}</p>}
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">{t("admin", "queueAlerts", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {data?.alerts?.map((alert) => (
                  <div key={alert.id} className="rounded-lg border border-border bg-muted/20 p-3">
                    <p className="font-semibold">{alert.title}</p>
                    <Badge variant="outline">{alert.severity}</Badge>
                  </div>
                )) ?? <p className="text-muted-foreground">{t("admin", "loading", locale)}</p>}
              </CardContent>
            </Card>
            <Card className="border-border shadow-sm">
              <CardHeader>
                <CardTitle className="text-base">{t("admin", "queueSos", locale)}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                {data?.sos?.map((req) => (
                  <div key={req.id} className="rounded-lg border border-border bg-muted/20 p-3">
                    <p className="font-mono text-xs">{req.id}</p>
                    <Badge variant="destructive">{req.status}</Badge>
                  </div>
                )) ?? <p className="text-muted-foreground">{t("admin", "loading", locale)}</p>}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
