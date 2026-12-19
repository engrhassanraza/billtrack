"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus, Trash2, X } from "lucide-react";
import type { Bill, LineItem } from "@/lib/types";

interface Row {
  label: string;
  amount: string;
  kind: LineItem["kind"];
}

const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(/,/g, "")));

/** Fix anything the AI misread. Saving re-runs the checks on the server. */
export function EditBill({ bill, onClose }: { bill: Bill; onClose: () => void }) {
  const router = useRouter();
  const [provider, setProvider] = useState(bill.provider ?? "");
  const [month, setMonth] = useState(bill.billing_month?.slice(0, 7) ?? "");
  const [due, setDue] = useState(bill.due_date ?? "");
  const [units, setUnits] = useState(bill.units != null ? String(bill.units) : "");
  const [total, setTotal] = useState(bill.total_amount != null ? String(bill.total_amount) : "");
  const [rows, setRows] = useState<Row[]>(bill.line_items.map((i) => ({ label: i.label, amount: String(i.amount), kind: i.kind })));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setRow = (i: number, patch: Partial<Row>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  async function save() {
    setError(null);
    const u = num(units);
    const t = num(total);
    const items = rows.filter((r) => r.label.trim() || r.amount.trim());
    const parsedItems = items.map((r) => ({ label: r.label.trim(), amount: Number(r.amount.replace(/,/g, "")), kind: r.kind }));
    if ((u != null && Number.isNaN(u)) || (t != null && Number.isNaN(t)) || parsedItems.some((i) => !i.label || Number.isNaN(i.amount))) {
      setError("Check the numbers: every charge needs a name and an amount.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/bills/${bill.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          provider: provider.trim() || null,
          billing_month: month || null,
          due_date: due || null,
          units: u,
          total_amount: t,
          line_items: parsedItems,
        }),
      });
      if (res.status === 401) {
        window.location.href = `/login?next=${encodeURIComponent(`/bills/${bill.id}`)}`;
        return;
      }
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "Could not save your changes");
      onClose();
      router.replace(`/bills/${bill.id}`);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not save your changes");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Edit bill">
      <div className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-[19px] font-semibold">Edit bill details</h2>
          <button aria-label="Close" onClick={onClose} className="-mr-2 flex h-11 w-11 items-center justify-center text-mute">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4 overflow-y-auto px-5 py-4">
          <p className="rounded-xl bg-paper px-3 py-2 text-[12.5px] text-mute">
            Fix anything that was read wrongly. When you save, the checks run again on your numbers.
          </p>

          <label className="block text-[13px] font-semibold">
            Provider
            <input className="field !px-3 mt-1 w-full font-normal" value={provider} onChange={(e) => setProvider(e.target.value)} placeholder="e.g. MEPCO" maxLength={120} />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block text-[13px] font-semibold">
              Billing month
              <input type="month" className="field !px-3 mt-1 w-full font-normal" value={month} onChange={(e) => setMonth(e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Due date
              <input type="date" className="field !px-3 mt-1 w-full font-normal" value={due} onChange={(e) => setDue(e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Usage ({bill.unit_label || "units"})
              <input inputMode="decimal" className="field !px-3 num mt-1 w-full font-normal" value={units} onChange={(e) => setUnits(e.target.value)} />
            </label>
            <label className="block text-[13px] font-semibold">
              Total amount (Rs.)
              <input inputMode="decimal" className="field !px-3 num mt-1 w-full font-normal" value={total} onChange={(e) => setTotal(e.target.value)} />
            </label>
          </div>

          <div>
            <p className="mb-1.5 text-[13px] font-semibold">Charges (Rs.)</p>
            <p className="mb-2 text-[12px] text-mute">Enter subsidies and discounts as negative numbers, like -1776.</p>
            <ul className="space-y-2">
              {rows.map((r, i) => (
                <li key={i} className="flex items-center gap-2">
                  <input aria-label="Charge name" className="field !px-3 min-w-0 flex-1" value={r.label} onChange={(e) => setRow(i, { label: e.target.value })} placeholder="Charge name" maxLength={80} />
                  <input aria-label="Amount" inputMode="decimal" className="field !px-3 num !w-28" value={r.amount} onChange={(e) => setRow(i, { amount: e.target.value })} placeholder="0" />
                  <button aria-label="Remove charge" onClick={() => setRows((x) => x.filter((_, j) => j !== i))} className="flex h-11 w-9 shrink-0 items-center justify-center text-mute hover:text-err">
                    <Trash2 size={16} />
                  </button>
                </li>
              ))}
            </ul>
            <button onClick={() => setRows((x) => [...x, { label: "", amount: "", kind: "other" }])} className="mt-2 flex min-h-10 items-center gap-1.5 text-[13.5px] font-semibold text-brand">
              <Plus size={16} /> Add a charge
            </button>
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-err-soft px-3 py-2 text-[13px] text-err">
              {error}
            </p>
          )}
        </div>

        <div className="flex gap-2 border-t border-line px-5 py-3">
          <button className="btn btn-ghost flex-1" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button className="btn btn-primary flex-1" onClick={save} disabled={busy}>
            {busy ? <Loader2 size={16} className="animate-spin" /> : null} Save changes
          </button>
        </div>
      </div>
    </div>
  );
}
