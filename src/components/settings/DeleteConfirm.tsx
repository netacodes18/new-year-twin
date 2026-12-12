"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui";

export function DeleteConfirm() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function del() {
    setBusy(true); setErr("");
    const r = await fetch("/api/me/delete", { method: "POST" });
    if (r.ok) { localStorage.clear(); router.replace("/?deleted=1"); } else { setErr("Couldn't delete. Try again, or write to us."); setBusy(false); }
  }
  return (
    <div className="space-y-3">
      {err && <p className="text-danger text-sm" role="alert">{err}</p>}
      <Button variant="danger" onClick={del} disabled={busy} className="w-full">{busy ? "Deleting…" : "Yes, delete my data"}</Button>
      <Button onClick={() => router.push("/me")}>Keep it →</Button>
    </div>
  );
}
