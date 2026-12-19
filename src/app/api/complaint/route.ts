import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { groqChat } from "@/lib/ai/groq";

export const maxDuration = 30;

const Body = z.object({ billId: z.string().uuid(), lang: z.enum(["en", "ur"]).default("en") });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: bill } = await supabase
    .from("bills")
    .select("utility,provider,billing_month,due_date,units,unit_label,total_amount,line_items,anomalies,verification")
    .eq("id", parsed.data.billId)
    .single();
  if (!bill) return NextResponse.json({ error: "Bill not found" }, { status: 404 });

  try {
    const draft = await groqChat(
      [
        {
          role: "system",
          content: `Write a short, polite letter from a consumer in Pakistan to their utility provider (for example the SDO / Customer Service Office of MEPCO, LESCO, SSGC, K-Electric) in ${
            parsed.data.lang === "ur" ? "simple Urdu (Urdu script)" : "simple English"
          }.
Base it ONLY on the bill data given. Never invent facts, rates or rules.
- If the data has "anomalies", raise only those, each as a "possible issue" that you ask the office to review and explain. Do not accuse or claim certainty.
- If there are no anomalies, do NOT call anything a discrepancy. Politely request a line-by-line explanation of the bill (units billed, subsidy, taxes, FPA, any surcharge), and written confirmation that the amount is correct.
Money: Pakistani Rupees only. In English write "Rs. 1,482"; in Urdu write "1,482 روپے". Use one form only, never both. Show subsidies and credits as "minus Rs. 1,776", never "Rs. -1,776". Never use ₹, $, INR or PKR.
Format: clean plain text only. Never write asterisks, underscores, hashes, backticks or double hyphens, and no bold or markdown. First line "Subject: ..."; then the greeting; then 2 short paragraphs; list the points to check, each line starting with "• ", charge name then amount; end with a polite closing. No LaTeX, no headings, no tables. Keep it under 220 words.
Use placeholders [Your Name], [Consumer / Reference No.], [Address], [Phone], [Date] for personal details; put them as plain lines at the top.`,
        },
        { role: "user", content: JSON.stringify(bill) },
      ],
      { maxTokens: 700 }
    );
    return NextResponse.json({ draft });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not generate" }, { status: 500 });
  }
}
