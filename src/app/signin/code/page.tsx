"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Logo, Sticker } from "@/components/ui";
import { OtpInput } from "@/components/auth/OtpInput";

export const metadata = { robots: { index: false, follow: false } };

const mask = (e: string) => e.replace(/^(.).*(@.*)$/, (_, a, b) => `${a}•••${b}`);

export default function Code() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [bad, setBad] = useState(false);
  const [msg, setMsg] = useState("");
  const [wait, setWait] = useState(30);

  useEffect(() => {
    const e = sessionStorage.getItem("rt_email");
    if (!e) router.replace("/signin"); else setEmail(e);
  }, [router]);
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  async function verify(token: string) {
    setMsg(""); setBad(false);
    const r = await fetch("/api/otp/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, token }) });
    if (r.ok) { router.replace("/auth/continue"); return; }
    setBad(true); setCode("");
    setMsg(r.status === 429 ? "Too many tries. Wait a bit." : "That code didn't work. Check and retry.");
  }

  async function resend() {
    const r = await fetch("/api/otp/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
    setMsg(r.ok ? "New code sent." : r.status === 503 ? "Codes are busy. Open in Chrome/Safari and use Google." : "Couldn't resend yet.");
    if (r.ok) setWait(30);
  }

  return (
    <main className="mx-auto max-w-[440px] px-4 pt-6 pb-[calc(32px+env(safe-area-inset-bottom))] space-y-5">
      <Logo />
      <h1 className="display text-[clamp(48px,15vw,72px)]">Check your <span className="hl">inbox.</span></h1>
      <p className="text-muted text-[17px]">We sent a 6-digit code to <b className="text-text">{email && mask(email)}</b>.</p>
      <OtpInput value={code} onChange={setCode} onComplete={verify} invalid={bad} />
      <Sticker tone="white" rot={2}>pasting works. so does autofill.</Sticker>
      {msg && <p className={`text-sm ${bad ? "text-danger" : "text-muted"}`} role="status">{msg}</p>}
      <div className="flex items-center justify-between text-[15px]">
        <button onClick={resend} disabled={wait > 0} className="min-h-11 font-bold disabled:text-muted">{wait > 0 ? `Resend code in ${wait}s` : "Resend code"}</button>
        <Link href="/signin" className="min-h-11 inline-flex items-center underline underline-offset-4 text-muted">wrong email?</Link>
      </div>
    </main>
  );
}
