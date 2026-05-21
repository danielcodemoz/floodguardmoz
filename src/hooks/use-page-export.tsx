"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { formatBrandTitle } from "@/lib/brand-display";
import type { PdfExportPayload } from "@/lib/pdf-export";
import { useBrand } from "@/hooks/use-brand";

type Listener = () => void;

let currentPayload: PdfExportPayload | null = null;
const listeners = new Set<Listener>();

function emit() {
  for (const l of listeners) l();
}

function subscribe(listener: Listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return currentPayload;
}

function getServerSnapshot(): PdfExportPayload | null {
  return null;
}

/** Provider is a passthrough — store is module-level, no React state involved. */
export function PageExportProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}

/** Register the current page's export payload. Safe to call repeatedly. */
export function usePageExport(payload: PdfExportPayload | null) {
  const { brandPrimary, brandSecondary } = useBrand();
  const appName = formatBrandTitle({ brandPrimary, brandSecondary });
  const enriched = payload ? { ...payload, appName } : null;
  const key = enriched ? stableKey(enriched) : "";

  useEffect(() => {
    currentPayload = enriched;
    emit();
    return () => {
      currentPayload = null;
      emit();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- payload referenced via stable serialized key
  }, [key]);
}

/** Read the current export payload (subscribes only when component reads it). */
export function useCurrentExportPayload(): PdfExportPayload | null {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function getCurrentExportPayload(): PdfExportPayload | null {
  return currentPayload;
}

function stableKey(payload: PdfExportPayload): string {
  const sections = payload.sections
    .map((s) => {
      const lines = s.lines ?? [];
      const table = s.table
        ? `${s.table.columns.join("|")}#${s.table.rows.map((r) => r.join("|")).join(";")}`
        : "";
      return `${s.heading}|${s.icon ?? ""}|${lines.length}|${lines.join("§")}|${table}`;
    })
    .join("\n");
  const captures =
    payload.imageCaptures?.map((c) => `${c.selector}|${c.caption ?? ""}`).join(";") ?? "";
  return `${payload.appName ?? ""}::${payload.pageTitle}::${payload.subtitle ?? ""}::${sections}::${captures}`;
}
