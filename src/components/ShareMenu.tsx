"use client";

import { useState } from "react";
import { Check, Copy, Share2, MessageCircle } from "lucide-react";
import { billSummary } from "@/lib/bill-share";
import type { Bill } from "@/lib/types";

/** Share a plain-text summary. A link would not work for other people: bills are private to the owner. */
export function shareWhatsApp(bill: Bill) {
  window.open(`https://wa.me/?text=${encodeURIComponent(billSummary(bill))}`, "_blank", "noopener,noreferrer");
}

export async function copySummary(bill: Bill) {
  await navigator.clipboard.writeText(billSummary(bill).replace(/\*/g, ""));
}

export async function shareNative(bill: Bill) {
  const text = billSummary(bill).replace(/\*/g, "");
  try {
    await navigator.share({ title: "BillTrack", text });
  } catch {
    /* user closed the share sheet */
  }
}

export function ShareMenu({ bill }: { bill: Bill }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const canNative = typeof navigator !== "undefined" && typeof navigator.share === "function";

  return (
    <div className="relative flex-1 sm:flex-none">
      <button className="btn btn-ghost w-full" onClick={() => setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={open}>
        <Share2 size={17} /> Share
      </button>
      {open && (
        <>
          <button aria-label="Close menu" className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute left-0 top-full z-40 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-white py-1.5 shadow-lg">
            <button
              role="menuitem"
              className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-[14px] hover:bg-paper"
              onClick={() => {
                shareWhatsApp(bill);
                setOpen(false);
              }}
            >
              <MessageCircle size={17} className="text-brand" /> Send on WhatsApp
            </button>
            {canNative && (
              <button
                role="menuitem"
                className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-[14px] hover:bg-paper"
                onClick={async () => {
                  await shareNative(bill);
                  setOpen(false);
                }}
              >
                <Share2 size={17} className="text-brand" /> More apps…
              </button>
            )}
            <button
              role="menuitem"
              className="flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-[14px] hover:bg-paper"
              onClick={async () => {
                await copySummary(bill);
                setCopied(true);
                setTimeout(() => {
                  setCopied(false);
                  setOpen(false);
                }, 1100);
              }}
            >
              {copied ? <Check size={17} className="text-brand" /> : <Copy size={17} className="text-brand" />} {copied ? "Copied" : "Copy summary"}
            </button>
            <p className="px-4 pb-2 pt-1 text-[11.5px] leading-snug text-mute">Shares the amounts and charges as text. Your bill file stays private.</p>
          </div>
        </>
      )}
    </div>
  );
}
