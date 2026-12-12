"use client";
import { useEffect, useState } from "react";

// Real numbers only. Below EARLY we say we're early instead of showing a tiny count.
const EARLY = 25;
const fmt = (n: number) => (n >= 1000 ? `${(Math.floor(n / 100) / 10).toString().replace(/\.0$/, "")}k` : n.toLocaleString("en-IN"));

export function LiveCount({ suffix = "resolutions already registered" }: { suffix?: string }) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => { fetch("/api/stats").then((r) => r.json()).then((j) => setN(j.count)).catch(() => {}); }, []);
  if (!n) return null;
  if (n < EARLY) return <p className="text-muted text-[15px]">You&rsquo;re early. <b className="text-lime">Twins get better with every resolution.</b></p>;
  return <p className="text-muted text-[15px]"><b className="text-lime">{fmt(n)}{n >= 1000 ? "+" : ""}</b> {suffix}</p>;
}
