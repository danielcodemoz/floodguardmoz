"use client";

import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatBrandTitle } from "@/lib/brand-display";
import { downloadPagePdf } from "@/lib/pdf-export";
import { useBrand } from "@/hooks/use-brand";
import { useLocale } from "@/hooks/use-locale";
import { t } from "@/lib/i18n";
import { getCurrentExportPayload, useCurrentExportPayload } from "@/hooks/use-page-export";

export function ExportPdfButton({ className }: { className?: string }) {
  const { locale } = useLocale();
  const brand = useBrand();
  const payload = useCurrentExportPayload();
  const [busy, setBusy] = useState(false);

  async function onExport() {
    const live = getCurrentExportPayload() ?? payload;
    const withBrand = live
      ? { ...live, appName: live.appName ?? formatBrandTitle(brand) }
      : null;
    if (
      !withBrand ||
      !withBrand.sections.length ||
      withBrand.sections.every((s) => !(s.lines?.length || s.table?.rows.length))
    ) {
      toast.message(t("export", "noData", locale));
      return;
    }
    setBusy(true);
    try {
      await downloadPagePdf(withBrand);
      toast.success(t("export", "exported", locale));
    } catch (err) {
      console.error("PDF export failed", err);
      toast.error(t("export", "failed", locale));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className={cn("shrink-0", className)}
      disabled={busy}
      onClick={() => void onExport()}
    >
      {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <FileDown className="mr-2 h-4 w-4" />}
      {busy ? t("export", "exporting", locale) : t("export", "pdf", locale)}
    </Button>
  );
}
