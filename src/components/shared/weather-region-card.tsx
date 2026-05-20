"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const accents = [
  "border-t-sky-500",
  "border-t-emerald-500",
  "border-t-amber-500",
  "border-t-violet-500",
] as const;

type WeatherRegionCardProps = {
  province: string;
  index: number;
  children: React.ReactNode;
  className?: string;
};

export function WeatherRegionCard({ province, index, children, className }: WeatherRegionCardProps) {
  const accent = accents[index % accents.length]!;
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -1 }}
      className={cn(
        "border border-t-4 bg-card p-4 shadow-sm transition-shadow hover:shadow-md",
        accent,
        className,
      )}
    >
      <p className="text-base font-semibold text-foreground">{province}</p>
      {children}
    </motion.div>
  );
}
