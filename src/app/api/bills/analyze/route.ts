import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { extractBill } from "@/lib/ai/gemini";
import { groqChat } from "@/lib/ai/groq";
import { verifyBill } from "@/lib/verify";
import type { Bill } from "@/lib/types";

export const maxDuration = 60;

const Body = z.object({ billId: z.string().uuid() });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: bill } = await supabase.from("bills").select("*").eq("id", parsed.data.billId).single<Bill>();
  if (!bill) return NextResponse.json({ error: "Bill not found" }, { status: 404 });

  await supabase.from("bills").update({ status: "processing", error: null }).eq("id", bill.id);

  try {
    const { data: file, error: dlErr } = await supabase.storage.from("bills").download(bill.file_path);
    if (dlErr || !file) {
      const reason = (dlErr as { message?: string } | null)?.message;
      throw new Error(
        `Could not read the uploaded file${reason ? ` (${reason})` : ""}. If this says "Object not found", the storage policies are missing: run supabase/migrations/0002_storage_policies.sql.`
      );
    }
    const mime = file.type || (bill.file_name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg");

    const ex = await extractBill(await file.arrayBuffer(), mime, bill.utility);

    const billingMonth = ex.billing_month && /^\d{4}-\d{2}$/.test(ex.billing_month) ? `${ex.billing_month}-01` : null;
    const dueDate = ex.due_date && /^\d{4}-\d{2}-\d{2}$/.test(ex.due_date) ? ex.due_date : null;
    const lineItems = ex.line_items.filter((i) => i.amount != null).map((i) => ({ ...i, amount: i.amount as number }));

    // Previous bill of same utility (for anomaly checks)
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
    const prev = prevRows?.[0] ?? null;

    const { verification, anomalies } = verifyBill(
      { units: ex.units, total_amount: ex.total_amount, line_items: lineItems, billing_month: billingMonth, due_date: dueDate },
      prev
    );

    let insights: string[] = [];
    try {
      const text = await groqChat(
        [
          {
            role: "system",
            content:
              "You write short, plain-language tips about a utility bill. Return exactly 3 lines, one tip each, no numbering or bullets, max 15 words each. Never claim the bill is wrong; only describe the data given.",
          },
          {
            role: "user",
            content: JSON.stringify({
              utility: bill.utility,
              units: ex.units,
              unit_label: ex.unit_label,
              total: ex.total_amount,
              line_items: lineItems,
              previous: prev,
              flags: anomalies.map((a) => a.message),
            }),
          },
        ],
        { maxTokens: 200 }
      );
      insights = text
        .split("\n")
        .map((l) => l.replace(/^[-*•\d.\s]+/, "").trim())
        .filter(Boolean)
        .slice(0, 3);
    } catch {
      insights = [];
    }

    const status = anomalies.length ? "needs_review" : "analyzed";
    const { error: upErr } = await supabase
      .from("bills")
      .update({
        status,
        error: null,
        provider: ex.provider,
        billing_month: billingMonth,
        due_date: dueDate,
        units: ex.units,
        unit_label: ex.unit_label,
        total_amount: ex.total_amount,
        currency: ex.currency ?? "PKR",
        line_items: lineItems,
        extracted: ex,
        verification,
        anomalies,
        insights,
      })
      .eq("id", bill.id);
    if (upErr) throw new Error(upErr.message);

    return NextResponse.json({ ok: true, status });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Analysis failed";
    await supabase.from("bills").update({ status: "failed", error: message }).eq("id", bill.id);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
