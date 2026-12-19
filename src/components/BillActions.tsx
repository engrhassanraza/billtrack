"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, MessageCircle, FileWarning, X, Loader2, Copy, Check, RefreshCw, Trash2, Pencil } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Markdown } from "@/components/Markdown";
import { EditBill } from "@/components/EditBill";
import { ShareMenu } from "@/components/ShareMenu";
import type { Bill } from "@/lib/types";

export function BillActions({ bill, autoEdit = false }: { bill: Bill; autoEdit?: boolean }) {
  const router = useRouter();
  const billId = bill.id;
  const filePath = bill.file_path;
  const hasAnomalies = bill.anomalies.length > 0;
  const [editing_bill, setEditingBill] = useState(autoEdit);
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "ur">("en");
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);

  async function generate(l: "en" | "ur") {
    setLang(l);
    setBusy(true);
    setError(null);
    setDraft("");
    setEditing(false);
    try {
      const res = await fetch("/api/complaint", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ billId, lang: l }),
      });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "Could not generate the draft");
      setDraft(j.draft);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate the draft");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this bill and its file? This cannot be undone.")) return;
    const supabase = createClient();
    await supabase.storage.from("bills").remove([filePath]);
    await supabase.from("bills").delete().eq("id", billId);
    router.replace("/bills");
    router.refresh();
  }

  return (
    <>
      <div className="no-print flex flex-wrap gap-2">
        <Link href={`/assistant?bill=${billId}`} className="btn btn-primary flex-1 sm:flex-none">
          <MessageCircle size={17} /> Ask the assistant
        </Link>
        <button className="btn btn-ghost flex-1 sm:flex-none" onClick={() => setEditingBill(true)}>
          <Pencil size={17} /> Edit details
        </button>
        <ShareMenu bill={bill} />
        <button
          className="btn btn-ghost flex-1 sm:flex-none"
          onClick={() => {
            setOpen(true);
            if (!draft) generate(lang);
          }}
        >
          <FileWarning size={17} /> Draft a complaint
        </button>
        <button className="btn btn-ghost flex-1 sm:flex-none" onClick={() => window.print()}>
          <Download size={17} /> Download report
        </button>
        <button onClick={remove} aria-label="Delete this bill" title="Delete this bill" className="btn btn-ghost !px-3.5 text-mute hover:!text-err">
          <Trash2 size={17} />
        </button>
      </div>

      {editing_bill && <EditBill bill={bill} onClose={() => setEditingBill(false)} />}

      {open && (
        <div className="no-print fixed inset-0 z-50 flex items-end justify-center bg-ink/50 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Complaint draft">
          <div className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white sm:rounded-3xl">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <h2 className="text-[19px] font-semibold">Complaint draft</h2>
              <button aria-label="Close" onClick={() => setOpen(false)} className="-mr-2 flex h-11 w-11 items-center justify-center text-mute">
                <X size={20} />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4">
              <p className="mb-3 rounded-xl bg-signal-soft px-3 py-2 text-[12.5px] text-signal-ink">
                AI-written draft. Fill in your details and check every point against your bill before you send it.
                {!hasAnomalies && " No issues were flagged on this bill, so the draft may be generic."}
              </p>
              <div className="mb-3 inline-flex rounded-full bg-paper p-1" role="group" aria-label="Language">
                {(["en", "ur"] as const).map((l) => (
                  <button
                    key={l}
                    aria-pressed={lang === l}
                    onClick={() => generate(l)}
                    disabled={busy}
                    className={`min-h-9 rounded-full px-4 text-[13px] font-semibold ${lang === l ? "bg-ink text-white" : "text-mute"}`}
                  >
                    {l === "en" ? "English" : "اردو"}
                  </button>
                ))}
              </div>
              {busy && (
                <p className="flex items-center gap-2 py-8 text-[14px] text-mute">
                  <Loader2 className="animate-spin" size={18} /> Writing the draft…
                </p>
              )}
              {error && (
                <p role="alert" className="rounded-xl bg-err-soft px-3 py-2 text-[13px] text-err">
                  {error}
                </p>
              )}
              {draft && (
                <>
                  <div className="mb-2 flex justify-end">
                    <button onClick={() => setEditing((v) => !v)} className="min-h-9 text-[13px] font-semibold text-brand">
                      {editing ? "Done editing" : "Edit text"}
                    </button>
                  </div>
                  {editing ? (
                    <textarea
                      dir={lang === "ur" ? "rtl" : "ltr"}
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      className={`h-72 w-full resize-none rounded-xl border border-line p-3 text-[14px] leading-relaxed outline-none focus:border-brand ${lang === "ur" ? "urdu" : ""}`}
                    />
                  ) : (
                    <div
                      dir={lang === "ur" ? "rtl" : "ltr"}
                      className={`max-h-80 overflow-y-auto rounded-xl border border-line bg-paper/60 p-4 text-[14px] leading-relaxed ${lang === "ur" ? "urdu !leading-[2]" : ""}`}
                    >
                      <Markdown text={draft} />
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="flex gap-2 border-t border-line px-5 py-3">
              <button className="btn btn-ghost flex-1" disabled={busy} onClick={() => generate(lang)}>
                <RefreshCw size={16} /> Regenerate
              </button>
              <button
                className="btn btn-primary flex-1"
                disabled={!draft}
                onClick={async () => {
                  // plain text for email / WhatsApp: no ** markers, bullets kept as "•"
                  await navigator.clipboard.writeText(draft.replace(/\*\*/g, "").replace(/^\s*[-*]\s+/gm, "• "));
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy draft"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function RetryAnalysis({ billId }: { billId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function retry() {
    setBusy(true);
    setError(null);
    const res = await fetch("/api/bills/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ billId }),
    });
    setBusy(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setError(j.error || "Analysis failed again.");
    }
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-2">
      <button className="btn btn-primary w-full sm:w-auto" disabled={busy} onClick={retry}>
        {busy ? <Loader2 size={17} className="animate-spin" /> : <RefreshCw size={17} />} Analyze again
      </button>
      {error && (
        <p role="alert" className="text-[13px] text-err">
          {error}
        </p>
      )}
    </div>
  );
}
