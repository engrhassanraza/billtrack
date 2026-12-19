"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await createClient().auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    router.replace("/dashboard");
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <Logo size={32} />
      <h1 className="mt-8 text-[30px] font-semibold leading-tight">Set a new password</h1>
      <p className="mt-1.5 text-[15px] text-mute">Choose at least 6 characters.</p>
      <form onSubmit={submit} className="mt-6 flex flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">New password</span>
          <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" />
          <input className="field" type="password" required minLength={6} autoComplete="new-password" placeholder="New password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && (
          <p role="alert" className="rounded-xl bg-err-soft px-3 py-2 text-[13px] text-err">
            {error}
          </p>
        )}
        <button className="btn btn-primary" disabled={busy}>
          {busy && <Loader2 size={18} className="animate-spin" />} Update password
        </button>
      </form>
    </main>
  );
}
