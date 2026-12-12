import Link from "next/link";
import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from "react";
import { CountUp } from "@/components/CountUp";

const cx = (...a: (string | false | undefined)[]) => a.filter(Boolean).join(" ");

export function Logo() {
  return (
    <Link href="/" aria-label="Resolution Twin, home" className="inline-flex min-h-11 items-center gap-2 font-bold text-[15px]">
      <span aria-hidden className="inline-flex size-[26px] items-center justify-center rounded-[7px] bg-bg font-display text-[13px] leading-none"><span className="text-lime">R</span><span className="text-text rotate-[7deg]">T</span></span>
      resolution/twin
    </Link>
  );
}

type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "light" | "danger" };
export function Button({ variant = "primary", className, children, ...p }: BtnProps) {
  const v = {
    primary: "bg-lime text-bg h-[58px] rounded-[14px] font-display uppercase text-[22px] w-full",
    secondary: "border-2 border-text text-text min-h-11 rounded-[14px] font-bold text-[16px] px-5",
    light: "bg-text text-bg min-h-11 rounded-[14px] font-bold text-[16px] px-5",
    danger: "border-2 border-danger text-danger min-h-11 rounded-[14px] font-bold text-[16px] px-5",
  }[variant];
  return (
    <button {...p} className={cx("inline-flex items-center justify-center gap-2 disabled:opacity-50 active:translate-y-px", v, className)}>
      {children}
    </button>
  );
}

export function Sticker({ children, tone = "white", rot = -2, className, pop }: { children: ReactNode; tone?: "white" | "outline" | "lime" | "black"; rot?: number; className?: string; pop?: number }) {
  const t = {
    white: "bg-text text-bg",
    outline: "border-2 border-lime text-lime rounded-full",
    lime: "bg-lime text-bg",
    black: "bg-bg text-text",
  }[tone];
  return (
    <span className={cx("inline-block px-3 py-1.5 text-[13px] font-bold", t, pop !== undefined && "slap", className)} style={{ transform: `rotate(${rot}deg)`, "--r": `${rot}deg`, ...(pop !== undefined ? { animationDelay: `${pop}ms` } : {}) } as CSSProperties}>
      {children}
    </span>
  );
}

export function ResolutionCard({ kind = "you", name, meta, children, rot = -1.5, className, delay, float }: { kind?: "you" | "twin" | "weak"; name?: string; meta?: string; children: ReactNode; rot?: number; className?: string; delay?: number; float?: boolean }) {
  const k = {
    you: "bg-text text-bg",
    twin: "bg-lime text-bg",
    weak: "border-2 border-dashed border-lime text-text",
  }[kind];
  return (
    <div className={cx("rounded-[18px] p-[18px]", k, delay !== undefined && "card-in", delay !== undefined && float && "bob", className)} style={{ transform: `rotate(${rot}deg)`, "--r": `${rot}deg`, "--d": `${delay ?? 0}ms` } as CSSProperties}>
      {(name || meta) && (
        <p className="text-[12px] font-bold uppercase tracking-[.08em] opacity-70 mb-2">
          {name}{meta ? ` · ${meta}` : ""}
        </p>
      )}
      <p className="display text-[28px] leading-[.95]">{children}</p>
    </div>
  );
}

export function MatchBadge({ pct, label = "MATCH", dashed, className, delay }: { pct: number; label?: string; dashed?: boolean; className?: string; delay?: number }) {
  return (
    <div className={cx("size-24 rounded-full bg-bg text-lime grid place-content-center text-center", dashed ? "border-[3px] border-dashed border-lime" : "border-[3px] border-lime", delay !== undefined && "badge-pop", className)} style={{ transform: "rotate(12deg)", "--r": "12deg", "--d": `${delay ?? 0}ms` } as CSSProperties}>
      <span className="display text-[32px] leading-none">{delay !== undefined ? <CountUp to={pct} delay={delay + 250} /> : pct}%</span>
      <span className="text-[10px] font-bold tracking-[.08em]">{label}</span>
    </div>
  );
}

export function Marquee({ items }: { items: string[] }) {
  const row = items.map((t) => `· ${t} `).join("");
  return (
    <div className="-mx-4 overflow-hidden" aria-hidden>
      <div className="bg-lime text-bg py-2 -rotate-2 w-[110%] -ml-[5%] overflow-hidden">
        <div className="marquee-track display text-[18px] whitespace-nowrap">
          <span className="pr-4">{row}</span><span className="pr-4">{row}</span>
        </div>
      </div>
    </div>
  );
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-black/70" onClick={onClose}>
      <div role="dialog" aria-modal className="w-full max-h-[92dvh] overflow-y-auto bg-surface rounded-t-[26px] border-t-2 border-lime p-5 pb-[calc(20px+env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-border2" />
        {children}
      </div>
    </div>
  );
}
