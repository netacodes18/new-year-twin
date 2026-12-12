"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export function FlaggedItem({ resolutionId, body, reason, name }: { resolutionId: string; body: string; reason: string; name: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  async function act(action: "approve" | "remove") {
    setBusy(true);
    await fetch("/api/admin/moderate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ resolutionId, action }) });
    router.refresh();
  }
  return (
    <div className="rounded-[14px] border border-border2 bg-surface p-4 space-y-3">
      <p className="text-[12px] font-bold uppercase tracking-[.08em] text-muted">{name} · {reason}</p>
      <p className="display text-[26px] leading-[.95]">{body}</p>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="light" disabled={busy} onClick={() => act("approve")}>Approve</Button>
        <Button variant="danger" disabled={busy} onClick={() => act("remove")}>Remove</Button>
      </div>
    </div>
  );
}
