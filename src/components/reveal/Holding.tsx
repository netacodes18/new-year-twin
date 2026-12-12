"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Logo } from "@/components/ui";

/** Shown after the reveal time while a user's match isn't there yet (job still running, or nobody else in their pool). */
export function Holding({ alone }: { alone: boolean }) {
  const router = useRouter();
  useEffect(() => { const t = setInterval(() => router.refresh(), 10000); return () => clearInterval(t); }, [router]);
  return (
    <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col justify-center gap-5 px-4 py-8">
      <Logo />
      <h1 className="display text-[clamp(48px,15vw,72px)]">{alone ? <>Nobody <span className="hl">yet.</span></> : <>Matching <span className="hl">now…</span></>}</h1>
      <p className="text-muted text-[17px]">{alone ? "You're early. As soon as someone close to your resolution joins, your twin shows up right here." : "The reveal is running. This page updates on its own."}</p>
    </main>
  );
}
