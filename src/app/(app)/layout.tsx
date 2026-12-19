import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const email = user.email ?? "";
  const name: string = user.user_metadata?.full_name || email.split("@")[0] || "Account";
  const initials =
    name
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s: string) => s[0]!.toUpperCase())
      .join("") || "U";

  return (
    <AppShell name={name} email={email} initials={initials}>
      {children}
    </AppShell>
  );
}
