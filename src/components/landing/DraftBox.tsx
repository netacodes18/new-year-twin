"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";
import { createClient } from "@/lib/supabase/client";
import { loadDraft, saveDraft } from "@/lib/auth/draft";
import { MAX_LEN } from "@/lib/config";

export function DraftBox({ buttonLabel = "Lock it in →" }: { buttonLabel?: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { setText(loadDraft()); }, []);

  async function lock() {
    if (text.trim().length < 3) return;
    setBusy(true);
    saveDraft(text);
    const { data: { user } } = await createClient().auth.getUser();
    if (!user) return router.push("/signin");
    const r = await fetch("/api/resolution", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
    if (r.ok) return router.push("/profile");
    const j = await r.json().catch(() => ({}));
    router.push(r.status === 422 ? `/rejected?why=${j.error}` : "/me");
  }

  return (
    <div id="write" className="space-y-3 scroll-mt-4 lg:max-w-[560px]">
      <label htmlFor="res" className="label">my 2027 resolution</label>
      <div className="relative">
        <textarea
          id="res" rows={3} maxLength={MAX_LEN} value={text} onChange={(e) => setText(e.target.value)}
          placeholder="run a half marathon"
          className="w-full resize-none rounded-[14px] border-2 border-lime bg-surface p-4 pb-7 text-[17px] outline-none placeholder:text-border2"
        />
        <span className="absolute bottom-2 right-3 text-xs text-muted">{text.length} / {MAX_LEN}</span>
      </div>
      <Button onClick={lock} disabled={busy || text.trim().length < 3}>{buttonLabel}</Button>
    </div>
  );
}
