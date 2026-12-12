"use client";
import { useEffect, useRef, type ReactNode } from "react";

/** Fades/slides content in as it scrolls into view. Content below the fold is hidden only after hydration, so
 *  nothing is ever invisible without JS, above the fold, or with reduced motion.
 *  `plain`: don't fade the wrapper, only hold child animations (cards, badges) until visible. */
export function Reveal({ children, delay = 0, plain, as = "div", className }: { children: ReactNode; delay?: number; plain?: boolean; as?: "div" | "span"; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.95) return; // already on screen: let it play normally
    el.dataset.s = "hide";
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.dataset.s = "in"; io.disconnect(); }
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const Tag = as as "div";
  return <Tag ref={ref as React.RefObject<HTMLDivElement>} className={`rv ${as === "span" ? "inline-block " : ""}${className ?? ""}`} data-plain={plain ? "" : undefined} style={{ ["--d" as string]: `${delay}ms` }}>{children}</Tag>;
}
