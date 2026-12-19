const BASE = "https://api.groq.com/openai/v1";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

function groqError(status: number, what: string) {
  if (status === 401 || status === 403) return "The Groq API key was rejected. Check GROQ_API_KEY in your environment and restart the server.";
  if (status === 429) return "Groq is rate-limited right now. Wait a minute and try again.";
  return `Groq ${what} failed (${status}). Try again in a moment.`;
}

function key() {
  const k = process.env.GROQ_API_KEY;
  if (!k) throw new Error("GROQ_API_KEY is not configured");
  return k;
}

/** Pakistani format: models drift to ₹ / INR / PKR; always show "Rs. 1,482". */
const cleanText = (s: string) =>
  s
    // LaTeX / math markup -> plain text
    .replace(/\\\[|\\\]|\\\(|\\\)|\$\$/g, "")
    .replace(/\\text\{\s*([^}]*)\}/g, "$1")
    .replace(/\\times/g, "×")
    .replace(/\\approx/g, "≈")
    .replace(/\\div/g, "÷")
    .replace(/\\(?:cdot)/g, "×")
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, "$1 / $2")
    .replace(/\\%/g, "%")
    // currency -> "Rs. 1,482"
    .replace(/₹\s?/g, "Rs. ")
    .replace(/\b(?:PKR|INR)\.?\s?(?=\d)/g, "Rs. ")
    .replace(/(\d[\d,]*(?:\.\d+)?)\s?(?:PKR|INR)\b/g, "Rs. $1")
    // markdown symbols -> clean text (the UI adds its own emphasis)
    .replace(/^[ \t]*([-_*=])\1{2,}[ \t]*$/gm, "") // rules like --- or ***
    .replace(/\*\*|__|`+/g, "")
    .replace(/^[ \t]*#{1,6}[ \t]*/gm, "")
    .replace(/^[ \t]*[-*][ \t]+/gm, "• ")
    .replace(/\s--+\s/g, " – ")
    .replace(/\*(?=\S)([^*\n]+?)\*/g, "$1")
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/**
 * Models sometimes answer with a markdown table. Turn each row into one readable bullet:
 * "| Electricity | Taxes 15.86% | 235 | long note |" -> "• Electricity – Taxes 15.86% – Rs. 235".
 */
function tablesToBullets(s: string): string {
  const out: string[] = [];
  let head: string[] | null = null;
  for (const line of s.split("\n")) {
    const t = line.trim();
    if (!t.startsWith("|")) {
      head = null;
      out.push(line);
      continue;
    }
    const cells = t.replace(/^\||\|$/g, "").split("|").map((c) => c.replace(/\*\*|__/g, "").trim());
    if (cells.every((c) => /^:?-{2,}:?$/.test(c) || c === "")) continue; // |---|---|
    if (!head) {
      head = cells;
      continue;
    }
    const kept = cells
      .map((c, i) => {
        const h = head![i] ?? "";
        if (/mean|note|desc|explain|detail/i.test(h)) return "";
        if (/amount|rs\b|total|price|cost/i.test(h) && /^[\d,.]+$/.test(c)) return `Rs. ${c}`;
        return c;
      })
      .filter(Boolean);
    if (kept.length) out.push(`• ${kept.join(" – ")}`);
  }
  return out.join("\n");
}

export const pkr = (s: string) => cleanText(tablesToBullets(s));

// Groq retires models from time to time (llama-3.3-70b-versatile is gone), so try a short chain.
const CHAT_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b", "qwen/qwen3.8-27b"];

export async function groqChat(messages: ChatMessage[], opts: { temperature?: number; maxTokens?: number } = {}) {
  const configured = process.env.GROQ_MODEL?.trim();
  const models = [...new Set([configured, ...CHAT_MODELS].filter(Boolean) as string[])];
  let lastStatus = 0;
  for (const model of models) {
    const isOss = model.startsWith("openai/gpt-oss");
    let res: Response;
    try {
      res = await fetch(`${BASE}/chat/completions`, {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${key()}` },
        body: JSON.stringify({
          model,
          messages,
          temperature: opts.temperature ?? 0.3,
          // reasoning models spend part of the budget thinking; leave room for the answer
          max_tokens: (opts.maxTokens ?? 700) + (isOss ? 600 : 0),
          ...(isOss ? { reasoning_effort: "low", include_reasoning: false } : {}),
        }),
        signal: AbortSignal.timeout(30000),
      });
    } catch {
      lastStatus = 0;
      continue;
    }
    lastStatus = res.status;
    if (res.status === 404 || res.status === 400) continue; // model gone / not allowed -> next
    if (!res.ok) throw new Error(groqError(res.status, "chat"));
    const data = await res.json();
    const text = (data?.choices?.[0]?.message?.content as string | undefined)?.trim();
    if (text) return pkr(text);
  }
  throw new Error(groqError(lastStatus, "chat"));
}

export async function groqTranscribe(audio: Blob, language: "en" | "ur") {
  const form = new FormData();
  form.append("file", audio, "audio.webm");
  form.append("model", process.env.GROQ_STT_MODEL || "whisper-large-v3-turbo");
  form.append("language", language);
  form.append("response_format", "json");
  const res = await fetch(`${BASE}/audio/transcriptions`, {
    method: "POST",
    headers: { authorization: `Bearer ${key()}` },
    body: form,
  });
  if (!res.ok) throw new Error(groqError(res.status, "transcription"));
  const data = await res.json();
  return (data?.text as string | undefined)?.trim() ?? "";
}
