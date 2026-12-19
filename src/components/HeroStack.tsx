import { BillSvg } from "@/components/BillArt";
import { Check, TriangleAlert } from "lucide-react";

/** Hero motion graphic: three bills drift, a scanner reads the front one, and results pop out. */
export function HeroStack() {
  return (
    <div className="relative mx-auto aspect-[1/1.02] w-full max-w-[560px]" aria-hidden="true">
      <div className="blob absolute -left-6 top-10 h-56 w-56 rounded-full bg-brand/25 blur-3xl" />
      <div className="blob absolute -right-4 bottom-6 h-52 w-52 rounded-full bg-signal/30 blur-3xl [animation-delay:-4s]" />

      <div className="float-b absolute left-[1%] top-[14%] w-[44%] drop-shadow-[0_22px_28px_rgba(15,30,46,0.18)]">
        <BillSvg utility="gas" />
      </div>
      <div className="float-c absolute right-[0%] top-[8%] w-[44%] drop-shadow-[0_22px_28px_rgba(15,30,46,0.18)]">
        <BillSvg utility="water" />
      </div>

      <div className="float-a absolute left-[21%] top-[3%] w-[58%] drop-shadow-[0_30px_40px_rgba(15,30,46,0.28)]">
        <div className="relative overflow-hidden rounded-[14px]">
          <BillSvg utility="electricity" highlight />
          <div className="scan-beam pointer-events-none absolute inset-x-0 top-0 h-20" />
        </div>
      </div>

      <div className="chip-pop absolute left-[-1%] top-[50%] flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 shadow-lg [animation-delay:1.1s]">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Check size={14} strokeWidth={3} />
        </span>
        <span className="text-[12.5px] leading-tight">
          <b className="block font-semibold">Cost of electricity read</b>
          <span className="num text-mute">Rs. 9,360</span>
        </span>
      </div>

      <div className="chip-pop absolute right-[2%] top-[62%] flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 shadow-lg [animation-delay:1.7s]">
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-soft text-brand">
          <Check size={14} strokeWidth={3} />
        </span>
        <span className="text-[12.5px] font-semibold leading-tight">Totals match</span>
      </div>

      <div className="chip-pop absolute bottom-[3%] left-[14%] flex items-center gap-2 rounded-xl border border-[#f0d9a8] bg-signal-soft px-3 py-2 shadow-lg [animation-delay:2.4s]">
        <TriangleAlert size={16} className="text-signal-ink" />
        <span className="text-[12.5px] leading-tight text-signal-ink">
          <b className="block font-semibold">Possible issue</b>
          15% higher than last month
        </span>
      </div>
    </div>
  );
}
