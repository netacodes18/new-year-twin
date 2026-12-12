"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export function RetryEmbeds({ pending }: { pending: number }) {
  const router = useRouter();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  if (!pending) return null;
  async function go() {
    setBusy(true);
    const j = await (await fetch("/api/admin/backfill", { method: "POST" })).json().catch(() => ({}));
    setMsg(`Approved ${j.approved ?? 0} of ${j.processed ?? 0}.`); setBusy(false); router.refresh();
  }
  return (
    <div className="rounded-[14px] border-2 border-dashed border-lime p-4 space-y-2">
      <p className="text-[15px]"><b>{pending}</b> resolution{pending > 1 ? "s are" : " is"} stuck on &ldquo;pending&rdquo; (embedding failed or the function isn&rsquo;t deployed).</p>
      <Button variant="secondary" onClick={go} disabled={busy} className="w-full">Retry embedding</Button>
      {msg && <p className="text-muted text-sm">{msg}</p>}
    </div>
  );
}
