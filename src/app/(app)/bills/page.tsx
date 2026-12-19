import Link from "next/link";
import { Plus, ReceiptText } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { BillTable } from "@/components/BillTable";
import { PageHeader } from "@/components/PageHeader";
import { ExportCsv } from "@/components/ExportCsv";
import { BulkClean } from "@/components/BulkClean";
import type { Bill } from "@/lib/types";

export const metadata = { title: "Bills" };

export default async function BillsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("bills").select("*").order("created_at", { ascending: false });
  const bills = (data ?? []) as Bill[];

  return (
    <>
      <PageHeader
        eyebrow="Library"
        title="Bills"
        subtitle={bills.length ? `${bills.length} uploaded, newest first.` : "Every bill you upload is kept here."}
        action={
          <div className="flex flex-wrap gap-2">
            <BulkClean bills={bills} />
            {bills.length > 0 && <ExportCsv bills={bills} />}
            <Link href="/upload" className="btn btn-primary hidden lg:inline-flex">
              <Plus size={18} strokeWidth={2.4} /> Upload a bill
            </Link>
          </div>
        }
      />
      {bills.length === 0 ? (
        <div className="panel mx-auto flex max-w-xl flex-col items-center gap-3 border-dashed px-6 py-14 text-center">
          <ReceiptText size={30} className="text-mute" />
          <p className="text-[15px] font-semibold">No bills yet</p>
          <p className="text-[14px] text-mute">Upload a bill to see it listed here with its charges and status.</p>
          <Link href="/upload" className="btn btn-primary mt-1">
            Upload a bill
          </Link>
        </div>
      ) : (
        <BillTable bills={bills} />
      )}
    </>
  );
}
