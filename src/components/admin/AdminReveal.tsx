"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Sheet } from "@/components/ui";

type Res = { runId: string; status: string; processed: number; matched: number; weak: number; done: boolean };

export function AdminReveal({ revealed }: { revealed: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"dry" | "live" | null>(null);
  const [msg, setMsg] = useState("");
  const [confirm, setConfirm] = useState(false);

  async function run(mode: "dry" | "live") {
    setBusy(mode); setMsg(""); setConfirm(false);
    try {
      let runId: string | undefined, total = 0;
      for (;;) {
        const r = await fetch("/api/admin/reveal", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ mode, runId, confirm: mode === "live" ? true : undefined }) });
        const j: Res & { error?: string; detail?: string } = await r.json();
        if (!r.ok) { setMsg(`Failed: ${j.error}${j.detail ? ` (${j.detail})` : ""}`); break; }
        runId = j.runId; total += j.processed;
        setMsg(`${j.done ? "Done" : "Working"}… ${total} people · ${j.matched} matched · ${j.weak} weak`);
        if (j.done) break;
      }
    } catch { setMsg("Network error. Run it again; it resumes where it stopped."); }
    setBusy(null);
    router.refresh();
  }

  return (
    <div className="space-y-3">
      <Button variant="secondary" disabled={!!busy} onClick={() => run("dry")} className="w-full">{busy === "dry" ? "Dry run…" : "Dry run on a copy"}</Button>
      <Button disabled={!!busy} onClick={() => setConfirm(true)}>{busy === "live" ? "Revealing…" : revealed ? "Re-run reveal →" : "Trigger reveal now →"}</Button>
      <p className="text-muted text-[13px]">Asks you to confirm. Locks every entry and shows everyone their twin. No emails are sent.</p>
      {msg && <p className="text-[14px] text-lime" role="status">{msg}</p>}
      <Sheet open={confirm} onClose={() => setConfirm(false)}>
        <div className="space-y-4">
          <h2 className="display text-[34px]">Reveal for everyone?</h2>
          <p className="text-muted">This locks all entries and runs the live match now. Do a dry run first if you haven&rsquo;t.</p>
          <div className="grid grid-cols-2 gap-3">
            <Button variant="secondary" onClick={() => setConfirm(false)}>Cancel</Button>
            <Button onClick={() => run("live")} className="!h-11 !text-[18px]">Yes, reveal</Button>
          </div>
        </div>
      </Sheet>
    </div>
  );
}
