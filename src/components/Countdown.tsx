"use client";
import { useEffect, useState } from "react";
import { REVEAL_AT } from "@/lib/config";

const pad = (n: number) => String(n).padStart(2, "0");

export function Countdown() {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = now === null ? null : Math.max(0, REVEAL_AT.getTime() - now);
  const s = left === null ? null : Math.floor(left / 1000);
  const parts = [
    ["days", s === null ? "--" : pad(Math.floor(s! / 86400))],
    ["hrs", s === null ? "--" : pad(Math.floor((s! % 86400) / 3600))],
    ["min", s === null ? "--" : pad(Math.floor((s! % 3600) / 60))],
    ["sec", s === null ? "--" : pad(s! % 60)],
  ];
  return (
    <div className="grid grid-cols-4 gap-2" role="timer" aria-label="Time until the reveal">
      {parts.map(([l, v], i) => (
        <div key={l} className="rounded-[14px] bg-surface border-2 border-border2 py-3 text-center">
          <div className={`display text-[clamp(32px,10vw,44px)] ${i === 3 ? "text-lime" : ""}`}>{v}</div>
          <div className="text-[11px] font-bold uppercase tracking-[.08em] text-muted">{l}</div>
        </div>
      ))}
    </div>
  );
}
