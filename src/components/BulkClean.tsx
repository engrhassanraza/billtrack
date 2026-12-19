"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Bill } from "@/lib/types";

/** One click to remove every bill that failed or never finished analyzing. */
export function BulkClean({ bills }: { bills: Bill[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const stale = bills.filter((b) => b.status === "failed" || b.status === "uploaded");
  if (stale.length === 0) return null;

  async function clean() {
    if (!confirm(`Delete ${stale.length} failed or unfinished bill${stale.length > 1 ? "s" : ""} and their files? This cannot be undone.`)) return;
    setBusy(true);
    const supabase = createClient();
    await supabase.storage.from("bills").remove(stale.map((b) => b.file_path));
    await supabase.from("bills").delete().in("id", stale.map((b) => b.id));
    setBusy(false);
    router.refresh();
  }

  return (
    <button className="btn btn-ghost text-err" onClick={clean} disabled={busy}>
      {busy ? <Loader2 size={17} className="animate-spin" /> : <Trash2 size={17} />} Delete {stale.length} failed
    </button>
  );
}
