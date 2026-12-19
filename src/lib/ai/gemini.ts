import { z } from "zod";
import type { Utility } from "@/lib/types";

const num = z.preprocess((v) => {
  if (v == null || v === "") return null;
  if (typeof v === "number") return v;
  const n = Number(String(v).replace(/[^0-9.\-]/g, ""));
  return Number.isFinite(n) ? n : null;
}, z.number().nullable());

export const ExtractionSchema = z.object({
  provider: z.string().nullable().default(null),
  billing_month: z.string().nullable().default(null), // YYYY-MM
  due_date: z.string().nullable().default(null), // YYYY-MM-DD
  units: num.default(null),
  unit_label: z.string().nullable().default(null),
  total_amount: num.default(null),
  currency: z.string().nullable().default("PKR"),
  line_items: z
    .array(
      z.object({
        label: z.string(),
        amount: num,
        kind: z.enum(["energy", "tax", "tariff", "surcharge", "fee", "other"]).catch("other"),
      })
    )
    .default([]),
});
export type Extraction = z.infer<typeof ExtractionSchema>;

function prompt(utility: Utility) {
  return `You are reading a ${utility} utility bill (likely from Pakistan; text may be English and/or Urdu).
Extract ONLY values that are printed on the bill. If a value is not present or unreadable, use null. Never guess or calculate values.
Return a single JSON object with exactly these keys:
{
  "provider": string|null,                 // e.g. company name
  "billing_month": "YYYY-MM"|null,         // the month the bill is for
  "due_date": "YYYY-MM-DD"|null,
  "units": number|null,                    // consumption (kWh, MMBTU, m3, GB...)
  "unit_label": string|null,
  "total_amount": number|null,             // total payable BEFORE late-payment surcharge if both are shown
  "currency": "PKR"|string,
  "line_items": [ { "label": string, "amount": number, "kind": "energy"|"tax"|"tariff"|"surcharge"|"fee"|"other" } ]
}
line_items must list each separately printed charge (energy/gas charges, GST, electricity duty, FPA, fixed charges, surcharges, etc.). Subsidies, discounts and credits must be NEGATIVE amounts. Include every printed line, even subtotals such as gross or net charges; do not include the grand total itself. Do not include any consumer name, address or account numbers.`;
}

// Tried in order if the primary model is overloaded (503) or rate-limited (429).
const FALLBACK_MODELS = ["gemini-2.5-flash-lite", "gemini-flash-latest"];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function extractBill(bytes: ArrayBuffer, mime: string, utility: Utility): Promise<Extraction> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured");
  const primary = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  const models = [primary, ...FALLBACK_MODELS.filter((m) => m !== primary)];

  const body = JSON.stringify({
    contents: [
      {
        parts: [
          { text: prompt(utility) },
          { inline_data: { mime_type: mime, data: Buffer.from(bytes).toString("base64") } },
        ],
      },
    ],
    generationConfig: { responseMimeType: "application/json", temperature: 0 },
  });

  const started = Date.now();
  let last = "no response";

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      if (Date.now() - started > 40_000) break; // stay inside the route's 60s limit

      let res: Response;
      try {
        res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": key },
          body,
          signal: AbortSignal.timeout(30_000),
        });
      } catch {
        last = "network";
        await sleep(1000);
        continue;
      }

      if (res.ok) {
        try {
          const data = await res.json();
          const text: string | undefined = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? "").join("");
          if (!text) throw new Error("empty");
          return ExtractionSchema.parse(JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, "").trim()));
        } catch {
          last = "unreadable reply";
          continue; // ask again
        }
      }

      const errBody = await res.text();
      if (res.status === 401 || res.status === 403 || /API key/i.test(errBody)) {
        throw new Error("The Gemini API key was rejected. Check GEMINI_API_KEY in your environment (AI Studio keys start with \"AIza\") and restart the server.");
      }
      last = String(res.status);
      if (res.status === 404) break; // this model isn't available to the key: go to the next one
      if (res.status === 429 || res.status >= 500) {
        await sleep(1200 * (attempt + 1));
        continue;
      }
      throw new Error(`Gemini rejected the request (${res.status}). Try a clearer photo or a PDF.`);
    }
  }
  throw new Error(`Gemini is busy right now (${last}). Wait a minute and press Try again.`);
}
