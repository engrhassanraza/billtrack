import { UtilityIcon } from "@/components/UtilityIcon";
import { dateLabel, monthLabel } from "@/lib/format";
import { UTILITY_LABEL, type Bill } from "@/lib/types";

const SEG = ["#0f1e2e", "#0b7a75", "#5fb3ab", "#f2a93b", "#9db0c0", "#c9d4dd", "#2f4b66", "#8fd0c8"];
const n = (v: number) => Math.round(v).toLocaleString("en-US");

/** The signature element: the bill rendered as a paper slip with a dotted ledger. */
export function Receipt({ bill, onInk = false, className = "" }: { bill: Bill; onInk?: boolean; className?: string }) {
  const items = bill.line_items;
  const sum = items.reduce((s, i) => s + i.amount, 0);
  const flagged = bill.anomalies.length > 0;
  const matches = bill.verification?.total_matches === true;

  return (
    <article className={`slip ${onInk ? "slip-on-ink" : ""} px-6 pb-12 pt-6 ${className}`} aria-label="Itemised bill">
      <header className="flex items-start gap-3">
        <UtilityIcon utility={bill.utility} size={42} />
        <div className="min-w-0">
          <p className="eyebrow">{UTILITY_LABEL[bill.utility]} bill</p>
          <p className="truncate text-[16px] font-semibold">{bill.provider ?? "Provider not found"}</p>
          <p className="num text-[12.5px] text-mute">{bill.billing_month ? monthLabel(bill.billing_month).toUpperCase() : "PERIOD NOT FOUND"}</p>
        </div>
      </header>

      <div className="my-5 border-t-2 border-dashed border-line" />

      {items.length > 0 ? (
        <div className="space-y-2.5">
          {items.map((it, i) => (
            <div key={i} className="ledger-row">
              <span className="min-w-0 max-w-[62%] truncate" title={it.label}>
                {it.label}
              </span>
              <i className="leader" />
              <b>{n(it.amount)}</b>
            </div>
          ))}
        </div>
      ) : (
        <p className="font-mono text-[13px] text-mute">No itemised charges could be read from this bill.</p>
      )}

      {items.length > 0 && sum > 0 && (
        <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-paper" role="img" aria-label="Share of each charge in the bill">
          {items
            .filter((i) => i.amount > 0)
            .map((it, i) => (
              <span key={i} title={`${it.label}: ${n(it.amount)}`} style={{ width: `${(it.amount / sum) * 100}%`, background: SEG[i % SEG.length] }} />
            ))}
        </div>
      )}

      <div className="my-5 border-t-2 border-dashed border-line" />

      {bill.units != null && (
        <div className="ledger-row mb-2 text-mute">
          <span>Consumption</span>
          <i className="leader" />
          <b>
            {bill.units} {bill.unit_label ?? ""}
          </b>
        </div>
      )}
      <div className="ledger-row mb-4 text-mute">
        <span>Due date</span>
        <i className="leader" />
        <b>{dateLabel(bill.due_date)}</b>
      </div>

      <div className="relative flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Total payable</p>
          <p className="num text-[28px] sm:text-[34px] font-semibold leading-none">
            <span className="mr-1 text-[15px] font-medium text-mute">Rs.</span>
            {bill.total_amount != null ? n(bill.total_amount) : "—"}
          </p>
        </div>
        {flagged ? (
          <span className="stamp text-signal-ink">Possible issue</span>
        ) : matches ? (
          <span className="stamp text-brand-dark">Totals match</span>
        ) : null}
      </div>

      <p className="mt-5 truncate font-mono text-[11px] text-mute">Read by AI from {bill.file_name}</p>
    </article>
  );
}
