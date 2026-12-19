import Link from "next/link";
import { BarChart3, Receipt } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/PageHeader";
import { BillTable } from "@/components/BillTable";
import { UtilityIcon, UTILITY_COLOR } from "@/components/UtilityIcon";
import { Composition, SpendByUtility, type ChartRow } from "@/components/AnalyticsCharts";
import { UTILITIES, availableYears, buildYear, countable, forecastNext, monthKey } from "@/lib/analytics";
import { ForecastCard } from "@/components/ForecastCard";
import { monthLabel, rs } from "@/lib/format";
import { UTILITY_LABEL, type Bill, type Utility } from "@/lib/types";

export const metadata = { title: "Analytics" };

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ year?: string; u?: string }> }) {
  const sp = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("bills").select("*").order("billing_month", { ascending: false });
  const bills = (data ?? []) as Bill[];

  const years = availableYears(bills);
  const year = years.includes(Number(sp.year)) ? Number(sp.year) : years[0];
  const only = (UTILITIES as string[]).includes(sp.u ?? "") ? (sp.u as Utility) : null;

  const y = buildYear(bills, year, only);
  const forecast = forecastNext(bills, only);
  const shown: Utility[] = only ? [only] : UTILITIES;
  const href = (p: { year?: number; u?: Utility | null }) => {
    const q = new URLSearchParams();
    q.set("year", String(p.year ?? year));
    const u = p.u === undefined ? only : p.u;
    if (u) q.set("u", u);
    return `/analytics?${q.toString()}`;
  };

  const chart: ChartRow[] = y.rows.map((r) => ({
    m: monthLabel(`${r.month}-01`, { month: "short" }),
    electricity: Math.round(r.by.electricity.total),
    gas: Math.round(r.by.gas.total),
    water: Math.round(r.by.water.total),
    internet: Math.round(r.by.internet.total),
    base: Math.round(r.base),
    tax: Math.round(r.tax),
    extra: Math.round(r.extra),
  }));

  const yearBills = bills.filter((b) => countable(b) && monthKey(b).startsWith(`${year}-`) && (!only || b.utility === only));
  const pct = (n: number) => (y.totals.total > 0 ? `${Math.round((n / y.totals.total) * 100)}% of total` : "—");
  const dash = (n: number) => (n > 0 ? rs(n) : "—");
  const single = only ? y.perUtility[0] : null;

  return (
    <>
      <PageHeader
        eyebrow="Insights"
        title="Analytics"
        subtitle={`${year}${only ? ` · ${UTILITY_LABEL[only]}` : " · all utilities"}. Based on the bills you uploaded.`}
      />

      <div className="mb-5 flex flex-col gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Utility">
          <Chip href={href({ u: null })} on={!only}>
            All utilities
          </Chip>
          {UTILITIES.map((u) => (
            <Chip key={u} href={href({ u })} on={only === u} dot={UTILITY_COLOR[u].fg}>
              {UTILITY_LABEL[u]}
            </Chip>
          ))}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Year">
          {years.map((yr) => (
            <Chip key={yr} href={href({ year: yr })} on={yr === year}>
              {yr}
            </Chip>
          ))}
        </div>
      </div>

      {forecast.total && (
        <div className="mb-5">
          <ForecastCard data={forecast} />
        </div>
      )}

      {y.totals.bills === 0 ? (
        <div className="panel mx-auto flex max-w-xl flex-col items-center gap-3 border-dashed px-6 py-14 text-center">
          <BarChart3 size={30} className="text-mute" />
          <p className="text-[15px] font-semibold">No {only ? UTILITY_LABEL[only].toLowerCase() + " " : ""}bills in {year}</p>
          <p className="text-[14px] text-mute">Upload a bill for this year to see monthly totals, tax and extra charges here.</p>
          <Link href="/upload" className="btn btn-primary mt-1">
            Upload a bill
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Kpi label={`Total paid in ${year}`} value={rs(y.totals.total)} note={`${y.totals.bills} bill${y.totals.bills === 1 ? "" : "s"}`} />
            <Kpi label="Average per month" value={rs(y.avgMonthly)} note={`${y.activeMonths} month${y.activeMonths === 1 ? "" : "s"} with bills`} />
            <Kpi label="Tax paid" value={rs(y.totals.tax)} note={pct(y.totals.tax)} />
            <Kpi label="Extra charges" value={rs(y.totals.extra)} note={`${pct(y.totals.extra)} · surcharges, fees`} />
          </div>

          <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
            <SpendByUtility data={chart} utilities={shown} />
            <Composition data={chart} />
          </div>

          {!only && (
            <section>
              <h2 className="mb-3 text-[18px] font-semibold">By utility, {year}</h2>
              <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {y.perUtility.map((u) => (
                  <Link key={u.utility} href={href({ u: u.utility })} className="panel flex flex-col gap-3 p-4 transition hover:border-[#c5cdd5]">
                    <div className="flex items-center gap-3">
                      <UtilityIcon utility={u.utility} size={36} />
                      <div className="min-w-0">
                        <p className="text-[14.5px] font-semibold">{UTILITY_LABEL[u.utility]}</p>
                        <p className="text-[12px] text-mute">{u.bills ? `${u.bills} bill${u.bills === 1 ? "" : "s"}` : "No bills"}</p>
                      </div>
                    </div>
                    <p className="num text-[22px] font-semibold">{u.bills ? rs(u.total) : "—"}</p>
                    {u.bills > 0 && (
                      <dl className="space-y-1 text-[12.5px] text-mute">
                        <Line k="Average / month" v={rs(u.avgMonthly)} />
                        <Line k="Tax" v={dash(u.tax)} />
                        <Line k="Extra charges" v={dash(u.extra)} />
                        {u.units > 0 && <Line k="Usage" v={`${Math.round(u.units).toLocaleString("en-US")} ${u.unitLabel ?? "units"}`} />}
                        {u.peak && <Line k="Highest month" v={`${monthLabel(`${u.peak.month}-01`, { month: "short" })} · ${rs(u.peak.total)}`} />}
                      </dl>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {single && single.bills > 0 && (
            <section className="panel grid grid-cols-[minmax(0,1fr)] gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
              <Stat k={`${UTILITY_LABEL[single.utility]} total`} v={rs(single.total)} />
              <Stat k="Average per month" v={rs(single.avgMonthly)} />
              <Stat k="Total usage" v={single.units > 0 ? `${Math.round(single.units).toLocaleString("en-US")} ${single.unitLabel ?? "units"}` : "—"} />
              <Stat k="Cost per unit" v={single.costPerUnit ? `Rs. ${single.costPerUnit.toFixed(2)}` : "—"} />
            </section>
          )}

          <section className="panel overflow-hidden">
            <h2 className="px-5 pb-3 pt-5 text-[18px] font-semibold">Month by month</h2>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-[13.5px]">
                <thead>
                  <tr className="border-y border-line bg-[#fafbfc] text-left">
                    <Th>Month</Th>
                    {!only && shown.map((u) => <Th key={u} right>{UTILITY_LABEL[u]}</Th>)}
                    {only && <Th right>Usage</Th>}
                    {only && <Th right>Rs. / unit</Th>}
                    <Th right>Total</Th>
                    <Th right>Original</Th>
                    <Th right>Tax</Th>
                    <Th right>Extra</Th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {y.rows.map((r) => {
                    const has = r.bills > 0;
                    const ou = only ? r.by[only] : null;
                    return (
                      <tr key={r.month} className={has ? "" : "text-mute/60"}>
                        <td className="whitespace-nowrap px-5 py-2.5 font-medium">{monthLabel(`${r.month}-01`, { month: "long" })}</td>
                        {!only && shown.map((u) => <Td key={u}>{r.by[u].bills ? rs(r.by[u].total) : "—"}</Td>)}
                        {ou && <Td>{ou.units > 0 ? Math.round(ou.units).toLocaleString("en-US") : "—"}</Td>}
                        {ou && <Td>{ou.units > 0 ? (ou.total / ou.units).toFixed(2) : "—"}</Td>}
                        <Td strong>{has ? rs(r.total) : "—"}</Td>
                        <Td>{has ? rs(r.base) : "—"}</Td>
                        <Td>{has ? dash(r.tax) : "—"}</Td>
                        <Td>{has ? dash(r.extra) : "—"}</Td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr className="border-t border-line bg-[#fafbfc] font-semibold">
                    <td className="px-5 py-3">Year total</td>
                    {!only && y.perUtility.map((u) => <Td key={u.utility} strong>{u.bills ? rs(u.total) : "—"}</Td>)}
                    {only && <Td strong>{single && single.units > 0 ? Math.round(single.units).toLocaleString("en-US") : "—"}</Td>}
                    {only && <Td strong>{single?.costPerUnit ? single.costPerUnit.toFixed(2) : "—"}</Td>}
                    <Td strong>{rs(y.totals.total)}</Td>
                    <Td strong>{rs(y.totals.base)}</Td>
                    <Td strong>{dash(y.totals.tax)}</Td>
                    <Td strong>{dash(y.totals.extra)}</Td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="flex items-start gap-2 px-5 py-3 text-[12px] leading-relaxed text-mute">
              <Receipt size={14} className="mt-0.5 shrink-0" />
              Original = bill total minus tax and extra charges. Tax and extra charges come from the lines printed on each bill, so edit a bill if a line was misread.
            </p>
          </section>

          {only && (
            <section>
              <h2 className="mb-3 text-[18px] font-semibold">
                {UTILITY_LABEL[only]} bills, {year}
              </h2>
              <BillTable bills={yearBills} />
            </section>
          )}
        </div>
      )}
    </>
  );
}

function Chip({ href, on, dot, children }: { href: string; on: boolean; dot?: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={on ? "true" : undefined}
      className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-[13.5px] font-medium transition ${
        on ? "border-ink bg-ink text-white" : "border-line bg-white text-ink hover:border-[#c5cdd5]"
      }`}
    >
      {dot && <span className="h-2 w-2 rounded-full" style={{ background: dot }} />}
      {children}
    </Link>
  );
}

function Kpi({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="panel min-w-0 p-3.5 sm:p-4">
      <p className="eyebrow">{label}</p>
      <p className="num mt-1.5 text-[18px] font-semibold leading-tight [overflow-wrap:anywhere] sm:text-[22px] lg:text-[19px] xl:text-[25px]">{value}</p>
      <p className="mt-1 text-[12.5px] text-mute">{note}</p>
    </div>
  );
}

const Line = ({ k, v }: { k: string; v: string }) => (
  <div className="flex justify-between gap-3">
    <dt>{k}</dt>
    <dd className="num text-right font-medium text-ink">{v}</dd>
  </div>
);

const Stat = ({ k, v }: { k: string; v: string }) => (
  <div>
    <p className="eyebrow">{k}</p>
    <p className="num mt-1 text-[20px] font-semibold">{v}</p>
  </div>
);

const Th = ({ children, right }: { children: React.ReactNode; right?: boolean }) => (
  <th className={`eyebrow px-4 py-3 first:px-5 ${right ? "text-right" : ""}`}>{children}</th>
);

const Td = ({ children, strong }: { children: React.ReactNode; strong?: boolean }) => (
  <td className={`num whitespace-nowrap px-4 py-2.5 text-right ${strong ? "font-semibold" : ""}`}>{children}</td>
);
