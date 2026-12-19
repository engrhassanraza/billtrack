"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, BarChart3, LayoutGrid, ReceiptText, MessageCircle, Plus, LogOut, Settings, UserRound, X } from "lucide-react";
import { Logo } from "@/components/Logo";
import { createClient } from "@/lib/supabase/client";

const NAV = [
  { href: "/dashboard", label: "Overview", Icon: LayoutGrid },
  { href: "/bills", label: "Bills", Icon: ReceiptText },
  { href: "/assistant", label: "Assistant", Icon: MessageCircle },
  { href: "/analytics", label: "Analytics", Icon: BarChart3 },
];

function Avatar({ initials, url, size, className = "" }: { initials: string; url: string | null; size: number; className?: string }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full font-semibold ${className}`} style={{ width: size, height: size, fontSize: size * 0.33 }}>
      {url ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={url} alt="" className="h-full w-full object-cover" /> : initials}
    </span>
  );
}

function useActive() {
  const path = usePathname();
  return (href: string) => path === href || path.startsWith(href + "/");
}

export function AppShell({
  name,
  email,
  initials,
  avatarUrl = null,
  children,
}: {
  name: string;
  email: string;
  initials: string;
  avatarUrl?: string | null;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const active = useActive();
  const [sheet, setSheet] = useState(false);

  async function signOut() {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-ink px-4 py-6 text-white lg:flex">
        <Link href="/dashboard" className="px-2" aria-label="BillTrack overview">
          <Logo size={32} onDark />
        </Link>

        <Link href="/upload" className="btn btn-primary mt-8 w-full">
          <Plus size={18} strokeWidth={2.4} /> Upload a bill
        </Link>

        <nav className="mt-6 flex flex-col gap-1" aria-label="Main">
          {NAV.map(({ href, label, Icon }) => (
            <Link
              key={href}
              href={href}
              aria-current={active(href) ? "page" : undefined}
              className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-[14.5px] font-medium transition-colors ${
                active(href) ? "bg-white/10 text-white" : "text-white/65 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={19} className={active(href) ? "text-signal" : ""} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/10 pt-4">
          <Link href="/settings" aria-label="Settings" className={`flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors ${active("/settings") ? "bg-white/10" : "hover:bg-white/5"}`}>
            <Avatar initials={initials} url={avatarUrl} size={36} className="bg-white/10" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13.5px] font-medium">{name}</p>
              <p className="truncate text-[12px] text-white/50">{email}</p>
            </div>
            <Settings size={16} className="shrink-0 text-white/45" />
          </Link>
          <button onClick={signOut} className="mt-3 flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-[14px] text-white/65 hover:bg-white/5 hover:text-white">
            <LogOut size={18} /> Sign out
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="no-print sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-paper/90 px-4 backdrop-blur lg:hidden">
        <Link href="/dashboard" aria-label="BillTrack overview">
          <Logo size={28} />
        </Link>
      </header>

      <main className="lg:pl-[248px]">
        <div className="mx-auto w-full max-w-[1160px] px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-14 lg:pt-10">{children}</div>
      </main>

      {/* Mobile bottom tabs */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden" aria-label="Main">
        <ul className="mx-auto grid h-16 max-w-md grid-cols-5 items-center">
          <Tab href="/dashboard" label="Overview" Icon={LayoutGrid} on={active("/dashboard")} />
          <Tab href="/bills" label="Bills" Icon={ReceiptText} on={active("/bills")} />
          <li className="flex justify-center">
            <Link
              href="/upload"
              aria-label="Upload a bill"
              className="-mt-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-white shadow-[0_8px_20px_-6px_rgba(11,122,117,0.7)]"
            >
              <Plus size={26} strokeWidth={2.4} />
            </Link>
          </li>
          <Tab href="/assistant" label="Assistant" Icon={MessageCircle} on={active("/assistant")} />
          <li>
            <button onClick={() => setSheet(true)} className="flex h-16 w-full flex-col items-center justify-center gap-0.5 text-[11px] font-medium text-mute">
              <UserRound size={21} /> Account
            </button>
          </li>
        </ul>
      </nav>

      {sheet && (
        <div className="no-print fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Account">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setSheet(false)} />
          <div className="absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-5 pb-8">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar initials={initials} url={avatarUrl} size={44} className="bg-ink text-white" />
                <div className="min-w-0">
                  <p className="truncate font-semibold">{name}</p>
                  <p className="truncate text-[13px] text-mute">{email}</p>
                </div>
              </div>
              <button aria-label="Close" onClick={() => setSheet(false)} className="flex h-11 w-11 shrink-0 items-center justify-center text-mute">
                <X size={20} />
              </button>
            </div>
            <div className="mb-3 grid grid-cols-2 gap-2">
              <Link href="/analytics" onClick={() => setSheet(false)} className="btn btn-ghost">
                <BarChart3 size={18} /> Analytics
              </Link>
              <Link href="/settings" onClick={() => setSheet(false)} className="btn btn-ghost">
                <Settings size={18} /> Settings
              </Link>
            </div>
            <button onClick={signOut} className="btn btn-ghost w-full">
              <LogOut size={18} /> Sign out
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function Tab({ href, label, Icon, on }: { href: string; label: string; Icon: typeof LayoutGrid; on: boolean }) {
  return (
    <li>
      <Link
        href={href}
        aria-current={on ? "page" : undefined}
        className={`flex h-16 flex-col items-center justify-center gap-0.5 text-[11px] font-medium ${on ? "text-brand" : "text-mute"}`}
      >
        <Icon size={21} strokeWidth={on ? 2.4 : 2} />
        {label}
      </Link>
    </li>
  );
}

export function BackButton({ fallback = "/dashboard" }: { fallback?: string }) {
  const router = useRouter();
  return (
    <button
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
      className="no-print -ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-[14px] font-medium text-mute hover:text-ink"
    >
      <ArrowLeft size={17} /> Back
    </button>
  );
}
