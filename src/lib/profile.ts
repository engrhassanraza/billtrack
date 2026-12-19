import type { SupabaseClient, User } from "@supabase/supabase-js";

/** Name, initials and a short-lived signed URL for the profile photo (kept in the private bills bucket). */
export async function getProfile(supabase: SupabaseClient, user: User) {
  const email = user.email ?? "";
  const name: string = user.user_metadata?.full_name || email.split("@")[0] || "Account";
  const initials =
    name
      .split(/[\s._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s: string) => s[0]!.toUpperCase())
      .join("") || "U";

  let avatarUrl: string | null = null;
  const path = user.user_metadata?.avatar_path as string | undefined;
  if (path && path.startsWith(`${user.id}/`)) {
    const { data } = await supabase.storage.from("bills").createSignedUrl(path, 3600);
    avatarUrl = data?.signedUrl ?? null;
  }
  return { email, name, initials, avatarUrl };
}
