"use client";
import { useRef } from "react";

export function OtpInput({ value, onChange, onComplete, invalid }: { value: string; onChange: (v: string) => void; onComplete: (v: string) => void; invalid?: boolean }) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const set = (digits: string, from = 0) => {
    const next = (value.slice(0, from) + digits).replace(/\D/g, "").slice(0, 6);
    onChange(next);
    refs.current[Math.min(next.length, 5)]?.focus();
    if (next.length === 6) onComplete(next);
  };
  return (
    <div className="flex gap-2" role="group" aria-label="6-digit code">
      {Array.from({ length: 6 }, (_, i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          value={value[i] ?? ""}
          inputMode="numeric"
          autoComplete={i === 0 ? "one-time-code" : "off"}
          maxLength={6}
          aria-label={`Digit ${i + 1}`}
          onFocus={(e) => e.target.select()}
          onChange={(e) => set(e.target.value.replace(/\D/g, ""), i)}
          onPaste={(e) => { e.preventDefault(); set(e.clipboardData.getData("text"), 0); }}
          onKeyDown={(e) => { if (e.key === "Backspace" && !value[i] && i > 0) { onChange(value.slice(0, i - 1)); refs.current[i - 1]?.focus(); } }}
          className={`min-w-0 flex-1 h-16 rounded-[14px] bg-surface text-center display text-[32px] text-text outline-none border-2 ${invalid ? "border-danger" : value.length === i ? "border-lime" : "border-border2"}`}
        />
      ))}
    </div>
  );
}
