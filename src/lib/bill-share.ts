import { dateLabel, monthLabel, rs } from "@/lib/format";
import { UTILITY_LABEL, type Bill } from "@/lib/types";

const money = (n: number) => (n < 0 ? `minus ${rs(Math.abs(n))}` : rs(n));

/** Plain-text summary for WhatsApp / SMS / email. Uses WhatsApp-style *bold*. */
export function billSummary(b: Bill): string {
  const out: string[] = [`*${UTILITY_LABEL[b.utility]} bill${b.billing_month ? " - " + monthLabel(b.billing_month) : ""}*`];
  if (b.provider) out.push(b.provider);
  if (b.total_amount != null) out.push(`Total: *${rs(b.total_amount)}*`);
  if (b.units != null) out.push(`Usage: ${b.units} ${b.unit_label ?? "units"}`);
  if (b.due_date) out.push(`Due date: ${dateLabel(b.due_date)}`);
  if (b.line_items.length) {
    out.push("", "Charges:");
    for (const i of b.line_items) out.push(`- ${i.label}: ${money(i.amount)}`);
  }
  if (b.anomalies.length) {
    out.push("", "Possible issues:");
    for (const a of b.anomalies) out.push(`- ${a.message}`);
  }
  out.push("", "Checked with BillTrack");
  return out.join("\n");
}

const csvCell = (v: string | number | null | undefined) => {
  const s = v == null ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** One row per bill, opens cleanly in Excel / Google Sheets. */
export function billsToCsv(bills: Bill[]): string {
  const head = ["Utility", "Provider", "Billing month", "Due date", "Units", "Unit", "Total (Rs.)", "Status", "Possible issues", "Uploaded"];
  const rows = bills.map((b) => [
    UTILITY_LABEL[b.utility],
    b.provider,
    b.billing_month?.slice(0, 7),
    b.due_date,
    b.units,
    b.unit_label,
    b.total_amount,
    b.status === "needs_review" ? "Needs review" : b.status === "analyzed" ? "Checked" : b.status,
    b.anomalies.map((a) => a.message).join(" | "),
    b.created_at.slice(0, 10),
  ]);
  return "﻿" + [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}

export function downloadText(filename: string, text: string, mime = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
