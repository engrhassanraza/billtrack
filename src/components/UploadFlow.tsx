"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, CloudUpload, FileText, X, Loader2, TriangleAlert, ArrowRight, Check } from "lucide-react";
import { UtilityIcon } from "@/components/UtilityIcon";
import { createClient } from "@/lib/supabase/client";
import { UTILITY_LABEL, type Utility } from "@/lib/types";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png"];
const UTILITIES: Utility[] = ["electricity", "gas", "water", "internet"];

type Phase = "idle" | "uploading" | "analyzing" | "failed";

/** Phone photos are often 5-12 MB. Shrink to ~2200px JPEG so they upload fast and stay under the limit. */
async function shrinkPhoto(f: File): Promise<File> {
  try {
    const bmp = await createImageBitmap(f, { imageOrientation: "from-image" });
    const scale = Math.min(1, 2200 / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.85));
    if (!blob) return f;
    return new File([blob], `bill-photo-${new Date().toISOString().slice(0, 10)}.jpg`, { type: "image/jpeg" });
  } catch {
    return f;
  }
}

export function UploadFlow() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [utility, setUtility] = useState<Utility>("electricity");
  const [file, setFile] = useState<File | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [billId, setBillId] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);

  function pick(f: File | undefined | null) {
    setError(null);
    if (!f) return;
    if (!ALLOWED.includes(f.type)) return setError("That file type isn't supported. Upload a PDF, JPG or PNG.");
    if (f.size > MAX_BYTES) return setError("That file is over 8 MB. Upload a smaller photo or PDF.");
    setFile(f);
    setPhase("idle");
    setBillId(null);
  }

  async function analyze(id: string) {
    setPhase("analyzing");
    const res = await fetch("/api/bills/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ billId: id }),
    });
    if (res.status === 401) {
      window.location.href = "/login";
      return;
    }
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      throw new Error(j.error || "We couldn't analyze this bill. Try again.");
    }
    router.push(`/bills/${id}`);
    router.refresh();
  }

  async function start() {
    if (!file) return;
    setError(null);
    try {
      let id = billId;
      if (!id) {
        setPhase("uploading");
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) throw new Error("Your session expired. Sign in again.");
        const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-80);
        const path = `${user.id}/${crypto.randomUUID()}-${safe}`;
        const up = await supabase.storage.from("bills").upload(path, file, { contentType: file.type });
        if (up.error) throw new Error(up.error.message);
        const ins = await supabase
          .from("bills")
          .insert({ user_id: user.id, utility, file_path: path, file_name: file.name })
          .select("id")
          .single();
        if (ins.error || !ins.data) throw new Error(ins.error?.message ?? "Could not save the bill.");
        id = ins.data.id as string;
        setBillId(id);
      }
      await analyze(id);
    } catch (e) {
      setPhase("failed");
      setError(e instanceof Error ? e.message : "Something went wrong.");
    }
  }

  const busy = phase === "uploading" || phase === "analyzing";
  const locked = busy || !!billId;

  return (
    <div className="panel flex flex-col gap-6 p-5 lg:p-7">
      <fieldset disabled={locked} className="min-w-0">
        <legend className="mb-3 text-[15px] font-semibold">
          <span className="num mr-2 text-mute">1</span>Which bill is it?
        </legend>
        <div role="radiogroup" aria-label="Utility type" className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {UTILITIES.map((u) => (
            <button
              key={u}
              type="button"
              role="radio"
              aria-checked={utility === u}
              onClick={() => setUtility(u)}
              className={`flex min-h-[84px] flex-col items-center justify-center gap-2 rounded-2xl border-2 text-[13.5px] font-semibold transition disabled:opacity-60 ${
                utility === u ? "border-brand bg-brand-soft/50" : "border-line bg-white hover:border-[#c5cdd5]"
              }`}
            >
              <UtilityIcon utility={u} size={34} />
              {UTILITY_LABEL[u]}
            </button>
          ))}
        </div>
      </fieldset>

      <div>
        <p className="mb-3 text-[15px] font-semibold">
          <span className="num mr-2 text-mute">2</span>Add the bill
        </p>
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            if (!locked) pick(e.dataTransfer.files?.[0]);
          }}
          className={`flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-10 text-center transition ${
            drag ? "border-brand bg-brand-soft/40" : "border-[#c5cdd5] bg-paper/60"
          }`}
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-brand shadow-sm">
            <CloudUpload size={28} />
          </span>
          <p className="text-[16px] font-semibold">Drop your bill here</p>
          <p className="text-[13px] text-mute">PDF, JPG or PNG · up to 8 MB</p>
          <div className="mt-2 flex w-full max-w-xs flex-col gap-2 sm:w-auto sm:max-w-none sm:flex-row">
            <button type="button" className="btn btn-ghost" disabled={locked} onClick={() => inputRef.current?.click()}>
              Choose a file
            </button>
            <button type="button" className="btn btn-primary lg:hidden" disabled={locked} onClick={() => cameraRef.current?.click()}>
              <Camera size={18} /> Take a photo
            </button>
          </div>
          <input
            ref={cameraRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) pick(await shrinkPhoto(f));
            }}
          />
          <input
            ref={inputRef}
            type="file"
            accept="application/pdf,image/jpeg,image/png"
            className="hidden"
            onChange={(e) => {
              pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </div>
      </div>

      {file && (
        <div className="flex items-center gap-3 rounded-2xl border border-line p-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-err-soft text-err">
            <FileText size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[14.5px] font-semibold">{file.name}</p>
            <p className="num text-[12.5px] text-mute">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
          </div>
          {!busy && (
            <button
              aria-label="Remove file"
              onClick={() => {
                setFile(null);
                setBillId(null);
                setPhase("idle");
                setError(null);
              }}
              className="flex h-11 w-11 items-center justify-center text-mute hover:text-ink"
            >
              <X size={18} />
            </button>
          )}
        </div>
      )}

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-err-soft px-3.5 py-2.5 text-[13.5px] text-err">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" /> {error}
        </p>
      )}

      {busy && (
        <div className="rounded-2xl bg-paper p-4" aria-live="polite">
          <ol className="space-y-2 text-[14px]">
            <Progress done={phase === "analyzing"} active={phase === "uploading"} label="Uploading your bill securely" />
            <Progress done={false} active={phase === "analyzing"} label="Reading charges and checking the numbers (up to a minute)" />
          </ol>
        </div>
      )}

      <button className="btn btn-primary w-full !min-h-[52px] sm:w-auto sm:self-end" disabled={!file || busy} onClick={start}>
        {busy ? <Loader2 size={18} className="animate-spin" /> : null}
        {phase === "failed" && billId ? "Try again" : "Analyze bill"}
        {!busy && <ArrowRight size={18} />}
      </button>
    </div>
  );
}

function Progress({ done, active, label }: { done: boolean; active: boolean; label: string }) {
  return (
    <li className={`flex items-center gap-2.5 ${done || active ? "text-ink" : "text-mute"}`}>
      <span className={`flex h-5 w-5 items-center justify-center rounded-full ${done ? "bg-brand text-white" : "bg-white text-brand"}`}>
        {done ? <Check size={12} strokeWidth={3} /> : active ? <Loader2 size={13} className="animate-spin" /> : null}
      </span>
      {label}
    </li>
  );
}
