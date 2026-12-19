import type { Bill, Utility } from "@/lib/types";

export const UTILITIES: Utility[] = ["electricity", "gas", "water", "internet"];

/** Lines that restate the total (gross, net, current bill...) must not be counted as extra charges. */
const SUBTOTAL = /total|net\b|gross|current bill|payable|grand|sub ?total|amount due|balance/i;

export interface Split {
  total: number;
  base: number;
  tax: number;
  extra: number;
}

export interface UtilityMonth extends Split {
  units: number;
  bills: number;
}

export interface MonthRow extends Split {
  month: string; // YYYY-MM
  bills: number;
  by: Record<Utility, UtilityMonth>;
}

export interface UtilityYear extends Split {
  utility: Utility;
  bills: number;
  units: number;
  unitLabel: string | null;
  avgMonthly: number;
  costPerUnit: number | null;
  peak: { month: string; total: number } | null;
}

const zero = (): Split => ({ total: 0, base: 0, tax: 0, extra: 0 });
const zeroU = (): UtilityMonth => ({ ...zero(), units: 0, bills: 0 });

export const countable = (b: Bill) => (b.status === "analyzed" || b.status === "needs_review") && b.total_amount != null;

export const monthKey = (b: Bill) => (b.billing_month ?? b.created_at).slice(0, 7);

/** Original charge + tax + extra charges. base is what is left, so the three always add up to the total. */
export function splitBill(b: Bill): Split {
  const total = Math.max(0, Number(b.total_amount ?? 0));
  let tax = 0;
  let extra = 0;
  for (const i of b.line_items ?? []) {
    if (!(i.amount > 0)) continue;
    if (i.kind === "tax") tax += i.amount;
    else if (i.kind === "surcharge" || i.kind === "fee") extra += i.amount;
    else if (i.kind === "other" && !SUBTOTAL.test(i.label)) extra += i.amount;
  }
  tax = Math.min(tax, total);
  extra = Math.min(extra, total - tax);
  return { total, base: total - tax - extra, tax, extra };
}

const add = (a: Split, s: Split) => {
  a.total += s.total;
  a.base += s.base;
  a.tax += s.tax;
  a.extra += s.extra;
};

export function availableYears(bills: Bill[]): number[] {
  const ys = new Set<number>([new Date().getFullYear()]);
  for (const b of bills) if (countable(b)) ys.add(Number(monthKey(b).slice(0, 4)));
  return [...ys].sort((a, b) => b - a);
}

export function buildYear(bills: Bill[], year: number, only: Utility | null = null) {
  const rows: MonthRow[] = Array.from({ length: 12 }, (_, i) => ({
    month: `${year}-${String(i + 1).padStart(2, "0")}`,
    ...zero(),
    bills: 0,
    by: { electricity: zeroU(), gas: zeroU(), water: zeroU(), internet: zeroU() },
  }));
  const labels: Partial<Record<Utility, string | null>> = {};

  for (const b of bills) {
    if (!countable(b) || (only && b.utility !== only)) continue;
    const key = monthKey(b);
    if (!key.startsWith(`${year}-`)) continue;
    const row = rows[Number(key.slice(5, 7)) - 1];
    if (!row) continue;
    const s = splitBill(b);
    add(row, s);
    row.bills++;
    const u = row.by[b.utility];
    add(u, s);
    u.bills++;
    u.units += Number(b.units ?? 0);
    if (b.unit_label) labels[b.utility] = b.unit_label;
  }

  const totals: Split & { bills: number } = { ...zero(), bills: 0 };
  for (const r of rows) {
    add(totals, r);
    totals.bills += r.bills;
  }

  const perUtility: UtilityYear[] = UTILITIES.filter((u) => !only || u === only).map((utility) => {
    const y: UtilityYear = { utility, ...zero(), bills: 0, units: 0, unitLabel: labels[utility] ?? null, avgMonthly: 0, costPerUnit: null, peak: null };
    let monthsWithBills = 0;
    for (const r of rows) {
      const m = r.by[utility];
      if (!m.bills) continue;
      add(y, m);
      y.bills += m.bills;
      y.units += m.units;
      monthsWithBills++;
      if (!y.peak || m.total > y.peak.total) y.peak = { month: r.month, total: m.total };
    }
    y.avgMonthly = monthsWithBills ? y.total / monthsWithBills : 0;
    y.costPerUnit = y.units > 0 ? y.total / y.units : null;
    return y;
  });

  const activeMonths = rows.filter((r) => r.bills > 0).length;
  return { rows, totals, perUtility, activeMonths, avgMonthly: activeMonths ? totals.total / activeMonths : 0 };
}

const r0 = (n: number) => Math.round(n);

/** Compact facts for the assistant: every month and year, by utility. All amounts in Rs. */
export function analyticsFacts(bills: Bill[]) {
  const years = availableYears(bills).filter((y) => bills.some((b) => countable(b) && monthKey(b).startsWith(`${y}-`)));
  return years.map((year) => {
    const y = buildYear(bills, year);
    return {
      year,
      total_paid: r0(y.totals.total),
      original_charges: r0(y.totals.base),
      tax: r0(y.totals.tax),
      extra_charges: r0(y.totals.extra),
      average_per_month: r0(y.avgMonthly),
      by_utility: Object.fromEntries(
        y.perUtility
          .filter((u) => u.bills)
          .map((u) => [
            u.utility,
            { total: r0(u.total), bills: u.bills, tax: r0(u.tax), extra: r0(u.extra), usage: r0(u.units), unit: u.unitLabel, avg_per_month: r0(u.avgMonthly) },
          ])
      ),
      months: y.rows
        .filter((r) => r.bills)
        .map((r) => ({
          month: r.month,
          total: r0(r.total),
          original: r0(r.base),
          tax: r0(r.tax),
          extra: r0(r.extra),
          by_utility: Object.fromEntries(UTILITIES.filter((u) => r.by[u].bills).map((u) => [u, { total: r0(r.by[u].total), tax: r0(r.by[u].tax), extra: r0(r.by[u].extra), usage: r0(r.by[u].units) }])),
        })),
    };
  });
}

/* ───────────── Next-bill estimate ───────────── */

export interface Forecast {
  utility: Utility;
  month: string; // YYYY-MM, the month being estimated
  estimate: number;
  low: number;
  high: number;
  basedOn: number; // number of past months used
  lastTotal: number;
  changePct: number | null; // estimate vs the last bill
  confidence: "low" | "medium" | "high";
}

const addMonths = (key: string, n: number) => {
  const d = new Date(Date.UTC(Number(key.slice(0, 4)), Number(key.slice(5, 7)) - 1 + n, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
};
const monthIndex = (key: string) => Number(key.slice(0, 4)) * 12 + Number(key.slice(5, 7));

/**
 * Estimates the next bill for each utility from its past months.
 * Recent months weigh more, a straight-line trend nudges the result, and the same month last year (if known)
 * is blended in for seasonal use such as summer electricity. The range is one standard deviation.
 */
export function forecastNext(bills: Bill[], only: Utility | null = null) {
  const series = new Map<Utility, Map<string, number>>();
  for (const b of bills) {
    if (!countable(b) || (only && b.utility !== only)) continue;
    const m = series.get(b.utility) ?? new Map<string, number>();
    const k = monthKey(b);
    m.set(k, (m.get(k) ?? 0) + Number(b.total_amount));
    series.set(b.utility, m);
  }

  const latest = [...series.values()].flatMap((m) => [...m.keys()]).sort().at(-1) ?? null;
  const items: Forecast[] = [];

  for (const utility of UTILITIES) {
    const m = series.get(utility);
    if (!m || !latest) continue;
    const keys = [...m.keys()].sort();
    const last = keys[keys.length - 1];
    if (monthIndex(latest) - monthIndex(last) > 2) continue; // stopped billing, nothing to estimate
    const month = addMonths(last, 1);
    const recent = keys.slice(-6);
    const vals = recent.map((k) => m.get(k) ?? 0);
    const n = vals.length;

    const wsum = (n * (n + 1)) / 2;
    const weighted = vals.reduce((t, v, i) => t + v * (i + 1), 0) / wsum;
    let est = weighted;
    if (n >= 3) {
      const mx = (n - 1) / 2;
      const my = vals.reduce((t, v) => t + v, 0) / n;
      let num = 0;
      let den = 0;
      vals.forEach((v, i) => {
        num += (i - mx) * (v - my);
        den += (i - mx) ** 2;
      });
      const trend = my + (den ? num / den : 0) * (n - mx);
      est = 0.6 * weighted + 0.4 * trend;
    }
    const ly = m.get(addMonths(month, -12));
    if (ly != null) est = 0.7 * est + 0.3 * ly;
    est = Math.min(Math.max(est, Math.min(...vals) * 0.5), Math.max(...vals) * 1.5);

    const mean = vals.reduce((t, v) => t + v, 0) / n;
    const sd = n > 1 ? Math.sqrt(vals.reduce((t, v) => t + (v - mean) ** 2, 0) / (n - 1)) : est * 0.15;
    const band = Math.max(sd, est * 0.06);
    const lastTotal = m.get(last) ?? 0;

    items.push({
      utility,
      month,
      estimate: est,
      low: Math.max(0, est - band),
      high: est + band,
      basedOn: n,
      lastTotal,
      changePct: lastTotal > 0 ? ((est - lastTotal) / lastTotal) * 100 : null,
      confidence: n >= 5 ? "high" : n >= 3 ? "medium" : "low",
    });
  }

  const total = items.length
    ? { estimate: items.reduce((t, i) => t + i.estimate, 0), low: items.reduce((t, i) => t + i.low, 0), high: items.reduce((t, i) => t + i.high, 0) }
    : null;
  return { items, total, month: items[0]?.month ?? null };
}

/** Next-bill estimate in the same compact form the assistant already reads. */
export function forecastFacts(bills: Bill[]) {
  const f = forecastNext(bills);
  if (!f.total) return null;
  return {
    month: f.month,
    total_estimate: r0(f.total.estimate),
    range: [r0(f.total.low), r0(f.total.high)],
    by_utility: Object.fromEntries(f.items.map((i) => [i.utility, { estimate: r0(i.estimate), range: [r0(i.low), r0(i.high)], based_on_months: i.basedOn, last_bill: r0(i.lastTotal) }])),
    note: "Estimate from past months, not a promise. Actual bill depends on usage, taxes and tariff changes.",
  };
}
