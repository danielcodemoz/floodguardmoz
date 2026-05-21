"use client";

import { useCallback, useEffect, useState } from "react";
import { BellRing } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useLocale } from "@/hooks/use-locale";
import { t } from "@/lib/i18n";
import { severityBadgeVariant, severityLabel } from "@/lib/severity";
import { translateAlertBody, translateAlertTitle } from "@/lib/translate-content";
import { formatBrandTitle } from "@/lib/brand-display";
import { useBrand } from "@/hooks/use-brand";
import { fetchJsonCached } from "@/lib/client-fetch";

type AlertLite = {
  id: string;
  title: string;
  body: string;
  severity: string;
  type: string;
};

export function NotificationBell() {
  const { locale } = useLocale();
  const brand = useBrand();
  const [items, setItems] = useState<AlertLite[]>([]);

  const refresh = useCallback(async () => {
    try {
      const data = await fetchJsonCached<{ alerts: AlertLite[] }>("/api/alerts");
      setItems(data.alerts.slice(0, 6));
    } catch {
      // network blip or HMR — fail silently
    }
  }, []);

  useEffect(() => {
    void refresh();
    const id = window.setInterval(refresh, 120_000);
    return () => window.clearInterval(id);
  }, [refresh]);

  async function simulateSms() {
    toast.success(t("notifications", "smsToast", locale));
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(formatBrandTitle(brand), {
        body: t("notifications", "smsBody", locale),
      });
    } else if ("Notification" in window && Notification.permission !== "denied") {
      await Notification.requestPermission();
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <BellRing className="h-5 w-5" />
          {items.length > 0 && (
            <Badge className="absolute -right-1 -top-1 h-5 min-w-[1.25rem] px-1 text-[10px]" variant="danger">
              {items.length}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuLabel>{t("notifications", "feedTitle", locale)}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <ScrollArea className="max-h-72">
          <div className="flex flex-col gap-2 pr-2">
            {items.map((alert) => (
              <DropdownMenuItem
                key={alert.id}
                className="flex cursor-default flex-col items-start gap-1 rounded-xl bg-white/40 dark:bg-white/5"
                onSelect={(e) => e.preventDefault()}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{translateAlertTitle(alert.title, locale)}</p>
                  <Badge variant={severityBadgeVariant(alert.severity)} className="shrink-0">
                    {severityLabel(alert.severity, locale)}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{translateAlertBody(alert.body, locale)}</p>
              </DropdownMenuItem>
            ))}
            {!items.length && (
              <p className="px-2 text-sm text-muted-foreground">{t("notifications", "empty", locale)}</p>
            )}
          </div>
        </ScrollArea>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => void simulateSms()}>{t("notifications", "simulateSms", locale)}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
