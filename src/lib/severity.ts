import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";

export type SeverityKey =
  | "info"
  | "low"
  | "moderate"
  | "high"
  | "extreme"
  | "critical"
  | "minor"
  | "major"
  | "safe";

export function normalizeSeverity(raw: string): SeverityKey {
  const s = raw.toLowerCase();
  if (s === "critical") return "critical";
  if (s === "extreme") return "extreme";
  if (s === "high") return "high";
  if (s === "moderate") return "moderate";
  if (s === "low") return "low";
  if (s === "minor") return "minor";
  if (s === "major") return "major";
  if (s === "safe") return "safe";
  return "info";
}

export function severityLabel(raw: string, locale: Locale): string {
  const key = normalizeSeverity(raw);
  return t("severity", key, locale);
}

export function severityBadgeVariant(
  raw: string,
):
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "success"
  | "warning"
  | "moderate"
  | "danger"
  | "extreme" {
  const key = normalizeSeverity(raw);
  switch (key) {
    case "extreme":
      return "extreme";
    case "critical":
      return "danger";
    case "high":
    case "major":
      return "destructive";
    case "moderate":
      return "moderate";
    case "minor":
      return "warning";
    case "low":
    case "info":
      return "secondary";
    case "safe":
      return "success";
    default:
      return "outline";
  }
}

const RISK_LEVEL_KEYS = {
  safe: "levelSafe",
  moderate: "levelModerate",
  high: "levelHigh",
  extreme: "levelExtreme",
} as const;

export function riskLevelLabel(raw: string, locale: Locale): string {
  const key = normalizeSeverity(raw);
  const floodKey = RISK_LEVEL_KEYS[key as keyof typeof RISK_LEVEL_KEYS];
  if (floodKey) return t("flood", floodKey, locale);
  return severityLabel(raw, locale);
}
