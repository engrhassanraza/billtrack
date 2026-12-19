"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, ArrowUp, Volume2, VolumeX, Sparkles, Loader2, ReceiptText } from "lucide-react";
import { Markdown, stripMarkdown } from "@/components/Markdown";

type Lang = "en" | "ur";
interface Msg {
  role: "user" | "assistant";
  content: string;
}

const T = {
  en: {
    title: "Assistant",
    sub: "Answers come from your uploaded bills.",
    placeholder: "Ask about your bill…",
    greeting: "Hi! I can explain your bills in simple words. What would you like to know?",
    ask: "Try asking",
    chips: ["Explain my taxes", "Compare with last month", "How can I reduce usage?", "Why is my bill higher?"],
    note: "Information only, not financial or legal advice. Confirm anything important with your utility provider.",
    mic: "Microphone access is blocked. Allow it in your browser's site settings.",
    listening: "Listening… tap the square to stop",
    about: "Asking about",
  },
  ur: {
    title: "اسسٹنٹ",
    sub: "جواب آپ کے اپ لوڈ کیے ہوئے بلوں سے آتے ہیں۔",
    placeholder: "اپنے بل کے بارے میں پوچھیں…",
    greeting: "السلام علیکم! میں آپ کا بل آسان الفاظ میں سمجھا سکتا ہوں۔ آپ کیا جاننا چاہتے ہیں؟",
    ask: "یہ پوچھ کر دیکھیں",
    chips: ["میرے ٹیکس سمجھائیں", "پچھلے مہینے سے موازنہ کریں", "میں استعمال کیسے کم کروں؟", "میرا بل زیادہ کیوں ہے؟"],
    note: "یہ صرف معلومات ہیں، مالی یا قانونی مشورہ نہیں۔ اہم باتیں اپنی یوٹیلیٹی کمپنی سے تصدیق کریں۔",
    mic: "مائیکروفون کی اجازت بند ہے۔ براؤزر کی سیٹنگز میں اجازت دیں۔",
    listening: "سن رہا ہوں… روکنے کے لیے چوکور بٹن دبائیں",
    about: "موضوع",
  },
} as const;

export function Assistant({ billId, billLabel }: { billId?: string; billLabel?: string }) {
  const [lang, setLang] = useState<Lang>("en");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [speaking, setSpeaking] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const t = T[lang];
  const rtl = lang === "ur";

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    setError(null);
    setInput("");
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: next, lang, billId }),
      });
      if (res.status === 401) {
        window.location.href = "/login";
        return;
      }
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Something went wrong");
      setMessages([...next, { role: "assistant", content: j.reply }]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function speak(i: number, text: string) {
    const synth = window.speechSynthesis;
    if (!synth) return setError("Voice playback isn't supported in this browser.");
    if (speaking === i) {
      synth.cancel();
      return setSpeaking(null);
    }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(stripMarkdown(text));
    u.lang = lang === "ur" ? "ur-PK" : "en-US";
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith(lang === "ur" ? "ur" : "en"));
    if (voice) u.voice = voice;
    else if (lang === "ur") setError("No Urdu voice is installed on this device, so playback may sound wrong.");
    u.onend = () => setSpeaking(null);
    u.onerror = () => setSpeaking(null);
    setSpeaking(i);
    synth.speak(u);
  }

  async function toggleMic() {
    if (recording) {
      recRef.current?.stop();
      return;
    }
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setRecording(false);
        const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
        if (!blob.size) return;
        setTranscribing(true);
        try {
          const fd = new FormData();
          fd.append("audio", blob, "audio.webm");
          fd.append("lang", lang);
          const res = await fetch("/api/stt", { method: "POST", body: fd });
          const j = await res.json();
          if (!res.ok) throw new Error(j.error || "Couldn't understand the audio");
          if (j.text) setInput(j.text);
        } catch (e) {
          setError(e instanceof Error ? e.message : "Couldn't understand the audio");
        } finally {
          setTranscribing(false);
        }
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setError(t.mic);
    }
  }

  const Chips = ({ className = "flex flex-wrap" }: { className?: string }) => (
    <div className={`gap-2 ${className}`}>
      {t.chips.map((c) => (
        <button
          key={c}
          onClick={() => send(c)}
          className={`min-h-11 min-w-0 rounded-xl border border-line bg-white px-3 py-1.5 text-[13px] font-medium leading-snug transition hover:border-brand hover:text-brand lg:rounded-full lg:px-4 lg:text-[13.5px] ${rtl ? "urdu !leading-[2]" : ""}`}
        >
          {c}
        </button>
      ))}
    </div>
  );

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section dir={rtl ? "rtl" : "ltr"} className="panel flex h-[calc(100dvh-12rem)] min-h-[380px] min-w-0 flex-col overflow-hidden lg:h-[calc(100dvh-6.5rem)]">
        <header className="flex items-center justify-between gap-2 border-b border-line px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-signal">
              <Sparkles size={19} />
            </span>
            <div className="min-w-0">
              <h1 className={`text-[18px] font-semibold leading-tight ${rtl ? "urdu !leading-[1.8]" : ""}`}>{t.title}</h1>
              <p className={`truncate text-[12.5px] text-mute ${rtl ? "urdu !leading-[1.8]" : ""}`}>{billLabel ? `${t.about}: ${billLabel}` : t.sub}</p>
            </div>
          </div>
          <div dir="ltr" className="flex shrink-0 rounded-full bg-paper p-1 text-[12.5px] font-semibold" role="group" aria-label="Language">
            {(["en", "ur"] as const).map((l) => (
              <button
                key={l}
                aria-pressed={lang === l}
                onClick={() => {
                  window.speechSynthesis?.cancel();
                  setSpeaking(null);
                  setLang(l);
                }}
                className={`min-h-9 min-w-12 rounded-full px-3 transition ${lang === l ? "bg-ink text-white" : "text-mute"}`}
              >
                {l === "en" ? "EN" : "اردو"}
              </button>
            ))}
          </div>
        </header>

        <div ref={scrollRef} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto overflow-x-hidden px-3 py-4 sm:px-4 sm:py-5" aria-live="polite">
          <Bubble role="assistant" urdu={rtl}>
            {t.greeting}
          </Bubble>
          {messages.map((m, i) => (
            <Bubble key={i} role={m.role} urdu={rtl} onSpeak={m.role === "assistant" ? () => speak(i, m.content) : undefined} speaking={speaking === i}>
              {m.role === "assistant" ? <Markdown text={m.content} /> : m.content}
            </Bubble>
          ))}
          {loading && (
            <div className="flex">
              <div className="typing rounded-2xl rounded-bl-md bg-paper px-4 py-3.5" aria-label="Assistant is typing">
                <span />
                <span />
                <span />
              </div>
            </div>
          )}
          {messages.length === 0 && <Chips className="mt-auto grid grid-cols-2 pt-2 lg:hidden" />}
        </div>

        <div className="border-t border-line p-2.5 sm:p-3">
          {error && (
            <p role="alert" className="mb-2 rounded-xl bg-err-soft px-3 py-2 text-[12.5px] text-err">
              {error}
            </p>
          )}
          {recording && <p className="mb-2 text-center text-[12.5px] font-medium text-brand">{t.listening}</p>}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={transcribing ? "…" : t.placeholder}
              disabled={transcribing}
              maxLength={1000}
              dir="auto"
              className={`h-12 w-0 min-w-0 flex-1 rounded-xl border border-[#d3dae1] bg-white px-3 text-[16px] placeholder:text-[14px] sm:px-4 sm:placeholder:text-[15px] outline-none focus:border-brand focus:shadow-[0_0_0_3px_rgba(11,122,117,0.18)] ${rtl ? "urdu !leading-normal" : ""}`}
            />
            <button
              type="button"
              aria-label={recording ? "Stop recording" : "Record a voice question"}
              onClick={toggleMic}
              disabled={transcribing}
              className={`flex h-12 w-11 shrink-0 items-center justify-center rounded-xl border sm:w-12 ${
                recording ? "border-err bg-err text-white" : "border-line bg-white text-ink hover:border-brand"
              }`}
            >
              {transcribing ? <Loader2 size={18} className="animate-spin" /> : recording ? <Square size={15} fill="currentColor" /> : <Mic size={18} />}
            </button>
            <button aria-label="Send" disabled={loading || !input.trim()} className="flex h-12 w-11 shrink-0 items-center justify-center rounded-xl sm:w-12 bg-brand text-white transition hover:bg-brand-dark disabled:opacity-40">
              <ArrowUp size={20} strokeWidth={2.4} />
            </button>
          </form>
        </div>
      </section>

      <aside className="hidden flex-col gap-4 lg:flex">
        <div className="panel p-5">
          <p className="eyebrow mb-3">{T[lang].ask}</p>
          <div dir={rtl ? "rtl" : "ltr"}>
            <Chips />
          </div>
        </div>
        {billLabel && (
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-white p-4">
            <ReceiptText className="text-brand" size={20} />
            <div className="min-w-0">
              <p className="eyebrow">{T.en.about}</p>
              <p className="truncate text-[14px] font-semibold">{billLabel}</p>
            </div>
          </div>
        )}
        <p dir={rtl ? "rtl" : "ltr"} className={`px-1 text-[12.5px] leading-relaxed text-mute ${rtl ? "urdu !leading-[2]" : ""}`}>
          {t.note}
        </p>
      </aside>
    </div>
  );
}

function Bubble({
  role,
  children,
  urdu,
  onSpeak,
  speaking,
}: {
  role: "user" | "assistant";
  children: React.ReactNode;
  urdu?: boolean;
  onSpeak?: () => void;
  speaking?: boolean;
}) {
  const u = urdu ? "urdu !leading-[2]" : "leading-relaxed";
  if (role === "user") {
    return (
      <div className="flex justify-end">
        <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-ink px-3.5 py-2.5 text-[14.5px] text-white [overflow-wrap:anywhere] ${u}`}>{children}</p>
      </div>
    );
  }
  return (
    <div className="flex">
      <div className="min-w-0 max-w-[94%] rounded-2xl rounded-bl-md bg-paper px-3.5 py-2.5 [overflow-wrap:anywhere] sm:max-w-[88%]">
        <div className={`text-[14.5px] ${u}`}>{children}</div>
        {onSpeak && (
          <button onClick={onSpeak} aria-label={speaking ? "Stop voice" : "Play voice"} className="mt-1 flex min-h-9 items-center gap-1.5 text-[12.5px] font-semibold text-brand">
            {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />} {speaking ? "Stop" : "Listen"}
          </button>
        )}
      </div>
    </div>
  );
}
