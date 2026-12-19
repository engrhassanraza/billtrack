import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";
import { getProfile } from "@/lib/profile";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { email, name, initials, avatarUrl } = await getProfile(supabase, user);

  return (
    <AppShell name={name} email={email} initials={initials} avatarUrl={avatarUrl}>
      {children}
    </AppShell>
  );
}
