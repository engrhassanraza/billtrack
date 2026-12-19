import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, CheckCircle2, Plus, TriangleAlert, UploadCloud } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { TrendChart, type TrendPoint } from "@/components/TrendChart";
import { UtilityIcon } from "@/components/UtilityIcon";
import { BillTable } from "@/components/BillTable";
import { PageHeader } from "@/components/PageHeader";
import { monthLabel, pctChange, rs } from "@/lib/format";
import { UTILITY_LABEL, type Bill, type Utility } from "@/lib/types";

const UTILITIES: Utility[] = ["electricity", "gas", "water", "internet"];

const period = (b: Bill) => b.billing_month ?? b.created_at.slice(0, 10);
const byPeriodDesc = (a: Bill, b: Bill) => period(b).localeCompare(period(a));

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { data } = await supabase.from("bills").select("*").order("created_at", { ascending: false }).limit(200);
  const bills = (data ?? []) as Bill[];

  const done = bills.filter((b) => (b.status === "analyzed" || b.status === "needs_review") && b.total_amount != null);
  const flagged = bills.filter((b) => b.status === "needs_review").sort(byPeriodDesc).slice(0, 3);

  const cards = UTILITIES.map((u) => {
    const list = done.filter((b) => b.utility === u).sort(byPeriodDesc);
    return { utility: u, latest: list[0] ?? null, delta: pctChange(list[0]?.total_amount ?? null, list[1]?.total_amount ?? null) };
  });

  const totals = new Map<string, number>();
  for (const b of done) {
    if (!b.billing_month) continue;
    totals.set(b.billing_month, (totals.get(b.billing_month) ?? 0) + (b.total_amount ?? 0));
  }
  const trend: TrendPoint[] = [...totals.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([m, total]) => ({ month: monthLabel(m, { month: "short" }), total }));

  const recent = [...bills].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 6);
  const first: string = (user?.user_metadata?.full_name || user?.email?.split("@")[0] || "there").split(/[\s._-]/)[0];
  const h = (new Date().getUTCHours() + 5) % 24; // Pakistan time
  const greet = h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  const trackedTotal = done.reduce((s, b) => s + (b.total_amount ?? 0), 0);

  const uploadBtn = (
    <Link href="/upload" className="btn btn-primary hidden lg:inline-flex">
      <Plus size={18} strokeWidth={2.4} /> Upload a bill
    </Link>
  );

  if (bills.length === 0) {
    return (
      <>
        <PageHeader eyebrow={today} title={`${greet}, ${first}`} subtitle="Your overview will fill in as soon as you add a bill." action={uploadBtn} />
        <div className="panel mx-auto flex max-w-xl flex-col items-center gap-4 border-dashed px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <UploadCloud size={28} />
          </span>
          <h2 className="text-[22px] font-semibold">Add your first bill</h2>
          <p className="max-w-sm text-[14.5px] text-mute">
            Upload a photo or PDF of an electricity, gas, water or internet bill. We&apos;ll list every charge and check that the numbers add up.
          </p>
          <Link href="/upload" className="btn btn-primary">
            Upload a bill
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={today}
        title={`${greet}, ${first}`}
        subtitle={`${done.length} analyzed ${done.length === 1 ? "bill" : "bills"} · ${rs(trackedTotal)} tracked so far`}
        action={uploadBtn}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {cards.map(({ utility, latest, delta }, i) => (
          <Link
            key={utility}
            href={latest ? `/bills/${latest.id}` : "/upload"}
            style={{ animationDelay: `${i * 50}ms` }}
            className="panel rise group flex min-h-[124px] flex-col justify-between p-4 transition hover:-translate-y-0.5 hover:border-[#c5cdd5]"
          >
            <div className="flex items-start justify-between">
              <UtilityIcon utility={utility} size={36} />
              {delta != null ? (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${
                    delta <= 0 ? "bg-brand-soft text-brand-dark" : "bg-signal-soft text-signal-ink"
                  }`}
                >
                  {delta <= 0 ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                  {Math.abs(Math.round(delta))}%
                </span>
              ) : null}
            </div>
            <div>
              <p className="eyebrow">{UTILITY_LABEL[utility]}</p>
              <p className="num text-[19px] font-semibold leading-tight [overflow-wrap:anywhere] sm:text-[22px] lg:text-[21px] xl:text-[24px]">{latest ? rs(latest.total_amount) : "—"}</p>
              <p className="text-[12px] text-mute">{latest ? (latest.billing_month ? monthLabel(latest.billing_month) : "Latest bill") : "No bill yet · add one"}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:mt-5 lg:grid-cols-3">
        <section className="panel p-5 lg:col-span-2">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="text-[18px] font-semibold">Monthly spend</h2>
            <span className="eyebrow">All utilities</span>
          </div>
          {trend.length >= 2 ? (
            <TrendChart data={trend} />
          ) : (
            <p className="flex h-56 items-center justify-center text-center text-[14px] text-mute lg:h-64">
              Add bills from two different months to see how your spending changes.
            </p>
          )}
        </section>

        <section className="panel flex flex-col p-5">
          <h2 className="mb-3 text-[18px] font-semibold">Needs attention</h2>
          {flagged.length > 0 ? (
            <ul className="flex flex-1 flex-col gap-3">
              {flagged.map((b) => (
                <li key={b.id}>
                  <Link href={`/bills/${b.id}`} className="flex gap-3 rounded-xl border border-[#f0d9a8] bg-signal-soft p-3 transition hover:border-signal">
                    <TriangleAlert size={18} className="mt-0.5 shrink-0 text-signal-ink" />
                    <span className="min-w-0">
                      <span className="block text-[13.5px] font-semibold">
                        {UTILITY_LABEL[b.utility]} · {monthLabel(b.billing_month)}
                      </span>
                      <span className="line-clamp-2 text-[12.5px] text-signal-ink">{b.anomalies[0]?.message}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl bg-brand-soft/50 p-5 text-center">
              <CheckCircle2 className="text-brand" size={26} />
              <p className="text-[14px] font-semibold">Nothing flagged</p>
              <p className="text-[12.5px] text-mute">We&apos;ll flag big jumps in usage and totals that don&apos;t add up.</p>
            </div>
          )}
        </section>
      </div>

      <section className="mt-8">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[18px] font-semibold">Recent bills</h2>
          <Link href="/bills" className="flex min-h-11 items-center text-[14px] font-semibold text-brand">
            See all bills
          </Link>
        </div>
        <BillTable bills={recent} />
      </section>
    </>
  );
}
