import Link from "next/link";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <Logo size={32} />
      <p className="eyebrow mt-10">Error 404</p>
      <h1 className="mt-2 text-[34px] font-semibold leading-tight">We can&apos;t find that page</h1>
      <p className="mt-3 text-[15px] text-mute">The link may be old, or the bill may have been deleted.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/dashboard" className="btn btn-primary">
          Go to dashboard
        </Link>
        <Link href="/" className="btn btn-ghost">
          Back to home
        </Link>
      </div>
    </main>
  );
}
