import { notFound } from "next/navigation";
import { CheckCircle2, Lightbulb, TriangleAlert, TriangleAlert as Warn } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BackButton } from "@/components/AppShell";
import { StatusChip } from "@/components/StatusChip";
import { Receipt } from "@/components/Receipt";
import { UsageBars } from "@/components/BillCharts";
import { BillActions, RetryAnalysis } from "@/components/BillActions";
import { monthLabel } from "@/lib/format";
import { UTILITY_LABEL, type Bill } from "@/lib/types";

export const metadata = { title: "Bill details" };

export default async function BillPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ edit?: string }>;
}) {
  const { id } = await params;
  const { edit } = await searchParams;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data } = await supabase.from("bills").select("*").eq("id", id).single();
  if (!data) notFound();
  const bill = data as Bill;

  const ready = bill.status === "analyzed" || bill.status === "needs_review";

  let usage: { month: string; units: number; current: boolean }[] = [];
  if (ready && bill.units != null && bill.billing_month) {
    const { data: older } = await supabase
      .from("bills")
      .select("billing_month,units")
      .eq("utility", bill.utility)
      .neq("id", bill.id)
      .lt("billing_month", bill.billing_month)
      .not("units", "is", null)
      .order("billing_month", { ascending: false })
      .limit(2);
    usage = [
      ...((older ?? []) as { billing_month: string; units: number }[]).reverse().map((o) => ({
        month: monthLabel(o.billing_month, { month: "short" }),
        units: Number(o.units),
        current: false,
      })),
      { month: monthLabel(bill.billing_month, { month: "short" }), units: Number(bill.units), current: true },
    ];
  }

  const flagged = bill.anomalies.length > 0;

  return (
    <>
      <BackButton fallback="/bills" />
      <div className="mb-6 mt-1 flex flex-wrap items-center gap-3 lg:mb-8">
        <h1 className="text-[28px] font-semibold leading-tight lg:text-[36px]">
          {UTILITY_LABEL[bill.utility]}
          {bill.billing_month ? <span className="text-mute"> · {monthLabel(bill.billing_month)}</span> : null}
        </h1>
        <StatusChip status={bill.status} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)] lg:gap-10">
        <div className="min-w-0 lg:sticky lg:top-8">
          <Receipt bill={bill} className="print-in" />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          {bill.status === "failed" && (
            <section className="panel flex flex-col gap-3 border-[#efc3bd] p-5">
              <p className="flex items-center gap-2 text-[16px] font-semibold text-err">
                <Warn size={18} /> We couldn&apos;t analyze this bill
              </p>
              <p className="text-[14px] text-mute">{bill.error ?? "Something went wrong."}</p>
              <RetryAnalysis billId={bill.id} />
            </section>
          )}

          {(bill.status === "processing" || bill.status === "uploaded") && (
            <section className="panel flex flex-col gap-3 p-5">
              <p className="text-[14.5px] text-mute">
                {bill.status === "processing" ? "This bill is still being analyzed." : "This bill hasn't been analyzed yet."}
              </p>
              <RetryAnalysis billId={bill.id} />
            </section>
          )}

          {ready && (
            <>
              <BillActions bill={bill} autoEdit={edit === "1"} />

              {flagged ? (
                <section className="rounded-2xl border border-[#f0d9a8] bg-signal-soft p-5">
                  <h2 className="flex items-center gap-2 text-[18px] font-semibold text-signal-ink">
                    <TriangleAlert size={19} /> Possible billing issue
                  </h2>
                  <ul className="mt-3 space-y-2 text-[14.5px] leading-relaxed">
                    {bill.anomalies.map((a) => (
                      <li key={a.code} className="flex gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-signal" />
                        {a.message}
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-[12.5px] text-signal-ink/80">
                    These are automated suggestions, not confirmed errors. Check them against your paper bill and confirm with your utility provider.
                  </p>
                </section>
              ) : (
                <section className="flex items-start gap-3 rounded-2xl bg-brand-soft/60 p-5">
                  <CheckCircle2 className="mt-0.5 shrink-0 text-brand" size={20} />
                  <div>
                    <h2 className="text-[17px] font-semibold">Nothing unusual found</h2>
                    <p className="text-[14px] text-mute">
                      {bill.verification?.total_matches
                        ? "The listed charges add up to the bill total, and usage is in line with your earlier bills."
                        : "No jumps in usage or amount compared with your earlier bills."}
                    </p>
                  </div>
                </section>
              )}

              <section className="panel p-5">
                <h2 className="mb-1 text-[18px] font-semibold">Usage compared</h2>
                {usage.length > 1 ? (
                  <UsageBars data={usage} unit={bill.unit_label || "units"} />
                ) : (
                  <p className="py-6 text-[14px] text-mute">Upload an earlier {UTILITY_LABEL[bill.utility].toLowerCase()} bill to compare how much you used.</p>
                )}
              </section>

              {bill.insights.length > 0 && (
                <section className="panel p-5">
                  <h2 className="mb-3 flex items-center gap-2 text-[18px] font-semibold">
                    <Lightbulb size={18} className="text-signal" /> What stands out
                  </h2>
                  <ul className="space-y-2.5 text-[14.5px]">
                    {bill.insights.map((t, i) => (
                      <li key={i} className="flex gap-2.5">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {bill.verification && (
                <section className="px-1 text-[12.5px] leading-relaxed text-mute">
                  <p className="eyebrow mb-1.5">How this was checked</p>
                  {bill.verification.total_matches === true && <p>✓ Listed charges add up to the bill total.</p>}
                  {bill.verification.notes.map((n, i) => (
                    <p key={i}>• {n}</p>
                  ))}
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
