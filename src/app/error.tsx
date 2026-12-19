"use client";

import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <Logo size={32} />
      <p className="eyebrow mt-10">Something broke</p>
      <h1 className="mt-2 text-[34px] font-semibold leading-tight">That didn&apos;t load</h1>
      <p className="mt-3 text-[15px] text-mute">It&apos;s on our side. Try again, and if it keeps happening, go back to the dashboard.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <button onClick={reset} className="btn btn-primary">
          Try again
        </button>
        <Link href="/dashboard" className="btn btn-ghost">
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
