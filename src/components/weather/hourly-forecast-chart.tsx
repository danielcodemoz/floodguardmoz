"use client";

import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { format, parseISO } from "date-fns";
import { ChartContainer } from "@/components/charts/chart-container";

export type HourlyChartPoint = {
  time: string;
  label: string;
  temperature: number;
  precipitation: number;
  windSpeed: number;
};

export function HourlyForecastChart({ data }: { data: HourlyChartPoint[] }) {
  if (!data.length) return null;

  return (
    <ChartContainer className="h-full min-h-[280px]">
      {({ width, height }) => (
        <LineChart width={width} height={height} data={data}>
          <CartesianGrid strokeDasharray="3 6" opacity={0.25} />
          <XAxis dataKey="label" tick={{ fill: "#64748b", fontSize: 10 }} interval="preserveStartEnd" />
          <YAxis yAxisId="left" tick={{ fill: "#64748b", fontSize: 10 }} />
          <YAxis yAxisId="right" orientation="right" tick={{ fill: "#64748b", fontSize: 10 }} />
          <Tooltip
            labelFormatter={(_, payload) => {
              const row = payload?.[0]?.payload as HourlyChartPoint | undefined;
              if (!row?.time) return "";
              try {
                return format(parseISO(row.time), "EEE d MMM, HH:mm");
              } catch {
                return row.time;
              }
            }}
          />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="precipitation"
            name="Rain (mm)"
            stroke="#0284c7"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="temperature"
            name="Temp (°C)"
            stroke="#f59e0b"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="windSpeed"
            name="Wind (km/h)"
            stroke="#10b981"
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      )}
    </ChartContainer>
  );
}
