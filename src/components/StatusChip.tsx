import type { BillStatus } from "@/lib/types";

const MAP: Record<BillStatus, { label: string; cls: string; dot: string }> = {
  analyzed: { label: "Analyzed", cls: "bg-brand-soft text-brand-dark", dot: "bg-brand" },
  needs_review: { label: "Needs review", cls: "bg-signal-soft text-signal-ink", dot: "bg-signal" },
  processing: { label: "Processing", cls: "bg-[#e6ecf2] text-mute", dot: "bg-mute animate-pulse" },
  uploaded: { label: "Uploaded", cls: "bg-[#e6ecf2] text-mute", dot: "bg-mute" },
  failed: { label: "Failed", cls: "bg-err-soft text-err", dot: "bg-err" },
};

export function StatusChip({ status }: { status: BillStatus }) {
  const { label, cls, dot } = MAP[status];
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[12px] font-semibold ${cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label}
    </span>
  );
}
