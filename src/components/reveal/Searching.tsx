"use client";
import { useEffect, useState } from "react";

const CHIPS = ["gym arc", "read 24 books", "learn guitar", "stop doomscrolling", "save 1 lakh", "wake up at 6", "learn to cook", "run a 10k", "drink more water", "call mom more", "learn spanish", "sleep by 11"];

export function Searching({ mine, count, onDone }: { mine: string; count: number; onDone: () => void }) {
  const [pct, setPct] = useState(0);
  const [hi, setHi] = useState(0);
  const reduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ms = reduced ? 800 : 3000;

  useEffect(() => {
    const t0 = performance.now();
    const tick = setInterval(() => {
      const p = Math.min(100, ((performance.now() - t0) / ms) * 100);
      setPct(p);
      setHi(Math.floor(p / 9));
      if (p >= 100) { clearInterval(tick); setTimeout(onDone, 250); }
    }, 60);
    return () => clearInterval(tick);
  }, [ms, onDone]);

  const chips = [...CHIPS.slice(0, 6), mine];
  return (
    <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col justify-center gap-6 overflow-x-clip px-4 py-8">
      <h1 className="display text-[clamp(48px,15vw,72px)]">Finding your <span className="hl">twin…</span></h1>
      <div className="space-y-2" aria-hidden>
        {chips.map((c, i) => {
          const on = pct > 85 ? i === chips.length - 1 : i === hi % (chips.length - 1);
          return (
            <div key={i} className={`rounded-[12px] px-4 py-3 text-[16px] font-bold transition-opacity duration-300 ${on ? "bg-lime text-bg opacity-100" : "bg-surface text-muted opacity-50"}`}
              style={{ transform: `rotate(${i % 2 ? 1 : -1}deg)` }}>{c}</div>
          );
        })}
      </div>
      <div>
        <div className="h-3 overflow-hidden rounded-full bg-surface"><div className="h-full bg-lime" style={{ width: `${pct}%` }} /></div>
        <p className="mt-2 text-sm text-muted" role="status">scanning {count ? count.toLocaleString("en-IN") : "all the"} resolutions · {Math.round(pct)}%</p>
      </div>
      <p className="text-muted text-sm">takes 3 seconds. dramatic on purpose.</p>
    </main>
  );
}
