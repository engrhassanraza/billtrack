import Link from "next/link";
import { StatusChip } from "@/components/StatusChip";
import { RowActions } from "@/components/RowActions";
import { UtilityIcon } from "@/components/UtilityIcon";
import { dateLabel, monthLabel, rs } from "@/lib/format";
import { UTILITY_LABEL, type Bill } from "@/lib/types";

// Provider only gets its own column on wide screens; on tablets and small laptops it would be squeezed to nothing.
const COLS = "md:grid-cols-[minmax(140px,1.4fr)_88px_minmax(80px,0.9fr)_104px_auto] xl:grid-cols-[minmax(150px,1.4fr)_96px_minmax(0,1.2fr)_minmax(90px,0.9fr)_112px_auto]";

export function BillTable({ bills }: { bills: Bill[] }) {
  return (
    <div className="panel overflow-hidden">
      <div className={`hidden gap-4 border-b border-line bg-[#fafbfc] px-5 py-3 md:grid ${COLS}`}>
        {["Utility", "Period", "Provider", "Usage", "Amount"].map((h) => (
          <span key={h} className={`eyebrow ${h === "Provider" ? "hidden xl:block" : ""}`}>
            {h}
          </span>
        ))}
        <span className="eyebrow w-[130px]">Status</span>
      </div>
      <ul className="divide-y divide-line">
        {bills.map((b) => {
          const period = b.billing_month ? monthLabel(b.billing_month) : dateLabel(b.created_at.slice(0, 10));
          return (
            <li key={b.id} className="relative">
              <RowActions bill={b} />
              <Link
                href={`/bills/${b.id}`}
                className={`group grid min-h-[64px] grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 py-3 pl-4 pr-14 transition-colors hover:bg-[#f8fafb] md:gap-x-4 md:pl-5 md:pr-16 ${COLS}`}
              >
                <span className="flex min-w-0 items-center gap-3">
                  <UtilityIcon utility={b.utility} size={38} />
                  <span className="min-w-0 md:block">
                    <span className="block text-[14.5px] font-semibold">{UTILITY_LABEL[b.utility]}</span>
                    <span className="block text-[12.5px] text-mute md:hidden">{period}</span>
                  </span>
                </span>
                <span className="hidden whitespace-nowrap text-[14px] md:block">{period}</span>
                <span className="hidden truncate text-[14px] text-mute xl:block">{b.provider ?? "—"}</span>
                <span className="num hidden whitespace-nowrap text-[13.5px] md:block">{b.units != null ? `${b.units} ${b.unit_label ?? ""}` : "—"}</span>
                <span className="num hidden whitespace-nowrap text-[14px] font-medium md:block">{rs(b.total_amount)}</span>
                <span className="flex flex-col items-end gap-1 md:w-[130px] md:flex-row md:items-center md:justify-between">
                  <span className="num text-[14px] font-medium md:hidden">{rs(b.total_amount)}</span>
                  <StatusChip status={b.status} />
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
