"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Sticker } from "@/components/ui";
import { clearDraft, loadDraft, saveDraft } from "@/lib/auth/draft";
import { MAX_LEN } from "@/lib/config";

export function RewriteForm() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { setText(loadDraft()); }, []);

  async function go() {
    setBusy(true); setErr("");
    saveDraft(text);
    const r = await fetch("/api/resolution", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
    if (r.ok) { clearDraft(); router.push("/profile"); return; }
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) return router.push("/signin");
    if (j.error === "duplicate") return router.push("/rejected?why=duplicate");
    setErr("Still not working. Check the tips below."); setBusy(false);
  }
  return (
    <div className="space-y-4">
      <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={MAX_LEN} rows={3}
        className="w-full resize-none rounded-[14px] border-2 border-lime bg-surface p-4 text-[17px] outline-none" />
      <div className="flex flex-wrap gap-2">
        <Sticker tone="outline" rot={-2}>keep it about you</Sticker><Sticker tone="outline" rot={2}>no names or @handles</Sticker><Sticker tone="outline" rot={-1}>no links</Sticker>
      </div>
      {err && <p className="text-danger text-sm" role="alert">{err}</p>}
      <Button onClick={go} disabled={busy || text.trim().length < 3}>Try again →</Button>
    </div>
  );
}
