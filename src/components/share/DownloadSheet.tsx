"use client";
import { useState } from "react";
import { Button, Sheet } from "@/components/ui";
import { isInAppBrowser } from "@/lib/auth/inapp-browser";

const FORMATS = [
  { id: "story", label: "Story 9:16", ratio: "9 / 16" },
  { id: "post", label: "Post 4:5", ratio: "4 / 5" },
  { id: "square", label: "Square 1:1", ratio: "1 / 1" },
] as const;

export const DownloadIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16" /></svg>
);

export function DownloadSheet({ open, onClose, version, resolutionId, options }: { open: boolean; onClose: () => void; version?: string | number; resolutionId?: string; options?: { id: string; label: string }[] }) {
  const [pick, setPick] = useState<string | undefined>(undefined);
  const rid = pick ?? resolutionId ?? options?.[0]?.id;
  const [fmt, setFmt] = useState<(typeof FORMATS)[number]["id"]>("story");
  const [busy, setBusy] = useState(false);
  const [fullImg, setFullImg] = useState(false);
  const cur = FORMATS.find((f) => f.id === fmt)!;
  const qs = new URLSearchParams({ ...(rid ? { r: rid } : {}), ...(version ? { v: String(version) } : {}) }).toString();
  const src = `/api/card/${fmt}${qs ? `?${qs}` : ""}`;
  const filename = `resolution-twin-2027-${fmt}.png`;

  async function download() {
    // In-app browsers often block downloads: show the image big so it can be long-pressed and saved.
    if (isInAppBrowser(navigator.userAgent)) { setFullImg(true); return; }
    setBusy(true);
    try {
      const blob = await (await fetch(src)).blob();
      const file = new File([blob], filename, { type: "image/png" });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] }).catch(() => {});
      } else {
        const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: filename });
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      }
    } finally { setBusy(false); }
  }

  return (
    <Sheet open={open} onClose={() => { setFullImg(false); onClose(); }}>
      <div className="space-y-4">
        <h2 className="display text-[32px]">Download your card</h2>
        {options && options.length > 1 && (
          <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]" role="radiogroup" aria-label="Which resolution">
            {options.map((o, n) => (
              <button key={o.id} role="radio" aria-checked={rid === o.id} onClick={() => setPick(o.id)}
                className={`min-h-11 shrink-0 rounded-full border-2 px-4 text-[13px] font-bold ${rid === o.id ? "bg-text text-bg border-text" : "border-border2 text-text"}`}>{n + 1} · {o.label}</button>
            ))}
          </div>
        )}
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Format">
          {FORMATS.map((f) => (
            <button key={f.id} role="radio" aria-checked={fmt === f.id} onClick={() => setFmt(f.id)}
              className={`min-h-11 rounded-[12px] px-1 text-[13px] font-bold border-2 ${fmt === f.id ? "bg-lime text-bg border-lime" : "border-border2 text-text"}`}>
              {f.label}
            </button>
          ))}
        </div>
        <div className="mx-auto flex max-h-[46dvh] justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={fmt} src={src} alt="Your card preview" style={{ aspectRatio: cur.ratio }} className="max-h-[46dvh] max-w-full rounded-[10px] bg-bg object-contain" />
        </div>
        {fullImg ? (
          <p className="text-center text-[15px] text-lime font-bold">Long-press the image and tap Save.</p>
        ) : (
          <Button variant="primary" onClick={download} disabled={busy}>{busy ? "Preparing…" : "Download PNG"}</Button>
        )}
        {!fullImg && <p className="text-center text-muted text-[13px]">In Instagram or WhatsApp&rsquo;s browser? We&rsquo;ll show the image so you can long-press and save.</p>}
      </div>
    </Sheet>
  );
}
