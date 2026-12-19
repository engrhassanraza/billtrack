"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ mode, next }: { mode: "signin" | "signup"; next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const qs = next !== "/dashboard" ? `?next=${encodeURIComponent(next)}` : "";
  const callback = () => `${location.origin}/auth/callback${qs}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    setBusy(true);
    const supabase = createClient();
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace(next);
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: callback() } });
        if (error) throw error;
        if (data.session) {
          router.replace(next);
          router.refresh();
        } else {
          setInfo("Account created. Check your email to confirm it, then sign in.");
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError(null);
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: callback() } });
    if (error) setError(error.message);
  }

  async function forgot() {
    setError(null);
    setInfo(null);
    if (!email) return setError("Enter your email above first.");
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${location.origin}/auth/callback?next=/auth/reset`,
    });
    if (error) setError(error.message);
    else setInfo("If that email has an account, a reset link is on its way.");
  }

  const other = mode === "signin" ? `/signup${qs}` : `/login${qs}`;

  return (
    <div className="mt-8 flex flex-col gap-3">
      <button onClick={google} type="button" className="btn btn-ghost w-full">
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
          <path fill="#FBBC05" d="M10.5 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
        </svg>
        Continue with Google
      </button>

      <div className="my-1 flex items-center gap-3 text-[12.5px] text-mute">
        <span className="h-px flex-1 bg-line" /> or use email <span className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={submit} className="flex flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">Email address</span>
          <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" />
          <input className="field" type="email" required autoComplete="email" placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="relative block">
          <span className="sr-only">Password</span>
          <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-mute" />
          <input
            className="field !pr-12"
            type={show ? "text" : "password"}
            required
            minLength={6}
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            aria-label={show ? "Hide password" : "Show password"}
            onClick={() => setShow((s) => !s)}
            className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-mute"
          >
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>

        {error && (
          <p role="alert" className="rounded-xl bg-err-soft px-3 py-2 text-[13px] text-err">
            {error}
          </p>
        )}
        {info && <p className="rounded-xl bg-brand-soft px-3 py-2 text-[13px] text-brand-dark">{info}</p>}

        <button className="btn btn-primary mt-1 w-full" disabled={busy}>
          {busy && <Loader2 size={18} className="animate-spin" />}
          {mode === "signin" ? "Sign in" : "Create account"}
          {!busy && <ArrowRight size={18} />}
        </button>
      </form>

      <div className="flex items-center justify-between text-[14px]">
        {mode === "signin" ? (
          <button onClick={forgot} className="min-h-11 font-medium text-brand">
            Forgot password?
          </button>
        ) : (
          <span />
        )}
        <Link href={other} className="flex min-h-11 items-center text-mute">
          {mode === "signin" ? "New here? " : "Have an account? "}
          <span className="font-semibold text-ink">{mode === "signin" ? "Create an account" : "Sign in"}</span>
        </Link>
      </div>
    </div>
  );
}
