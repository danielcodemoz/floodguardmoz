"use client";

import { useState } from "react";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useLocale } from "@/hooks/use-locale";
import { t } from "@/lib/i18n";
import { getOrCreateUserId } from "@/lib/session";
import { useGeolocation } from "@/hooks/use-geolocation";

export function FloatingSOS() {
  const [open, setOpen] = useState(false);
  const geo = useGeolocation();
  const { locale } = useLocale();

  async function submit() {
    if (geo.status !== "ready") {
      toast.error(t("common", "sosNeedGps", locale));
      return;
    }
    const userId = getOrCreateUserId();
    const res = await fetch("/api/sos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        lat: geo.lat,
        lng: geo.lng,
      }),
    });
    if (!res.ok) {
      toast.error(t("common", "sosFail", locale));
      return;
    }
    toast.success(t("common", "sosOk", locale));
    setOpen(false);
  }

  return (
    <>
      <Button
        type="button"
        onClick={() => setOpen(true)}
        size="lg"
        variant="destructive"
        className="fixed bottom-6 left-6 z-50 h-11 rounded-full px-5 shadow-md sm:bottom-8 sm:left-8"
      >
        <AlertTriangle className="h-5 w-5" />
        SOS
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="border-border bg-card">
          <DialogHeader>
            <DialogTitle>{t("common", "sosTitle", locale)}</DialogTitle>
            <DialogDescription>{t("common", "sosDesc", locale)}</DialogDescription>
          </DialogHeader>
          <div className="rounded-lg border border-border bg-muted/40 p-3 text-sm">
            <p className="font-semibold text-destructive">GPS</p>
            <p className="mt-2 text-muted-foreground">
              {geo.status === "ready"
                ? `${geo.lat.toFixed(4)}, ${geo.lng.toFixed(4)}`
                : geo.status === "pending"
                  ? "Getting location…"
                  : geo.status === "denied"
                    ? "Permission denied."
                    : geo.error ?? "Waiting for GPS"}
            </p>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("common", "sosCancel", locale)}
            </Button>
            <Button variant="destructive" onClick={submit}>
              {t("common", "sosSend", locale)}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
