import type { Metadata } from "next";
import { AuthScreen } from "@/components/AuthScreen";
import { safeNext } from "@/lib/next-path";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <AuthScreen mode="signup" next={safeNext(next)} />;
}
