"use client";

import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { temperatureHue, temperaturePercent, weatherVisualMeta } from "@/lib/weather-visual";
import { cn } from "@/lib/utils";

export type WeatherGridRow = {
  province: string;
  district?: string | null;
  temperature: number;
  rainfallMm: number;
  windSpeed: number;
  lightningProb: number;
  weatherCode?: number;
};

export function WeatherProvinceGrid({ rows, locale }: { rows: WeatherGridRow[]; locale: Locale }) {
  if (!rows.length) return null;

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {rows.map((row) => {
        const code = row.weatherCode ?? 0;
        const { Icon, styles } = weatherVisualMeta(code, row.rainfallMm, row.lightningProb);
        const tempPct = temperaturePercent(row.temperature);
        const barColor = temperatureHue(row.temperature);

        return (
          <article
            key={`${row.province}-${row.district}`}
            className="flex gap-3 rounded-xl border border-border bg-card p-3 shadow-sm"
          >
            <div
              className={cn(
                "flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ring-2",
                styles.bg,
                styles.ring,
              )}
            >
              <Icon className={cn("h-8 w-8", styles.icon)} strokeWidth={2} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-foreground">{row.province}</p>
              {row.district ? (
                <p className="truncate text-xs text-muted-foreground">{row.district}</p>
              ) : null}
              <p className="mt-1 text-2xl font-bold tabular-nums text-foreground">
                {Math.round(row.temperature)}°C
              </p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${tempPct}%`, backgroundColor: barColor }}
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                {row.rainfallMm.toFixed(1)} mm · {Math.round(row.windSpeed)} km/h {t("dashboard", "wind", locale)}
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
