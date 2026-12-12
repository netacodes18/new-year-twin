"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Button, Logo, Marquee, MatchBadge, ResolutionCard, Sticker } from "@/components/ui";
import { DownloadIcon, DownloadSheet } from "@/components/share/DownloadSheet";
import { Searching } from "./Searching";
import { Confetti } from "./Confetti";
import type { MatchView } from "@/lib/match/view";

const PAIR_CAP = 5;

export function RevealView({ view, resolutionId, mine, myName, count, initial }: { view: MatchView; resolutionId: string; mine: string; myName: string; count: number; initial: string }) {
  const [searching, setSearching] = useState(view.fresh);
  const [dl, setDl] = useState(false);
  const [v] = useState(Date.now());
  const [sent, setSent] = useState(view.nudges.sent);
  const [nudgeErr, setNudgeErr] = useState("");
  const done = useCallback(() => setSearching(false), []);
  const { twin, score, weak, upgrade, nudges } = view;

  useEffect(() => { if (!searching) fetch("/api/me/seen", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ resolutionId }) }).catch(() => {}); }, [searching, resolutionId]);
  if (searching) return <Searching mine={mine} count={count} onDone={done} />;

  const share = async () => {
    if (navigator.share) await navigator.share({ title: "Resolution Twin", text: "I found my 2027 resolution twin.", url: location.origin }).catch(() => {});
    else setDl(true);
  };
  async function nudge() {
    setNudgeErr("");
    const r = await fetch("/api/nudge", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ resolutionId }) });
    const j = await r.json().catch(() => ({}));
    if (r.ok) setSent(j.sent); else setNudgeErr(j.error === "limit" ? "That's enough nudges for now." : "Couldn't nudge. Try again.");
  }

  const nudgeNote = nudges.received > 0
    ? `${nudges.twinNudgedMe ? `${twin.name} nudged you` : "Someone nudged you"} · ${nudges.received} nudge${nudges.received > 1 ? "s" : ""}`
    : "";
  const kind = weak ? "weak" : "twin";
  const headline = upgrade ? <>Upgraded. <span className="text-lime">{upgrade.prevScore} → {score}%</span></> : weak ? <>Close <span className="hl">enough.</span></> : <span className="text-lime">Twinned.</span>;

  return (
    <main className="mx-auto max-w-[440px] overflow-x-clip px-4 pt-6 pb-[calc(40px+env(safe-area-inset-bottom))] space-y-6">
      <header className="flex items-center justify-between">
        <Logo />
        <Link href="/me/settings" aria-label="Your stuff" className="grid size-11 place-content-center rounded-full bg-lime text-bg font-bold">{initial}</Link>
      </header>
      {upgrade && <Marquee items={["new twin unlocked", "new twin unlocked", "new twin unlocked"]} />}
      <h1 className="display text-[clamp(52px,16vw,80px)]">{headline}</h1>
      {weak && !upgrade && <p className="text-[18px]">Nobody wrote exactly your thing <b>(yet)</b>.</p>}

      {upgrade?.prevTwin && (
        <div className="opacity-40" aria-label="Your previous twin">
          <ResolutionCard kind="weak" rot={-1} name={upgrade.prevTwin.name} meta={upgrade.prevTwin.meta}><s>{upgrade.prevTwin.body}</s></ResolutionCard>
        </div>
      )}

      <div className="relative space-y-4 pr-10">
        <ResolutionCard name={myName || "you"} rot={-1.5} delay={0}>{mine}</ResolutionCard>
        <ResolutionCard kind={kind} name={twin.name} meta={twin.meta} rot={1.5} delay={350} float>{twin.body}</ResolutionCard>
        <MatchBadge pct={score} dashed={weak} label={weak ? "SO FAR" : "MATCH"} delay={800} className="absolute -right-2 top-1/2 -translate-y-1/2" />
        {!weak && <Confetti delay={1000} />}
      </div>

      {weak ? (
        <div className="space-y-3">
          {view.similar > 0 && <Sticker tone="lime" rot={-2}>you&rsquo;re 1 of {view.similar + 1} people with a similar resolution</Sticker>}
          <p className="text-muted text-[15px]">Closest twin so far. If someone closer joins, your twin upgrades here on its own. No email needed.</p>
        </div>
      ) : upgrade ? (
        <p className="text-muted text-[15px]">Your old twin isn&rsquo;t told. They just keep their own match.</p>
      ) : null}

      {nudgeNote && <Sticker tone="outline" rot={2}><span aria-hidden>💪</span> {nudgeNote}</Sticker>}

      <div className="space-y-3">
        <Button onClick={share}>{weak ? "Share anyway →" : upgrade ? "Post the new card →" : "Post to story →"}</Button>
        <Button variant="light" onClick={() => setDl(true)} className="w-full"><DownloadIcon />Download card</Button>
        <Button variant="secondary" onClick={nudge} disabled={sent >= PAIR_CAP} className="w-full">
          <span aria-hidden>💪</span> {sent >= PAIR_CAP ? "Nudged" : nudges.twinNudgedMe ? "Nudge back" : sent > 0 ? `Nudge again (${sent})` : "Nudge your twin"}
        </Button>
        {nudgeErr && <p className="text-danger text-sm" role="alert">{nudgeErr}</p>}
      </div>
      <DownloadSheet open={dl} onClose={() => setDl(false)} version={`${score}-${v}`} resolutionId={resolutionId} />
    </main>
  );
}
