import type { LucideIcon } from "lucide-react";
import { Cloud, CloudLightning, CloudRain, CloudSnow, CloudSun, Sun, Wind } from "lucide-react";

export type WeatherVisualKind = "clear" | "partly" | "cloudy" | "rain" | "storm" | "snow" | "wind";

export function weatherKindFromCode(code: number, rainfallMm = 0, lightningProb = 0): WeatherVisualKind {
  if (lightningProb > 0.5 || code >= 95) return "storm";
  if (code >= 71) return "snow";
  if (code >= 61 || rainfallMm > 2) return "rain";
  if (code >= 51) return "rain";
  if (code >= 45) return "cloudy";
  if (code >= 2) return "partly";
  if (code === 0) return "clear";
  return "cloudy";
}

const ICONS: Record<WeatherVisualKind, LucideIcon> = {
  clear: Sun,
  partly: CloudSun,
  cloudy: Cloud,
  rain: CloudRain,
  storm: CloudLightning,
  snow: CloudSnow,
  wind: Wind,
};

const STYLES: Record<WeatherVisualKind, { bg: string; icon: string; ring: string }> = {
  clear: { bg: "from-amber-400 to-orange-500", icon: "text-amber-50", ring: "ring-amber-300/40" },
  partly: { bg: "from-sky-400 to-cyan-500", icon: "text-sky-50", ring: "ring-sky-300/40" },
  cloudy: { bg: "from-slate-400 to-slate-600", icon: "text-slate-50", ring: "ring-slate-300/40" },
  rain: { bg: "from-blue-500 to-sky-700", icon: "text-blue-50", ring: "ring-blue-300/40" },
  storm: { bg: "from-violet-600 to-indigo-800", icon: "text-violet-50", ring: "ring-violet-300/40" },
  snow: { bg: "from-sky-200 to-blue-300", icon: "text-sky-900", ring: "ring-sky-200/60" },
  wind: { bg: "from-teal-400 to-emerald-600", icon: "text-teal-50", ring: "ring-teal-300/40" },
};

export function weatherVisualMeta(
  code: number,
  rainfallMm = 0,
  lightningProb = 0,
): { kind: WeatherVisualKind; Icon: LucideIcon; styles: (typeof STYLES)[WeatherVisualKind] } {
  const kind = weatherKindFromCode(code, rainfallMm, lightningProb);
  return { kind, Icon: ICONS[kind], styles: STYLES[kind] };
}

/** 0–45°C → 0–100 for progress bar */
export function temperaturePercent(temp: number): number {
  return Math.max(0, Math.min(100, ((temp + 5) / 50) * 100));
}

export function temperatureHue(temp: number): string {
  const t = Math.max(-5, Math.min(45, temp));
  const hue = 220 - ((t + 5) / 50) * 220;
  return `hsl(${hue} 75% 45%)`;
}
