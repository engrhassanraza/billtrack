import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { verifyBill } from "@/lib/verify";
import type { Bill } from "@/lib/types";

const Body = z.object({
  provider: z.string().trim().max(120).nullable(),
  billing_month: z.string().regex(/^\d{4}-\d{2}$/).nullable(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  units: z.number().finite().min(0).max(10_000_000).nullable(),
  total_amount: z.number().finite().min(0).max(1_000_000_000).nullable(),
  line_items: z
    .array(
      z.object({
        label: z.string().trim().min(1).max(80),
        amount: z.number().finite().min(-1_000_000_000).max(1_000_000_000),
        kind: z.enum(["energy", "tax", "tariff", "surcharge", "fee", "other"]).default("other"),
      })
    )
    .max(40),
});

/** Edit the details of a bill the signed-in user owns, then re-run the deterministic checks. */
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "Invalid bill" }, { status: 400 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Some values are not valid. Check the numbers and dates." }, { status: 400 });
  const b = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: bill } = await supabase.from("bills").select("*").eq("id", id).single<Bill>();
  if (!bill) return NextResponse.json({ error: "Bill not found" }, { status: 404 });

  const billingMonth = b.billing_month ? `${b.billing_month}-01` : null;
  let prevQuery = supabase
    .from("bills")
    .select("units,total_amount")
    .eq("utility", bill.utility)
    .neq("id", bill.id)
    .in("status", ["analyzed", "needs_review"])
    .order("billing_month", { ascending: false })
    .limit(1);
  if (billingMonth) prevQuery = prevQuery.lt("billing_month", billingMonth);
  const { data: prevRows } = await prevQuery;

  const { verification, anomalies } = verifyBill(
    { units: b.units, total_amount: b.total_amount, line_items: b.line_items, billing_month: billingMonth, due_date: b.due_date },
    prevRows?.[0] ?? null
  );

  const { error } = await supabase
    .from("bills")
    .update({
      provider: b.provider || null,
      billing_month: billingMonth,
      due_date: b.due_date,
      units: b.units,
      total_amount: b.total_amount,
      line_items: b.line_items,
      verification,
      anomalies,
      status: anomalies.length ? "needs_review" : "analyzed",
      error: null,
    })
    .eq("id", bill.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, anomalies: anomalies.length });
}
