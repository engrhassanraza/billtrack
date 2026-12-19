import Link from "next/link";
import { Logo } from "@/components/Logo";
import { BillSvg } from "@/components/BillArt";
import { LoginForm } from "@/app/login/LoginForm";

/** Shared split-screen layout for /login and /signup. */
export function AuthScreen({ mode, next }: { mode: "signin" | "signup"; next: string }) {
  const signup = mode === "signup";
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink p-12 text-white lg:flex">
        <div className="blob absolute -left-10 top-1/3 h-72 w-72 rounded-full bg-brand/35 blur-3xl" />
        <div className="blob absolute bottom-0 right-0 h-64 w-64 rounded-full bg-signal/25 blur-3xl [animation-delay:-5s]" />
        <Link href="/" className="relative w-fit" aria-label="BillTrack home">
          <Logo size={34} onDark />
        </Link>
        <div className="relative">
          <h2 className="max-w-md text-[44px] font-semibold leading-[1.05]">Know what you&apos;re paying for.</h2>
          <p className="mt-4 max-w-sm text-[16px] text-white/70">Every charge on your bill, checked and explained in Urdu or English.</p>
        </div>
        <div className="float-a absolute -right-6 top-16 w-[300px] rotate-6 opacity-95 drop-shadow-[0_30px_40px_rgba(0,0,0,0.4)]" aria-hidden="true">
          <BillSvg utility="electricity" highlight />
        </div>
        <p className="relative text-[12.5px] text-white/45">Sample bill shown is an illustration.</p>
      </aside>

      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Link href="/" className="mb-10 inline-block lg:hidden" aria-label="BillTrack home">
            <Logo size={32} />
          </Link>
          <h1 className="text-[32px] font-semibold leading-tight">{signup ? "Create your account" : "Welcome back"}</h1>
          <p className="mt-1.5 text-[15px] text-mute">
            {signup ? "Add your first bill in under a minute." : "Sign in to see your bills, or create an account to add your first one."}
          </p>
          <LoginForm mode={mode} next={next} />
        </div>
      </section>
    </main>
  );
}
