import { Suspense } from "react";
import Link from "next/link";
import { Logo, Marquee, MatchBadge, ResolutionCard, Sticker } from "@/components/ui";
import { DraftBox } from "@/components/landing/DraftBox";
import { LiveCount } from "@/components/LiveCount";
import { AuthNav } from "@/components/landing/AuthNav";
import { Reveal } from "@/components/Reveal";

const EXAMPLES = ["gym arc", "read 24 books", "learn guitar", "stop doomscrolling", "save 1 lakh", "run a half marathon", "wake up at 6"];
const STEPS = [
  ["Write it", "One line. 140 characters. What do you want to do in 2027? Add up to 3."],
  ["Sign in once", "Google or an email code. Just so nobody enters twice."],
  ["Meet your twin", "31.12 at 9 PM IST, we match you with the stranger whose goal is closest to yours."],
];
const RULES = [
  ["no chat. ever.", "white", -2], ["first name + city only", "outline", 2], ["up to 3 resolutions", "lime", -1],
  ["locked at 9pm", "white", 2], ["delete anytime", "outline", -2], ["under-18s meet under-18s", "lime", 1],
] as const;
const FAQ = [
  ["How is my twin picked?", "We compare the meaning of your sentence, not the exact words. “Run a half marathon” and “get fit enough to run 10k” land close together."],
  ["What does my twin see?", "Your first name, city and age only if you choose to add them, plus your resolution. Never your email or photo. Under-18s show a first name only."],
  ["What if nobody is close?", "We say so honestly: “Close enough”. If someone closer joins later, your twin upgrades automatically."],
  ["Can I delete everything?", "Yes. Any time, from your settings or the link below. It is erased within 24 hours."],
];

const wrap = "mx-auto w-full max-w-[440px] md:max-w-[640px] lg:max-w-[1200px] px-4 lg:px-10";

export default function Home() {
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const jsonLd = [
    { "@context": "https://schema.org", "@type": "WebSite", name: "Resolution Twin", alternateName: ["ResolutionTwin", "Resolution Twin 2027"], url: `${site}/` },
    {
      "@context": "https://schema.org", "@type": "WebApplication", name: "Resolution Twin", url: site,
      description: "Write your 2027 resolution. On 31 Dec at 9 PM IST, meet the stranger whose resolution is closest to yours.",
      applicationCategory: "LifestyleApplication", operatingSystem: "Any", offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
    },
  ];
  return (
    <main className="overflow-x-clip pb-[calc(48px+env(safe-area-inset-bottom))]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className={`${wrap} flex items-center justify-between pt-6`}>
        <Logo />
        <nav className="flex items-center gap-2 lg:gap-6 text-sm">
          <a href="#how" className="hidden lg:inline-flex min-h-11 items-center text-muted hover:text-text">How it works</a>
          <Link href="/privacy" className="hidden lg:inline-flex min-h-11 items-center text-muted hover:text-text">Privacy</Link>
          <span className="hidden lg:inline-block rounded-full border-2 border-lime px-4 py-1.5 font-bold text-lime">reveal 31.12 · 9 PM IST</span>
          <Suspense fallback={<span className="inline-block min-h-11 w-16" aria-hidden />}><AuthNav /></Suspense>
        </nav>
      </header>

      <section className={`${wrap} grid gap-10 pt-8 lg:grid-cols-2 lg:items-center lg:gap-16 lg:pt-16 lg:min-h-[calc(100dvh-220px)]`}>
        <div className="space-y-5">
          <h1 className="display text-[clamp(52px,17vw,88px)] lg:text-[clamp(72px,7.4vw,104px)]">Find your resolution <span className="hl">twin.</span></h1>
          <div className="flex flex-wrap gap-2 pt-1"><Sticker rot={-2} pop={150}>no chat. no cringe.</Sticker><Sticker tone="outline" rot={2} pop={300}>1 stranger · same goal</Sticker></div>
          <p className="hidden lg:block text-muted text-[18px] max-w-[480px]">Write your 2027 resolution. On New Year&rsquo;s Eve at 9 PM IST, meet the one stranger whose goal is closest to yours.</p>
          <DraftBox />
          <LiveCount />
        </div>

        {/* example cards: two on phones (below the box), four on desktop */}
        <Reveal plain className="relative max-w-[520px] justify-self-center w-full">
          <div className="relative" aria-hidden>
            <div className="space-y-5 pr-12 lg:pr-16">
              <ResolutionCard rot={-2} delay={200} float>run a half marathon</ResolutionCard>
              <ResolutionCard kind="twin" rot={2} delay={450} float>get fit enough to run 10k</ResolutionCard>
              <ResolutionCard rot={-1} delay={700} float className="hidden lg:block">learn to cook properly</ResolutionCard>
              <ResolutionCard kind="weak" rot={1.5} delay={950} float className="hidden lg:block">stop eating out every night</ResolutionCard>
            </div>
            <MatchBadge pct={94} delay={900} className="absolute -right-2 top-[22%] lg:top-[28%] lg:!size-28" />
          </div>
        </Reveal>
      </section>

      <div className="mt-12 lg:mt-8"><Marquee items={EXAMPLES} /></div>

      <div className={`${wrap} space-y-10 pt-12`}>
        <section id="how" className="space-y-4 scroll-mt-4">
          <p className="label">how it works</p>
          <div className="grid gap-5 lg:grid-cols-3 lg:gap-8">
            {STEPS.map(([t, d], i) => (
              <Reveal key={t} delay={i * 120} className="flex gap-4 items-start">
                <span className="display text-[56px] text-lime leading-none">{i + 1}</span>
                <div><h2 className="font-bold text-[19px]">{t}</h2><p className="text-muted text-[16px]">{d}</p></div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <p className="label">the rules</p>
          <div className="flex flex-wrap gap-3">{RULES.map(([t, tone, r], i) => <Reveal as="span" key={t} delay={i * 70}><Sticker tone={tone} rot={r}>{t}</Sticker></Reveal>)}</div>
        </section>

        <section className="space-y-3">
          <p className="label">faq</p>
          <div className="grid gap-3 lg:grid-cols-2 lg:items-start">
            {FAQ.map(([q, a], i) => (
              <Reveal key={q} delay={(i % 2) * 90}>
                <details className="rounded-[14px] bg-surface border border-border2 px-4 py-3 open:border-lime">
                  <summary className="cursor-pointer min-h-11 flex items-center font-bold">{q}</summary>
                  <p className="text-muted pb-2">{a}</p>
                </details>
              </Reveal>
            ))}
          </div>
        </section>

        <footer className="space-y-4 pt-6 border-t border-border">
          <Reveal><p className="display text-[clamp(44px,14vw,64px)] lg:text-[88px]">See you at <span className="text-lime">9pm.</span></p></Reveal>
          <nav className="flex flex-wrap gap-x-5 text-sm text-muted">
            <Link href="/privacy" className="min-h-11 inline-flex items-center underline">Privacy</Link>
            <Link href="/terms" className="min-h-11 inline-flex items-center underline">Terms</Link>
            <Link href="/me/delete" className="min-h-11 inline-flex items-center underline">Delete my data</Link>
          </nav>
        </footer>
      </div>
    </main>
  );
}
