import { Suspense } from "react";
import { headers } from "next/headers";
import { SignInClient } from "@/components/auth/SignInClient";
import { isInAppBrowser } from "@/lib/auth/inapp-browser";

export const metadata = { title: "Sign in — Resolution Twin", robots: { index: false, follow: false } };

async function Content({ searchParams }: { searchParams: Promise<{ d?: string; error?: string }> }) {
  const sp = await searchParams;
  const inApp = isInAppBrowser((await headers()).get("user-agent"));
  return <SignInClient inApp={inApp} initialDraft={sp.d?.slice(0, 140)} authError={sp.error === "auth"} />;
}

export default function SignIn({ searchParams }: { searchParams: Promise<{ d?: string; error?: string }> }) {
  return (
    <Suspense fallback={<main className="min-h-dvh" />}>
      <Content searchParams={searchParams} />
    </Suspense>
  );
}
