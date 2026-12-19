"use client";

import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { UTILITY_COLOR } from "@/components/UtilityIcon";
import { UTILITY_LABEL, type Utility } from "@/lib/types";

export interface ChartRow {
  m: string;
  electricity: number;
  gas: number;
  water: number;
  internet: number;
  base: number;
  tax: number;
  extra: number;
}

const COMPOSITION = [
  { key: "base", label: "Original charges", color: "#0b7a75" },
  { key: "tax", label: "Tax", color: "#f2a93b" },
  { key: "extra", label: "Extra charges", color: "#c93d3d" },
] as const;

const fmt = (v: unknown) => `Rs. ${Math.round(Number(v)).toLocaleString("en-US")}`;
const tick = (v: number) => (v >= 1e6 ? `${Math.round(v / 1e5) / 10}M` : v >= 1000 ? `${Math.round(v / 100) / 10}k` : String(v));

function Frame({ title, hint, summary, children }: { title: string; hint: string; summary: string; children: React.ReactNode }) {
  return (
    <section className="panel p-5">
      <h2 className="text-[18px] font-semibold">{title}</h2>
      <p className="mb-3 text-[13px] text-mute">{hint}</p>
      <p className="sr-only">{summary}</p>
      <div className="h-[280px] w-full" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          {children as React.ReactElement}
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export function SpendByUtility({ data, utilities }: { data: ChartRow[]; utilities: Utility[] }) {
  const summary = data.filter((d) => utilities.some((u) => d[u] > 0)).map((d) => `${d.m}: ${fmt(utilities.reduce((s, u) => s + d[u], 0))}`).join(", ");
  return (
    <Frame title="Monthly spend" hint="What you paid each month, split by utility." summary={summary || "No bills this year."}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e4e9ee" />
        <XAxis dataKey="m" tickLine={false} axisLine={false} fontSize={12} />
        <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={tick} width={44} />
        <Tooltip formatter={(v, n) => [fmt(v), UTILITY_LABEL[n as Utility] ?? n]} cursor={{ fill: "rgba(15,30,46,0.05)" }} />
        <Legend formatter={(n) => UTILITY_LABEL[n as Utility] ?? n} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        {utilities.map((u) => (
          <Bar key={u} dataKey={u} stackId="a" fill={UTILITY_COLOR[u].fg} radius={0} maxBarSize={34} />
        ))}
      </BarChart>
    </Frame>
  );
}

export function Composition({ data }: { data: ChartRow[] }) {
  const summary = data.filter((d) => d.base + d.tax + d.extra > 0).map((d) => `${d.m}: original ${fmt(d.base)}, tax ${fmt(d.tax)}, extra ${fmt(d.extra)}`).join("; ");
  return (
    <Frame title="Original, tax and extra charges" hint="How each month's bills break down." summary={summary || "No bills this year."}>
      <BarChart data={data} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
        <CartesianGrid vertical={false} stroke="#e4e9ee" />
        <XAxis dataKey="m" tickLine={false} axisLine={false} fontSize={12} />
        <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={tick} width={44} />
        <Tooltip formatter={(v, n) => [fmt(v), COMPOSITION.find((c) => c.key === n)?.label ?? n]} cursor={{ fill: "rgba(15,30,46,0.05)" }} />
        <Legend formatter={(n) => COMPOSITION.find((c) => c.key === n)?.label ?? n} iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        {COMPOSITION.map((c) => (
          <Bar key={c.key} dataKey={c.key} stackId="b" fill={c.color} radius={0} maxBarSize={34} />
        ))}
      </BarChart>
    </Frame>
  );
}
