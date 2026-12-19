"use client";

import { FileSpreadsheet } from "lucide-react";
import { billsToCsv, downloadText } from "@/lib/bill-share";
import type { Bill } from "@/lib/types";

/** Download every bill as a spreadsheet (opens in Excel / Google Sheets). */
export function ExportCsv({ bills }: { bills: Bill[] }) {
  return (
    <button
      className="btn btn-ghost"
      onClick={() => downloadText(`billtrack-report-${new Date().toISOString().slice(0, 10)}.csv`, billsToCsv(bills))}
    >
      <FileSpreadsheet size={17} /> Download report
    </button>
  );
}
