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
          content: `Write a polite, concise complaint letter to a utility provider in ${
            parsed.data.lang === "ur" ? "Urdu" : "English"
          }. Base it ONLY on the bill data given. Describe each flagged item as a "possible discrepancy" and request the provider to review and clarify it; do not accuse or claim certainty. Use placeholders like [Your Name], [Consumer Number], [Address], [Date] for personal details. Plain text only.`,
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
