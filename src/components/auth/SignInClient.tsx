"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, Logo, ResolutionCard, Sticker } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";
import { Turnstile } from "./Turnstile";
import { createClient } from "@/lib/supabase/client";
import { loadDraft, portableLink, saveDraft } from "@/lib/auth/draft";

function DraftCard({ draft }: { draft: string }) {
  if (!draft) return null;
  return (
    <div className="space-y-2">
      <ResolutionCard rot={-1.5}>{draft}</ResolutionCard>
      <Link href="/#write" className="text-muted text-sm underline underline-offset-4">edit</Link>
    </div>
  );
}

export function SignInClient({ inApp, initialDraft, authError }: { inApp: boolean; initialDraft?: string; authError?: boolean }) {
  const router = useRouter();
  const [draft, setDraft] = useState("");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [tsKey, setTsKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(authError ? "Sign-in didn't finish. Try again." : "");
  const [full, setFull] = useState(false); // OTP quota hit
  const [copied, setCopied] = useState(false);
  const onToken = useCallback((t: string) => setToken(t), []);

  useEffect(() => {
    if (initialDraft) saveDraft(initialDraft);
    setDraft(initialDraft || loadDraft());
  }, [initialDraft]);

  async function google() {
    setBusy(true);
    const { error } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${location.origin}/auth/callback`, scopes: "openid email profile" },
    });
    if (error) { setErr("Couldn't reach Google. Try again."); setBusy(false); }
  }

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr("");
    const r = await fetch("/api/otp/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, captchaToken: token || undefined }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false); setTsKey((k) => k + 1);
    if (r.ok) { sessionStorage.setItem("rt_email", email); router.push("/signin/code"); return; }
    if (j.error === "busy") setFull(true);
    else if (j.error === "rate_limited") setErr("Too many tries. Give it a few minutes.");
    else if (j.error === "bad_email") setErr("That email doesn't look right.");
    else setErr("Couldn't send the code. Try again.");
  }

  async function copy() {
    await navigator.clipboard?.writeText(portableLink(draft)).catch(() => {});
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }

  const openInBrowserTip = (
    <div className="space-y-3">
      <p className="text-muted text-[15px]">Prefer Google? Tap <b className="text-text">•••</b> → <b className="text-text">Open in browser</b>.</p>
      <Button variant="secondary" onClick={copy} className="w-full">{copied ? "Copied" : "Copy link"}</Button>
    </div>
  );

  if (full)
    return (
      <Shell>
        <Sticker tone="outline" rot={-2}>codes are busy</Sticker>
        <h1 className="display text-[clamp(48px,15vw,72px)]">Codes are <span className="hl">busy.</span></h1>
        <p className="text-muted text-[17px]">Open this page in Chrome or Safari and use Google instead. Your resolution comes with the link.</p>
        {openInBrowserTip}
      </Shell>
    );

  if (!inApp)
    return (
      <Shell>
        <h1 className="display text-[clamp(48px,15vw,72px)]">One tap and you&rsquo;re <span className="hl">in.</span></h1>
        <DraftCard draft={draft} />
        <p className="text-muted text-[15px]">We ask for your email only to stop spam and double entries. It&rsquo;s never shown to anyone.</p>
        {err && <p className="text-danger text-sm" role="alert">{err}</p>}
        <Button variant="light" onClick={google} disabled={busy} className="w-full h-[58px]">
          <span className="grid size-6 place-content-center rounded-full bg-bg text-text text-xs font-bold">G</span>Continue with Google
        </Button>
        <p className="text-muted text-[13px]">By continuing you accept the <Link href="/terms" className="underline">terms</Link> and <Link href="/privacy" className="underline">privacy</Link>. You must be 13+.</p>
      </Shell>
    );

  return (
    <Shell>
      <div className="rounded-[14px] border-2 border-dashed border-lime p-4 text-[15px]">
        Looks like you&rsquo;re in Instagram&rsquo;s browser. Google sign-in is blocked here, so we&rsquo;ll email you a code.
      </div>
      <h1 className="display text-[clamp(48px,15vw,72px)]">Get a <span className="hl">code.</span></h1>
      <form onSubmit={sendCode} className="space-y-3">
        <input
          type="email" inputMode="email" autoComplete="email" required placeholder="you@email.com" value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full h-[58px] rounded-[14px] border-2 border-lime bg-surface px-4 text-[17px] outline-none"
        />
        <Turnstile onToken={onToken} resetKey={tsKey} />
        {err && <p className="text-danger text-sm" role="alert">{err}</p>}
        <Button disabled={busy || !email}>Send my code →</Button>
      </form>
      <DraftCard draft={draft} />
      {openInBrowserTip}
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-[440px] px-4 pt-6 pb-[calc(32px+env(safe-area-inset-bottom))] space-y-5">
      <Logo />
      {children}
      <SiteFooter />
    </main>
  );
}
