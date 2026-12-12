"use client";
import { useEffect, useRef } from "react";

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string; reset: (id?: string) => void } } }

/** Invisible-by-default Cloudflare Turnstile (only shows UI if it needs an interaction). No-op without a site key. */
export function Turnstile({ onToken, resetKey }: { onToken: (t: string) => void; resetKey?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useRef<string>(undefined);
  const site = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!site) return;
    const mount = () => {
      if (!ref.current || !window.turnstile || id.current) return;
      id.current = window.turnstile.render(ref.current, { sitekey: site, appearance: "interaction-only", callback: onToken });
    };
    if (window.turnstile) return mount();
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = mount;
    document.head.appendChild(s);
  }, [site, onToken]);

  useEffect(() => { if (resetKey) window.turnstile?.reset(id.current); }, [resetKey]);
  return <div ref={ref} />;
}
