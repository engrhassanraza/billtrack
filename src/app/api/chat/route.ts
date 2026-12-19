import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { groqChat } from "@/lib/ai/groq";

export const maxDuration = 30;

const Body = z.object({
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(2000) })).min(1).max(20),
  lang: z.enum(["en", "ur"]).default("en"),
  billId: z.string().uuid().optional(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  const { messages, lang, billId } = parsed.data;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const cols = "id,utility,provider,billing_month,due_date,units,unit_label,total_amount,line_items,anomalies,verification,status";
  const { data: recent } = await supabase
    .from("bills")
    .select(cols)
    .in("status", ["analyzed", "needs_review"])
    .order("billing_month", { ascending: false })
    .limit(8);
  let focus: unknown = null;
  if (billId) {
    const { data } = await supabase.from("bills").select(cols).eq("id", billId).single();
    focus = data;
  }

  const system = `You are BillTrack's assistant. You help a user in Pakistan understand their utility bills (electricity, gas, water, internet) from Pakistani providers such as MEPCO, LESCO, K-Electric, SSGC, SNGPL, WASA, PTCL.
Reply in ${lang === "ur" ? "simple Urdu (Urdu script)" : "simple English"}. Keep answers short and clear.
Money: always Pakistani Rupees. Write amounts as "Rs. 1,482" (in Urdu: "1,482 روپے"). Never use ₹, $, INR or the word PKR.
Format: plain, friendly text. Use "- " bullets for lists and **bold** only for key figures. Never use LaTeX or math markup (no \\[ \\], no \\text, no \\times); write calculations in words or plainly, e.g. "15.86% of Rs. 1,247 is about Rs. 235". No headings, no tables, and do not repeat raw field names like "Label:" or "Amount:".
Explain Pakistani bill terms in plain words when they appear: FPA (fuel price adjustment), GST, electricity duty (ED), PTV fee, FC / NJ / LP surcharge (late payment), subsidy, arrears, slab / protected-unprotected units, load shedding adjustment, meter rent, service charges. Lead with the answer, then at most 3 bullets. Put the name of a charge in plain text and bold only its amount, never a whole line.
Example of the style:
Your bill total is **Rs. 1,482** for **72 units**.
- Electricity charges: Rs. 2,916, minus subsidy Rs. 1,776, so net **Rs. 1,247**
- Taxes (15.86% of the net charge): **Rs. 235**
- Due date: 3 Aug 2026
Use ONLY the bill data below. If something is not in the data, say you don't have it. Do not invent tariff rates or tax rules.
You are not a financial or legal advisor. When something looks unusual, call it a "possible issue" and suggest confirming with the utility provider. Never state that a bill is definitely wrong.
If the user wants a complaint, tell them to use the "Generate Complaint" button on the bill results page.

CURRENT BILL (if any): ${JSON.stringify(focus)}
RECENT BILLS: ${JSON.stringify(recent ?? [])}`;

  try {
    const reply = await groqChat([{ role: "system", content: system }, ...messages.slice(-10)], { maxTokens: 600 });
    return NextResponse.json({ reply });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Chat failed" }, { status: 500 });
  }
}
