"use client";

import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, XAxis } from "recharts";

export function UsageBars({ data, unit }: { data: { month: string; units: number; current: boolean }[]; unit: string }) {
  return (
    <div
      className="h-44 w-full"
      role="img"
      aria-label={`Usage comparison. ${data.map((d) => `${d.month}: ${d.units} ${unit}`).join(", ")}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5b6b7b" }} axisLine={{ stroke: "#e1e6eb" }} tickLine={false} />
          <Bar dataKey="units" radius={[8, 8, 0, 0]} maxBarSize={64}>
            {data.map((d, i) => (
              <Cell key={i} fill={d.current ? "#0b7a75" : "#cdd7df"} />
            ))}
            <LabelList
              dataKey="units"
              position="top"
              fontSize={12}
              fontFamily="IBM Plex Mono"
              fontWeight={500}
              fill="#0f1e2e"
              formatter={(v) => `${v} ${unit}`}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
