"use client";

import { Area, AreaChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer } from "@/components/charts/chart-container";

export function WeatherChart({
  data,
}: {
  data: { province: string; rainfall: number; wind: number; temp: number }[];
}) {
  if (!data.length) return null;

  return (
    <ChartContainer className="h-full min-h-[260px]">
      {({ width, height }) => (
        <AreaChart width={width} height={height} data={data}>
          <defs>
            <linearGradient id="rain" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.7} />
              <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 6" opacity={0.25} />
          <XAxis dataKey="province" tick={{ fill: "#64748b", fontSize: 11 }} />
          <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="rainfall"
            stroke="#0284c7"
            fillOpacity={1}
            fill="url(#rain)"
            name="mm"
            isAnimationActive={false}
          />
          <Area
            type="monotone"
            dataKey="wind"
            stroke="#f97316"
            fillOpacity={0.08}
            fill="#fb923c"
            name="km/h"
            isAnimationActive={false}
          />
        </AreaChart>
      )}
    </ChartContainer>
  );
}
