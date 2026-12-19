import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { UtilityIcon } from "@/components/UtilityIcon";
import { monthLabel, rs } from "@/lib/format";
import { UTILITY_LABEL } from "@/lib/types";
import type { forecastNext } from "@/lib/analytics";

const CONF = { low: "Low confidence", medium: "Medium confidence", high: "High confidence" } as const;

/** "Expected next bill" panel, built from past months. */
export function ForecastCard({ data }: { data: ReturnType<typeof forecastNext> }) {
  if (!data.total || !data.month) return null;
  const { items, total, month } = data;
  const least = items.reduce((m, i) => Math.min(m, i.basedOn), 99);
  return (
    <section className="panel overflow-hidden">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-0 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="bg-ink p-5 text-white lg:p-6">
          <p className="eyebrow !text-white/60">Expected next bill</p>
          <p className="mt-1 text-[14px] text-white/70">{monthLabel(`${month}-01`, { month: "long", year: "numeric" })}</p>
          <p className="mt-3 font-mono text-[32px] font-semibold leading-none tracking-tight">{rs(total.estimate)}</p>
          <p className="mt-2 text-[13px] text-white/70">
            Likely between {rs(total.low)} and {rs(total.high)}
          </p>
          <p className="mt-4 text-[12px] leading-relaxed text-white/55">
            An estimate from your past {least} month{least === 1 ? "" : "s"} of bills. The real bill depends on usage, taxes and tariff changes.
          </p>
        </div>
        <ul className="divide-y divide-line">
          {items.map((i) => {
            const c = i.changePct;
            const Icon = c == null || Math.abs(c) < 2 ? Minus : c > 0 ? TrendingUp : TrendingDown;
            return (
              <li key={i.utility} className="flex items-center gap-3 px-5 py-3.5">
                <UtilityIcon utility={i.utility} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold">{UTILITY_LABEL[i.utility]}</p>
                  <p className="text-[12px] text-mute">
                    {CONF[i.confidence]} · {i.basedOn} month{i.basedOn === 1 ? "" : "s"} of data
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-[15px] font-semibold">{rs(i.estimate)}</p>
                  <p className={`flex items-center justify-end gap-1 text-[12px] ${c != null && c > 2 ? "text-[#b4452c]" : "text-mute"}`}>
                    <Icon size={13} aria-hidden="true" />
                    {c == null ? "no last bill" : `${c > 0 ? "+" : ""}${Math.round(c)}% vs last`}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
