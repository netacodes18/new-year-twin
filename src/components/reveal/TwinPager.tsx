"use client";
import { useState } from "react";
import { RevealView } from "./RevealView";
import { Holding } from "./Holding";
import type { MyResolution } from "@/lib/match/view";

const short = (s: string) => (s.length > 13 ? s.slice(0, 12).trimEnd() + "…" : s);

/** After the reveal: one twin per resolution. With several resolutions, chips along the top switch between them. */
export function TwinPager({ items, myName, count, initial }: { items: MyResolution[]; myName: string; count: number; initial: string }) {
  const [i, setI] = useState(0);
  const cur = items[i] ?? items[0];
  return (
    <div>
      {items.length > 1 && (
        <nav aria-label="Your resolutions" className="mx-auto flex max-w-[440px] gap-2 overflow-x-auto px-4 pt-4 pb-1 [scrollbar-width:none]">
          {items.map((r, n) => {
            const on = n === i, news = !!r.view && (r.view.fresh || !!r.view.upgrade);
            return (
              <button key={r.id} onClick={() => setI(n)} aria-pressed={on}
                className={`relative min-h-11 shrink-0 rounded-full border-2 px-3 text-[14px] font-bold ${on ? "bg-lime text-bg border-lime" : "border-border2 text-text"}`}>
                {n + 1} · {short(r.body)}
                {news && !on && <span aria-label="new" className="absolute -right-0.5 -top-0.5 size-3 rounded-full bg-lime ring-2 ring-bg" />}
              </button>
            );
          })}
        </nav>
      )}
      {cur.view
        ? <RevealView key={cur.id} view={cur.view} resolutionId={cur.id} mine={cur.body} myName={myName} count={count} initial={initial} />
        : <Holding key={cur.id} alone={cur.status === "approved"} />}
    </div>
  );
}
