export function rs(n: number | null | undefined): string {
  if (n == null || Number.isNaN(n)) return "—";
  return "Rs. " + Math.round(n).toLocaleString("en-US");
}

export function monthLabel(d: string | null, opts: Intl.DateTimeFormatOptions = { month: "short", year: "numeric" }) {
  if (!d) return "—";
  const dt = new Date(d + "T00:00:00");
  return dt.toLocaleDateString("en-US", opts);
}

export function dateLabel(d: string | null) {
  if (!d) return "—";
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function pctChange(curr: number | null, prev: number | null): number | null {
  if (curr == null || prev == null || prev === 0) return null;
  return ((curr - prev) / prev) * 100;
}
