import type { Metadata } from "next";
import { AuthScreen } from "@/components/AuthScreen";
import { safeNext } from "@/lib/next-path";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <AuthScreen mode="signin" next={safeNext(next)} />;
}
