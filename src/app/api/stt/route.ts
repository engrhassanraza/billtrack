import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { groqTranscribe } from "@/lib/ai/groq";

export const maxDuration = 30;

export async function POST(req: Request) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const form = await req.formData().catch(() => null);
  const audio = form?.get("audio");
  const lang = form?.get("lang") === "ur" ? "ur" : "en";
  if (!(audio instanceof Blob) || audio.size === 0) return NextResponse.json({ error: "No audio" }, { status: 400 });
  if (audio.size > 4 * 1024 * 1024) return NextResponse.json({ error: "Audio too long" }, { status: 413 });

  try {
    const text = await groqTranscribe(audio, lang);
    return NextResponse.json({ text });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Transcription failed" }, { status: 500 });
  }
}
