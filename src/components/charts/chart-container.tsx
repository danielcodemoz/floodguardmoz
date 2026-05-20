"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Renders charts only after the parent has measurable size (avoids Recharts width/height -1 warnings).
 */
export function ChartContainer({
  className,
  minHeight = 280,
  children,
}: {
  className?: string;
  minHeight?: number;
  children: (size: { width: number; height: number }) => ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setSize({ width: Math.floor(rect.width), height: Math.floor(rect.height) });
      }
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={ref} className={cn("w-full", className)} style={{ minHeight, minWidth: 0 }}>
      {size.width > 0 && size.height > 0 ? children(size) : null}
    </div>
  );
}
