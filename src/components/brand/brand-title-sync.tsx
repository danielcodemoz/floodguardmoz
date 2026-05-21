"use client";

import { useEffect } from "react";
import { formatBrandTitle } from "@/lib/brand-display";
import { useBrand } from "@/hooks/use-brand";

/** Keeps browser tab / PWA application name aligned with Admin logo branding. */
export function BrandTitleSync() {
  const { brandPrimary, brandSecondary } = useBrand();
  const appName = formatBrandTitle({ brandPrimary, brandSecondary });

  useEffect(() => {
    const meta = document.querySelector('meta[name="application-name"]');
    if (meta) meta.setAttribute("content", appName);

    const apple = document.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (apple) apple.setAttribute("content", appName);

    const parts = document.title.split(" · ");
    if (parts.length > 1) {
      document.title = `${parts[0]} · ${appName}`;
    }
  }, [appName]);

  return null;
}
