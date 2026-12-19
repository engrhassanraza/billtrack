"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Copy, ExternalLink, MessageCircle, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { copySummary, shareWhatsApp } from "@/components/ShareMenu";
import type { Bill } from "@/lib/types";

const item = "flex min-h-11 w-full items-center gap-2.5 px-4 text-left text-[14px] hover:bg-paper";

/** The ⋯ menu on each row of the bill list: open, edit, share, delete. */
export function RowActions({ bill }: { bill: Bill }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const canEdit = bill.status === "analyzed" || bill.status === "needs_review";

  async function remove() {
    if (!confirm("Delete this bill and its file? This cannot be undone.")) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.storage.from("bills").remove([bill.file_path]);
    await supabase.from("bills").delete().eq("id", bill.id);
    setOpen(false);
    setBusy(false);
    router.refresh();
  }

  return (
    <div className="absolute right-1.5 top-1/2 z-10 -translate-y-1/2 md:right-3">
      <button
        aria-label="Bill options"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 w-10 items-center justify-center rounded-full text-mute transition hover:bg-paper hover:text-ink"
      >
        <MoreVertical size={18} />
      </button>
      {open && (
        <>
          <button aria-label="Close menu" className="fixed inset-0 z-30 cursor-default" onClick={() => setOpen(false)} />
          <div role="menu" className="absolute right-0 top-full z-40 mt-1 w-56 overflow-hidden rounded-2xl border border-line bg-white py-1.5 shadow-lg">
            <Link role="menuitem" href={`/bills/${bill.id}`} className={item}>
              <ExternalLink size={16} className="text-brand" /> Open
            </Link>
            {canEdit && (
              <Link role="menuitem" href={`/bills/${bill.id}?edit=1`} className={item}>
                <Pencil size={16} className="text-brand" /> Edit details
              </Link>
            )}
            {canEdit && (
              <>
                <button
                  role="menuitem"
                  className={item}
                  onClick={() => {
                    shareWhatsApp(bill);
                    setOpen(false);
                  }}
                >
                  <MessageCircle size={16} className="text-brand" /> Send on WhatsApp
                </button>
                <button
                  role="menuitem"
                  className={item}
                  onClick={async () => {
                    await copySummary(bill);
                    setOpen(false);
                  }}
                >
                  <Copy size={16} className="text-brand" /> Copy summary
                </button>
              </>
            )}
            <button role="menuitem" className={`${item} text-err`} onClick={remove} disabled={busy}>
              <Trash2 size={16} /> {busy ? "Deleting…" : "Delete"}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
