"use client";

import { motion } from "framer-motion";
import { CloudLightning, CloudRain, Sun, Thermometer, Wind } from "lucide-react";
import { cn } from "@/lib/utils";

type IconKind = "sun" | "rain" | "temp" | "wind" | "storm";

const config: Record<
  IconKind,
  { Icon: typeof Sun; gradient: string; ring: string; glow: string; delay: number }
> = {
  sun: {
    Icon: Sun,
    gradient: "from-amber-400 via-orange-500 to-yellow-400",
    ring: "ring-amber-200/50",
    glow: "shadow-[0_8px_32px_rgba(251,191,36,0.55)]",
    delay: 0,
  },
  rain: {
    Icon: CloudRain,
    gradient: "from-sky-400 via-cyan-500 to-blue-600",
    ring: "ring-cyan-200/50",
    glow: "shadow-[0_8px_32px_rgba(56,189,248,0.55)]",
    delay: 0.12,
  },
  temp: {
    Icon: Thermometer,
    gradient: "from-rose-500 via-orange-500 to-amber-400",
    ring: "ring-rose-200/50",
    glow: "shadow-[0_8px_32px_rgba(244,63,94,0.45)]",
    delay: 0.24,
  },
  wind: {
    Icon: Wind,
    gradient: "from-teal-400 via-emerald-500 to-green-500",
    ring: "ring-emerald-200/50",
    glow: "shadow-[0_8px_32px_rgba(52,211,153,0.45)]",
    delay: 0.36,
  },
  storm: {
    Icon: CloudLightning,
    gradient: "from-violet-500 via-purple-600 to-indigo-600",
    ring: "ring-violet-200/50",
    glow: "shadow-[0_8px_32px_rgba(139,92,246,0.5)]",
    delay: 0.48,
  },
};

export function WeatherIcon3D({
  kind,
  size = "lg",
  className,
}: {
  kind: IconKind;
  size?: "md" | "lg" | "xl";
  className?: string;
}) {
  const { Icon, gradient, ring, glow, delay } = config[kind];
  const box =
    size === "xl" ? "h-[7.5rem] w-[7.5rem] sm:h-32 sm:w-32" : size === "lg" ? "h-20 w-20 sm:h-24 sm:w-24" : "h-14 w-14";
  const iconSize =
    size === "xl" ? "h-[3.25rem] w-[3.25rem] sm:h-14 sm:w-14" : size === "lg" ? "h-10 w-10 sm:h-11 sm:w-11" : "h-7 w-7";

  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      <motion.div
        className={cn(
          "relative isolate flex items-center justify-center rounded-3xl bg-gradient-to-br ring-2",
          box,
          gradient,
          ring,
          glow,
          "transform-gpu [backface-visibility:hidden]",
        )}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut", delay }}
      >
        <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-inset ring-white/40" />
        <div className="pointer-events-none absolute left-2 right-2 top-2 h-1/3 rounded-t-[1.1rem] bg-gradient-to-b from-white/30 to-transparent" />
        <Icon className={cn("relative z-10 text-white", iconSize)} strokeWidth={2.75} />
        {kind === "rain" &&
          [22, 42, 62].map((left, i) => (
            <motion.span
              key={left}
              className="absolute bottom-4 h-4 w-1 rounded-full bg-cyan-50"
              style={{ left: `${left}%` }}
              animate={{ y: [0, 10, 0], opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.15 }}
            />
          ))}
      </motion.div>
    </motion.div>
  );
}

export function HeroWeatherShowcase({ className }: { className?: string }) {
  return (
    <div className={cn("relative flex items-end justify-center gap-3 sm:gap-6", className)}>
      <WeatherIcon3D kind="sun" size="xl" />
      <WeatherIcon3D kind="rain" size="xl" className="z-10 sm:-mt-8" />
      <WeatherIcon3D kind="temp" size="xl" />
      <WeatherIcon3D kind="wind" size="lg" className="absolute -left-2 top-8 hidden opacity-90 sm:block" />
      <WeatherIcon3D kind="storm" size="lg" className="absolute -right-2 top-4 hidden opacity-90 sm:block" />
    </div>
  );
}
