"use client";

import { CloudLightning, CloudRain, Droplets, ThermometerSun, Wind } from "lucide-react";
import { motion } from "framer-motion";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { temperaturePercent, weatherKindFromCode, weatherVisualMeta } from "@/lib/weather-visual";
import { cn } from "@/lib/utils";

export type WeatherHeroRow = {
  province: string;
  district?: string | null;
  temperature: number;
  rainfallMm: number;
  windSpeed: number;
  humidity: number;
  lightningProb: number;
  weatherCode?: number;
};

const KIND_BG: Record<ReturnType<typeof weatherKindFromCode>, string> = {
  clear: "from-amber-400 via-orange-500 to-rose-500",
  partly: "from-sky-400 via-cyan-500 to-blue-600",
  cloudy: "from-slate-400 via-slate-500 to-slate-700",
  rain: "from-sky-500 via-blue-600 to-indigo-700",
  storm: "from-violet-600 via-indigo-700 to-slate-900",
  snow: "from-sky-200 via-sky-300 to-blue-400",
  wind: "from-emerald-400 via-teal-500 to-cyan-600",
};

export function WeatherProvinceHero({
  row,
  locale,
  caption,
}: {
  row: WeatherHeroRow | null;
  locale: Locale;
  caption?: string;
}) {
  if (!row) {
    return (
      <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 rounded-2xl bg-linear-to-br from-slate-200 via-slate-300 to-slate-400 p-6 text-center text-white shadow-md">
        <CloudRain className="h-12 w-12 opacity-80" />
        <p className="text-sm font-medium opacity-90">
          {caption ?? t("weather", "snapshotTitle", locale)}
        </p>
      </div>
    );
  }

  const code = row.weatherCode ?? 0;
  const kind = weatherKindFromCode(code, row.rainfallMm, row.lightningProb);
  const { Icon } = weatherVisualMeta(code, row.rainfallMm, row.lightningProb);
  const tempPct = temperaturePercent(row.temperature);
  const conditionLabel =
    row.lightningProb > 0.5
      ? t("weather", "stormRisk", locale)
      : row.rainfallMm > 2
        ? t("weather", "rainLikely", locale)
        : t("weather", "clear", locale);

  return (
    <div
      className={cn(
        "relative flex h-full min-h-[280px] flex-col gap-4 overflow-hidden bg-linear-to-br p-5 text-white shadow-lg",
        KIND_BG[kind],
      )}
    >
      <div className="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-10 -left-6 h-44 w-44 rounded-full bg-white/10 blur-3xl" />

      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-widest opacity-80">
            {t("weather", "snapshotTitle", locale)}
          </p>
          <p className="truncate text-lg font-bold">{row.province}</p>
          {row.district ? (
            <p className="truncate text-xs opacity-80">{row.district}</p>
          ) : null}
        </div>
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="flex h-16 w-16 shrink-0 items-center justify-center bg-white/20 ring-2 ring-white/40 backdrop-blur-sm"
        >
          <Icon className="h-9 w-9" strokeWidth={2.25} />
        </motion.div>
      </div>

      <div className="relative">
        <p className="text-5xl font-bold tabular-nums leading-none drop-shadow-sm">
          {Math.round(row.temperature)}°
          <span className="text-2xl font-semibold opacity-80">C</span>
        </p>
        <p className="mt-1 text-sm font-medium opacity-90">{conditionLabel}</p>
        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/20">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${tempPct}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="h-full rounded-full bg-white/80"
          />
        </div>
      </div>

      <div className="relative grid grid-cols-2 gap-2 text-xs">
        <HeroStat
          icon={<CloudRain className="h-4 w-4" />}
          label={t("dashboard", "rain", locale)}
          value={`${row.rainfallMm.toFixed(1)} mm`}
        />
        <HeroStat
          icon={<Wind className="h-4 w-4" />}
          label={t("dashboard", "wind", locale)}
          value={`${Math.round(row.windSpeed)} km/h`}
        />
        <HeroStat
          icon={<Droplets className="h-4 w-4" />}
          label={t("dashboard", "humidity", locale)}
          value={`${Math.round(row.humidity)}%`}
        />
        <HeroStat
          icon={
            row.lightningProb > 0.5 ? (
              <CloudLightning className="h-4 w-4" />
            ) : (
              <ThermometerSun className="h-4 w-4" />
            )
          }
          label={t("weather", "lightningLabel", locale)}
          value={`${Math.round(row.lightningProb * 100)}%`}
        />
      </div>
    </div>
  );
}

function HeroStat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 bg-white/15 px-3 py-2 backdrop-blur-sm">
      <span className="opacity-90">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide opacity-70">{label}</p>
        <p className="truncate text-sm font-semibold tabular-nums">{value}</p>
      </div>
    </div>
  );
}
