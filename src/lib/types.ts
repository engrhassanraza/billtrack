export type Utility = "electricity" | "gas" | "water" | "internet";

export type BillStatus = "uploaded" | "processing" | "analyzed" | "needs_review" | "failed";

export interface LineItem {
  label: string;
  amount: number;
  kind: "energy" | "tax" | "tariff" | "surcharge" | "fee" | "other";
}

export interface Anomaly {
  code: string;
  severity: "info" | "warning";
  message: string;
}

export interface Verification {
  line_items_sum: number | null;
  total_amount: number | null;
  difference: number | null;
  total_matches: boolean | null;
  tariff_status: "unverified" | "verified";
  notes: string[];
}

export interface Bill {
  id: string;
  user_id: string;
  utility: Utility;
  file_path: string;
  file_name: string;
  status: BillStatus;
  error: string | null;
  provider: string | null;
  billing_month: string | null;
  due_date: string | null;
  units: number | null;
  unit_label: string | null;
  total_amount: number | null;
  currency: string | null;
  line_items: LineItem[];
  verification: Verification | null;
  anomalies: Anomaly[];
  insights: string[];
  created_at: string;
}

export const UTILITY_LABEL: Record<Utility, string> = {
  electricity: "Electricity",
  gas: "Gas",
  water: "Water",
  internet: "Internet",
};
