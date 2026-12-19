import type { Anomaly, LineItem, Verification } from "@/lib/types";

interface Current {
  units: number | null;
  total_amount: number | null;
  line_items: LineItem[];
  billing_month: string | null;
  due_date: string | null;
}
interface Previous {
  units: number | null;
  total_amount: number | null;
}

/**
 * Deterministic checks only. Nothing here is decided by an LLM.
 * Anything flagged is a *possible* issue that needs confirmation from the provider.
 */
export function verifyBill(cur: Current, prev: Previous | null): { verification: Verification; anomalies: Anomaly[] } {
  const notes: string[] = [];
  const anomalies: Anomaly[] = [];

  const sum = cur.line_items.length ? round2(cur.line_items.reduce((s, i) => s + (i.amount ?? 0), 0)) : null;
  const total = cur.total_amount;
  let difference: number | null = null;
  let totalMatches: boolean | null = null;

  if (sum != null && total != null) {
    difference = round2(total - sum);
    const tolerance = Math.max(5, Math.abs(total) * 0.01);
    totalMatches = Math.abs(difference) <= tolerance;
    // Bills print subtotals (gross, subsidy, net) next to the parts. If some combination of
    // the printed lines adds up to the total, the bill is consistent.
    if (!totalMatches) {
      const hit = findSubset(cur.line_items.map((i) => i.amount ?? 0), total, tolerance);
      if (hit != null) {
        totalMatches = true;
        difference = round2(total - hit);
        notes.push("Some printed lines are subtotals; the total was matched using a combination of the listed charges.");
      }
    }
    if (!totalMatches) {
      anomalies.push({
        code: "total_mismatch",
        severity: "warning",
        message: `Listed charges add up to Rs. ${fmt(sum)} but the bill total is Rs. ${fmt(total)} (difference Rs. ${fmt(
          Math.abs(difference)
        )}). Some charges may not have been read correctly, or the total may include items not listed.`,
      });
    }
  } else {
    notes.push("Charges could not be fully read, so the total could not be recalculated.");
  }

  if (cur.total_amount == null) notes.push("Total amount was not found on the bill.");
  if (cur.units == null) notes.push("Consumption (units) was not found on the bill.");
  if (!cur.billing_month) notes.push("Billing month was not found on the bill.");

  if (prev) {
    if (cur.units != null && prev.units && prev.units > 0) {
      const ch = ((cur.units - prev.units) / prev.units) * 100;
      if (Math.abs(ch) >= 25) {
        anomalies.push({
          code: "usage_change",
          severity: "warning",
          message: `Consumption is ${Math.abs(Math.round(ch))}% ${ch > 0 ? "higher" : "lower"} than your previous bill.`,
        });
      }
    }
    if (cur.total_amount != null && prev.total_amount && prev.total_amount > 0) {
      const ch = ((cur.total_amount - prev.total_amount) / prev.total_amount) * 100;
      if (ch >= 20) {
        anomalies.push({
          code: "amount_increase",
          severity: "warning",
          message: `Your bill is ${Math.round(ch)}% higher than last month.`,
        });
      }
    }
  }

  notes.push("Tariff rates were not checked against the provider's official tariff. Treat this as unverified.");

  return {
    verification: {
      line_items_sum: sum,
      total_amount: total,
      difference,
      total_matches: totalMatches,
      tariff_status: "unverified",
      notes,
    },
    anomalies,
  };
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const fmt = (n: number) => Math.round(n).toLocaleString("en-US");

/** Sum of the best subset of amounts that lands within tolerance of target (<= 14 items). */
function findSubset(amounts: number[], target: number, tolerance: number): number | null {
  const a = amounts.filter((x) => x !== 0).slice(0, 14);
  const n = a.length;
  for (let mask = 1; mask < 1 << n; mask++) {
    let t = 0;
    for (let i = 0; i < n; i++) if (mask & (1 << i)) t += a[i];
    if (Math.abs(t - target) <= tolerance) return round2(t);
  }
  return null;
}
