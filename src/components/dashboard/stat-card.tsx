"use client";

import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const themes = {
  sky: {
    card: "border-sky-300/50 bg-gradient-to-br from-sky-500 via-sky-600 to-blue-700 text-white shadow-lg shadow-sky-500/30 dark:border-sky-500/40 dark:from-sky-600 dark:via-blue-700 dark:to-slate-900 dark:shadow-sky-950/50",
    title: "text-sky-50",
    value: "text-white",
    hint: "text-sky-100/90",
    icon: "bg-white/20 text-white ring-1 ring-white/40 shadow-inner",
  },
  amber: {
    card: "border-amber-300/50 bg-gradient-to-br from-amber-500 via-orange-500 to-amber-700 text-white shadow-lg shadow-amber-500/30 dark:border-amber-500/40 dark:from-amber-600 dark:via-orange-700 dark:to-slate-900 dark:shadow-amber-950/50",
    title: "text-amber-50",
    value: "text-white",
    hint: "text-amber-100/90",
    icon: "bg-white/20 text-white ring-1 ring-white/40 shadow-inner",
  },
  rose: {
    card: "border-rose-300/50 bg-gradient-to-br from-rose-500 via-red-500 to-rose-800 text-white shadow-lg shadow-rose-500/30 dark:border-rose-500/40 dark:from-rose-600 dark:via-red-700 dark:to-slate-900 dark:shadow-rose-950/50",
    title: "text-rose-50",
    value: "text-white",
    hint: "text-rose-100/90",
    icon: "bg-white/20 text-white ring-1 ring-white/40 shadow-inner",
  },
  emerald: {
    card: "border-emerald-300/50 bg-gradient-to-br from-emerald-500 via-teal-500 to-emerald-800 text-white shadow-lg shadow-emerald-500/30 dark:border-emerald-500/40 dark:from-emerald-600 dark:via-teal-700 dark:to-slate-900 dark:shadow-emerald-950/50",
    title: "text-emerald-50",
    value: "text-white",
    hint: "text-emerald-100/90",
    icon: "bg-white/20 text-white ring-1 ring-white/40 shadow-inner",
  },
} as const;

type Tone = keyof typeof themes;

export function StatCard({
  title,
  value,
  hint,
  icon: Icon,
  tone = "sky",
  index = 0,
}: {
  title: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  tone?: Tone;
  index?: number;
}) {
  const theme = themes[tone];

  return (
    <div
      className="animate-in fade-in slide-in-from-bottom-2 duration-300 fill-mode-both"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <Card
        className={cn(
          "relative overflow-hidden border shadow-md transition-shadow hover:shadow-xl",
          theme.card,
        )}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-white/10"
          aria-hidden
        />
        <CardHeader className="relative flex flex-row items-start justify-between space-y-0 pb-2">
          <CardTitle className={cn("pr-2 text-sm font-medium", theme.title)}>{title}</CardTitle>
          <div
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
              theme.icon,
            )}
          >
            <Icon className="h-5 w-5" strokeWidth={2.35} />
          </div>
        </CardHeader>
        <CardContent className="relative">
          <div className={cn("text-2xl font-bold tracking-tight tabular-nums drop-shadow-sm", theme.value)}>
            {value}
          </div>
          {hint ? <p className={cn("mt-2 line-clamp-2 text-sm", theme.hint)}>{hint}</p> : null}
        </CardContent>
      </Card>
    </div>
  );
}
