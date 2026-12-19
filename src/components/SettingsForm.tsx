"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Camera, Loader2, Mail, KeyRound, UserRound, Check } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Note = { ok: boolean; text: string } | null;

/** Square 256px JPEG so the photo stays small and loads fast. */
async function resizeAvatar(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file);
  const size = 256;
  const side = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  canvas.getContext("2d")!.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, size, size);
  return new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error("Could not read this image"))), "image/jpeg", 0.88));
}

function Message({ note }: { note: Note }) {
  if (!note) return null;
  return (
    <p role={note.ok ? "status" : "alert"} className={`rounded-xl px-3 py-2 text-[13px] ${note.ok ? "bg-brand-soft/70 text-brand-dark" : "bg-err-soft text-err"}`}>
      {note.text}
    </p>
  );
}

export function SettingsForm({ userId, name, email, initials, avatarUrl }: { userId: string; name: string; email: string; initials: string; avatarUrl: string | null }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fullName, setFullName] = useState(name);
  const [photo, setPhoto] = useState<string | null>(avatarUrl);
  const [newEmail, setNewEmail] = useState(email);
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [busy, setBusy] = useState<"name" | "photo" | "email" | "pw" | null>(null);
  const [nameNote, setNameNote] = useState<Note>(null);
  const [emailNote, setEmailNote] = useState<Note>(null);
  const [pwNote, setPwNote] = useState<Note>(null);

  async function saveName() {
    setBusy("name");
    setNameNote(null);
    const { error } = await createClient().auth.updateUser({ data: { full_name: fullName.trim() } });
    setBusy(null);
    if (error) return setNameNote({ ok: false, text: error.message });
    setNameNote({ ok: true, text: "Name saved." });
    router.refresh();
  }

  async function pickPhoto(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setNameNote({ ok: false, text: "Choose an image file (JPG or PNG)." });
    if (file.size > 8 * 1024 * 1024) return setNameNote({ ok: false, text: "That image is over 8 MB. Choose a smaller one." });
    setBusy("photo");
    setNameNote(null);
    try {
      const blob = await resizeAvatar(file);
      const supabase = createClient();
      const path = `${userId}/avatar.jpg`;
      const up = await supabase.storage.from("bills").upload(path, blob, { upsert: true, contentType: "image/jpeg" });
      if (up.error) throw new Error(up.error.message);
      const { error } = await supabase.auth.updateUser({ data: { avatar_path: path, avatar_v: Date.now() } });
      if (error) throw new Error(error.message);
      setPhoto(URL.createObjectURL(blob));
      setNameNote({ ok: true, text: "Photo updated." });
      router.refresh();
    } catch (e) {
      setNameNote({ ok: false, text: e instanceof Error ? e.message : "Could not upload the photo" });
    } finally {
      setBusy(null);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function saveEmail() {
    const next = newEmail.trim().toLowerCase();
    if (!next || next === email.toLowerCase()) return setEmailNote({ ok: false, text: "Enter a new email address." });
    setBusy("email");
    setEmailNote(null);
    const { error } = await createClient().auth.updateUser({ email: next }, { emailRedirectTo: `${window.location.origin}/auth/callback?next=/settings` });
    setBusy(null);
    if (error) return setEmailNote({ ok: false, text: error.message });
    setEmailNote({ ok: true, text: `We sent a confirmation link to ${next}. Your email changes after you open it.` });
  }

  async function savePassword() {
    if (pw.length < 8) return setPwNote({ ok: false, text: "Use at least 8 characters." });
    if (pw !== pw2) return setPwNote({ ok: false, text: "The two passwords don't match." });
    setBusy("pw");
    setPwNote(null);
    const { error } = await createClient().auth.updateUser({ password: pw });
    setBusy(null);
    if (error) return setPwNote({ ok: false, text: error.message });
    setPw("");
    setPw2("");
    setPwNote({ ok: true, text: "Password changed." });
  }

  const Spin = <Loader2 size={16} className="animate-spin" />;

  return (
    <div className="mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-5">
      <section className="panel p-5">
        <h2 className="mb-4 flex items-center gap-2 text-[18px] font-semibold">
          <UserRound size={18} className="text-brand" /> Profile
        </h2>
        <div className="mb-5 flex items-center gap-4">
          <span className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-[22px] font-semibold text-white">
            {photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={photo} alt="Your profile photo" className="h-full w-full object-cover" /> : initials}
          </span>
          <div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => pickPhoto(e.target.files?.[0])} />
            <button className="btn btn-ghost" onClick={() => fileRef.current?.click()} disabled={busy === "photo"}>
              {busy === "photo" ? Spin : <Camera size={16} />} {photo ? "Change photo" : "Add a photo"}
            </button>
            <p className="mt-1.5 text-[12px] text-mute">JPG or PNG. It is cropped to a square.</p>
          </div>
        </div>
        <label className="block text-[13px] font-semibold">
          Full name
          <input className="field mt-1 !pl-3.5 font-normal" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={80} autoComplete="name" />
        </label>
        <div className="mt-3 flex flex-col gap-3">
          <Message note={nameNote} />
          <button className="btn btn-primary self-start" onClick={saveName} disabled={busy === "name" || !fullName.trim()}>
            {busy === "name" ? Spin : <Check size={16} />} Save name
          </button>
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="mb-4 flex items-center gap-2 text-[18px] font-semibold">
          <Mail size={18} className="text-brand" /> Email
        </h2>
        <label className="block text-[13px] font-semibold">
          Email address
          <input type="email" className="field mt-1 !pl-3.5 font-normal" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} autoComplete="email" />
        </label>
        <p className="mt-1.5 text-[12px] text-mute [overflow-wrap:anywhere]">We email a confirmation link to the new address. Until you open it, you keep signing in with {email}.</p>
        <div className="mt-3 flex flex-col gap-3">
          <Message note={emailNote} />
          <button className="btn btn-primary self-start" onClick={saveEmail} disabled={busy === "email"}>
            {busy === "email" ? Spin : null} Change email
          </button>
        </div>
      </section>

      <section className="panel p-5">
        <h2 className="mb-4 flex items-center gap-2 text-[18px] font-semibold">
          <KeyRound size={18} className="text-brand" /> Password
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-[13px] font-semibold">
            New password
            <input type="password" className="field mt-1 !pl-3.5 font-normal" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" />
          </label>
          <label className="block text-[13px] font-semibold">
            Repeat new password
            <input type="password" className="field mt-1 !pl-3.5 font-normal" value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
          </label>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          <Message note={pwNote} />
          <button className="btn btn-primary self-start" onClick={savePassword} disabled={busy === "pw" || !pw}>
            {busy === "pw" ? Spin : null} Change password
          </button>
        </div>
      </section>
    </div>
  );
}
