import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { UtilityIcon } from "@/components/UtilityIcon";
import { monthLabel, rs } from "@/lib/format";
import { UTILITY_LABEL } from "@/lib/types";
import type { forecastNext } from "@/lib/analytics";

const CONF = { low: "Low confidence", medium: "Medium confidence", high: "High confidence" } as const;

/** Compact "Expected next bill" panel, built from past months. */
export function ForecastCard({ data }: { data: ReturnType<typeof forecastNext> }) {
  if (!data.total || !data.month) return null;
  const { items, total, month } = data;
  const most = items.reduce((m, i) => Math.max(m, i.basedOn), 0);
  return (
    <section className="panel overflow-hidden">
      <div className="grid grid-cols-[minmax(0,1fr)] md:grid-cols-[minmax(260px,320px)_minmax(0,1fr)]">
        <div className="bg-ink px-4 py-4 text-white sm:px-5">
          <div className="flex items-baseline justify-between gap-3">
            <p className="eyebrow !text-white/60">Expected next bill</p>
            <p className="text-[13px] font-medium text-white/80">{monthLabel(`${month}-01`, { month: "long", year: "numeric" })}</p>
          </div>
          <p className="mt-2 font-mono text-[26px] font-semibold leading-none tracking-tight sm:text-[28px]">{rs(total.estimate)}</p>
          <p className="mt-1.5 text-[12.5px] text-white/75">
            Likely {rs(total.low)} to {rs(total.high)}
          </p>
          <p className="mt-2 text-[11.5px] leading-snug text-white/50">
            Based on up to {most} month{most === 1 ? "" : "s"} of your bills. Actual bill depends on usage, taxes and tariffs.
          </p>
        </div>
        <ul className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-center gap-2 p-3 sm:p-4 xl:grid-cols-2">
          {items.map((i) => {
            const c = i.changePct;
            const Icon = c == null || Math.abs(c) < 2 ? Minus : c > 0 ? TrendingUp : TrendingDown;
            return (
              <li key={i.utility} className="flex min-w-0 items-center gap-2 sm:gap-3 rounded-xl border border-line bg-white px-3 py-2.5">
                <UtilityIcon utility={i.utility} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold">{UTILITY_LABEL[i.utility]}</p>
                  <p className="truncate text-[11.5px] text-mute">
                    {CONF[i.confidence]} · {i.basedOn} mo
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="font-mono text-[14px] font-semibold">{rs(i.estimate)}</p>
                  <p className={`flex items-center justify-end gap-1 text-[11.5px] ${c != null && c > 2 ? "text-[#b4452c]" : "text-mute"}`}>
                    <Icon size={12} aria-hidden="true" />
                    {c == null ? "new" : `${c > 0 ? "+" : ""}${Math.round(c)}%`}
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
