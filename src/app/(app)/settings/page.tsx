import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/profile";
import { PageHeader } from "@/components/PageHeader";
import { SettingsForm } from "@/components/SettingsForm";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/settings");
  const p = await getProfile(supabase, user);

  return (
    <>
      <PageHeader eyebrow="Account" title="Settings" subtitle="Your name, photo, email and password." />
      <SettingsForm userId={user.id} name={user.user_metadata?.full_name ?? ""} email={p.email} initials={p.initials} avatarUrl={p.avatarUrl} />
    </>
  );
}
