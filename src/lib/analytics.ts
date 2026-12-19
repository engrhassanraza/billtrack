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
