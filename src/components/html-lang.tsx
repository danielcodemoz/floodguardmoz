"use client";

import { useEffect } from "react";
import { useLocale } from "@/hooks/use-locale";

/** Syncs `<html lang>` with the user's chosen locale for a11y/SEO (Changana → `ts` family). */
export function HtmlLang() {
  const { locale } = useLocale();

  useEffect(() => {
    document.documentElement.lang = locale === "pt" ? "pt" : locale === "ch" ? "ts" : "en";
  }, [locale]);

  return null;
}
