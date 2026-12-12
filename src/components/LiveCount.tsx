"use client";
import { useEffect, useState } from "react";

export function LiveCount({ suffix = "resolutions locked in" }: { suffix?: string }) {
  const [n, setN] = useState<number | null>(null);
  useEffect(() => { fetch("/api/stats").then((r) => r.json()).then((j) => setN(j.count)).catch(() => {}); }, []);
  if (!n) return null;
  return <p className="text-muted text-[15px]"><b className="text-lime">{n.toLocaleString("en-IN")}</b> {n === 1 ? suffix.replace(/^resolutions/, "resolution") : suffix}</p>;
}
