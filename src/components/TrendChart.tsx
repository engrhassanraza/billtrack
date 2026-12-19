"use client";

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export interface TrendPoint {
  month: string;
  total: number;
}

export function TrendChart({ data }: { data: TrendPoint[] }) {
  const summary = data.map((d) => `${d.month}: Rs. ${Math.round(d.total).toLocaleString("en-US")}`).join(", ");
  return (
    <div role="img" aria-label={`Monthly bill trend. ${summary}`} className="h-56 w-full lg:h-64">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b7a75" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#0b7a75" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#e8ecf0" vertical={false} />
          <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#5b6b7b" }} axisLine={false} tickLine={false} />
          <YAxis
            tick={{ fontSize: 12, fill: "#5b6b7b", fontFamily: "IBM Plex Mono" }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => (v >= 1e6 ? `${Math.round(v / 1e5) / 10}M` : v >= 1000 ? `${Math.round(v / 1000)}k` : String(v))}
            width={48}
          />
          <Tooltip
            cursor={{ stroke: "#c3cdd6" }}
            formatter={(v) => [`Rs. ${Math.round(Number(v)).toLocaleString("en-US")}`, "Total"]}
            contentStyle={{ borderRadius: 10, border: "1px solid #e1e6eb", fontSize: 12, boxShadow: "none" }}
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke="#0b7a75"
            strokeWidth={2.5}
            fill="url(#trendFill)"
            dot={{ r: 3.5, fill: "#fff", stroke: "#0b7a75", strokeWidth: 2 }}
            activeDot={{ r: 5 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
