import { Assistant } from "@/components/Assistant";
import { createClient } from "@/lib/supabase/server";
import { monthLabel } from "@/lib/format";
import { UTILITY_LABEL, type Utility } from "@/lib/types";

export const metadata = { title: "Assistant" };

export default async function AssistantPage({ searchParams }: { searchParams: Promise<{ bill?: string }> }) {
  const { bill } = await searchParams;
  const billId = bill && /^[0-9a-f-]{36}$/i.test(bill) ? bill : undefined;

  let billLabel: string | undefined;
  if (billId) {
    const supabase = await createClient();
    const { data } = await supabase.from("bills").select("utility,billing_month").eq("id", billId).single();
    if (data) {
      billLabel = `${UTILITY_LABEL[data.utility as Utility]}${data.billing_month ? " · " + monthLabel(data.billing_month) : ""}`;
    }
  }
  return <Assistant billId={billId} billLabel={billLabel} />;
}
