import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cardDataFor } from "@/lib/cards/data";
import { DraftBox } from "@/components/landing/DraftBox";
import { LiveCount } from "@/components/LiveCount";
import { Logo, MatchBadge, ResolutionCard, Sticker } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const img = `/api/og?t=${encodeURIComponent(token)}`;
  return {
    title: "Find your 2027 resolution twin",
    description: "Write your 2027 resolution. On 31.12 at 9 PM IST, meet the stranger who wrote the same thing.",
    robots: { index: false },
    openGraph: { images: [{ url: img, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", images: [img] },
  };
}

async function Content({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const d = /^[a-f0-9]{24}$/.test(token) ? await cardDataFor({ token }) : null;
  if (!d) notFound();
  const who = (d.mine.name || "someone").toUpperCase();
  const t = d.twin;

  return (
    <>
      {t ? (
        <>
          <h1 className="display text-[clamp(48px,15vw,76px)]">
            {t.weak ? <>{who}&rsquo;S closest 2027 <span className="hl">twin.</span></> : <>{who} found a 2027 <span className="hl">twin.</span></>}
          </h1>
          <div className="relative space-y-4 pr-10">
            <ResolutionCard name={d.mine.name || "someone"} rot={-1.5} delay={0}>{d.mine.body}</ResolutionCard>
            <ResolutionCard kind={t.weak ? "weak" : "twin"} name={t.name || "their twin"} rot={1.5} delay={350} float>{t.body}</ResolutionCard>
            <MatchBadge pct={t.score} dashed={t.weak} label={t.weak ? "SO FAR" : "MATCH"} delay={800} className="absolute -right-2 top-1/2 -translate-y-1/2" />
          </div>
        </>
      ) : (
        <>
          <h1 className="display text-[clamp(48px,15vw,76px)]">{who} locked in a 2027 <span className="hl">resolution.</span></h1>
          <ResolutionCard name={d.mine.name || "someone"} rot={-1.5}>{d.mine.body}</ResolutionCard>
          <Sticker tone="white" rot={-2}>TWINS DROP 31.12 · 9PM</Sticker>
        </>
      )}

      <section className="rounded-[22px] bg-lime p-5 text-bg space-y-4 -rotate-1">
        <h2 className="display text-[clamp(44px,13vw,64px)]">Your turn.</h2>
        <p className="font-medium text-[16px]">One line. 140 characters. Meet your twin.</p>
        <div className="[&_label]:!text-bg [&_textarea]:!bg-bg [&_textarea]:!text-text [&_button]:!bg-bg [&_button]:!text-lime [&_span]:!text-text/60">
          <DraftBox buttonLabel="Find my twin →" />
        </div>
      </section>
      <LiveCount />
      <p className="text-muted text-[14px]">Only first names and cities are ever shown. No chat, no DMs.</p>
    </>
  );
}

export default function Share({ params }: { params: Promise<{ token: string }> }) {
  return (
    <main className="mx-auto max-w-[440px] overflow-x-clip px-4 pt-6 pb-[calc(40px+env(safe-area-inset-bottom))] space-y-6">
      <header className="flex items-center justify-between"><Logo /><Link href="/" className="min-h-11 inline-flex items-center text-sm text-muted underline underline-offset-4">what is this?</Link></header>
      <Suspense><Content params={params} /></Suspense>
      <SiteFooter />
    </main>
  );
}
