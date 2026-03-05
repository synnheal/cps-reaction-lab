"use client";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

interface LiveGraphProps {
  data: { index: number; value: number }[];
  label: string;
  color?: string;
}

export function LiveGraph({ data, label, color = "oklch(0.65 0.2 260)" }: LiveGraphProps) {
  const id = label.replace(/\s/g, "-");

  return (
    <div className="h-36 w-full rounded-xl border border-border/60 bg-card/40 backdrop-blur-sm p-3">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={`gradient-${id}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" opacity={0.06} />
          <XAxis dataKey="index" hide />
          <YAxis
            width={36}
            fontSize={10}
            tickFormatter={(v) => Math.round(v).toString()}
            axisLine={false}
            tickLine={false}
            opacity={0.5}
          />
          <Tooltip
            formatter={(value) => [Math.round(Number(value) * 100) / 100, label]}
            labelFormatter={() => ""}
            contentStyle={{
              background: "oklch(0.16 0.02 270 / 0.9)",
              border: "1px solid oklch(0.25 0.02 270)",
              borderRadius: "8px",
              fontSize: "12px",
              backdropFilter: "blur(8px)",
            }}
          />
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            fill={`url(#gradient-${id})`}
            dot={false}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
