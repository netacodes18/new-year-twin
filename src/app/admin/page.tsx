import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { isAdminEmail } from "@/lib/auth/admin";
import { isRevealed } from "@/lib/phase";
import { AdminReveal } from "@/components/admin/AdminReveal";
import { FlaggedItem } from "@/components/admin/FlaggedItem";
import { RetryEmbeds } from "@/components/admin/RetryEmbeds";
import { Logo } from "@/components/ui";

export const metadata: Metadata = { title: "Control room", robots: { index: false } };

const ago = (iso: string) => {
  const m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  return m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.round(m / 60)}h ago` : `${Math.round(m / 1440)}d ago`;
};

async function Content() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) redirect("/signin");
  if (!isAdminEmail(user.email)) notFound();

  const db = adminClient();
  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const head = { count: "exact" as const, head: true };
  const [total, approved, matched, flagged, pending, revealed, { data: dry }, { data: live }, { data: flaggedRows }, { data: recent }] = await Promise.all([
    count(db.from("resolutions").select("id", head)),
    count(db.from("resolutions").select("id", head).eq("status", "approved")),
    count(db.from("matches").select("resolution_id", head)),
    count(db.from("resolutions").select("id", head).eq("status", "flagged")),
    count(db.from("resolutions").select("id", head).eq("status", "pending")),
    isRevealed(),
    db.from("reveal_runs").select("*").eq("mode", "dry").eq("status", "done").order("started_at", { ascending: false }).limit(1).maybeSingle(),
    db.from("reveal_runs").select("*").eq("mode", "live").order("started_at", { ascending: false }).limit(1).maybeSingle(),
    db.from("resolutions").select("id, user_id, body, mod_reason").eq("status", "flagged").order("updated_at", { ascending: false }).limit(20),
    db.from("resolutions").select("id, user_id, body, status, created_at").order("created_at", { ascending: false }).limit(12),
  ]);

  const ids = [...new Set([...(flaggedRows ?? []), ...(recent ?? [])].map((r) => r.user_id))];
  const { data: profs } = ids.length ? await db.from("profiles").select("user_id, first_name").in("user_id", ids) : { data: [] };
  const nameOf = (id: string) => profs?.find((p) => p.user_id === id)?.first_name || "no name";
  const buckets: number[] = dry?.stats?.buckets ?? [];
  const max = Math.max(1, ...buckets);

  const tiles: [string, number, boolean?][] = [["entries", total], ["in the pool", approved], ["matched", matched], ["flagged", flagged, true]];
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {tiles.map(([l, n, hi]) => (
          <div key={l} className={`rounded-[18px] p-4 ${hi ? "bg-lime text-bg" : "bg-surface border border-border2"}`}>
            <div className="display text-[48px]">{n.toLocaleString("en-IN")}</div>
            <div className={`text-[12px] font-bold uppercase tracking-[.08em] ${hi ? "" : "text-muted"}`}>{l}</div>
          </div>
        ))}
      </div>

      <RetryEmbeds pending={pending} />

      <section className="rounded-[18px] bg-surface border border-border2 p-5 space-y-4">
        <p className="label">reveal</p>
        <div>
          <p className="display text-[30px]">31 Dec 2026 · 9:00 PM IST</p>
          <p className="text-muted text-[15px]">{revealed ? "Revealed. Entries are locked." : "Scheduled"}{live ? ` · last live run: ${live.status}, ${live.matched} strong, ${live.weak} weak` : ""}</p>
        </div>
        <div className="rounded-[12px] bg-bg p-3 space-y-2">
          <p className="text-[13px] font-bold">{dry ? `Last dry run (${ago(dry.started_at)}): ${dry.matched} matched, ${dry.weak} weak` : "No dry run yet"}</p>
          {buckets.length > 0 && (
            <>
              <div className="flex items-end gap-1 h-14" aria-label="Score histogram, 0 to 100">
                {buckets.map((n, i) => <div key={i} className="flex-1 bg-lime" style={{ height: `${Math.max(4, (n / max) * 100)}%`, opacity: i >= 7 ? 1 : 0.45 }} title={`${i * 10}-${i * 10 + 9}%: ${n}`} />)}
              </div>
              <p className="text-muted text-[12px]">Match % spread (0 to 100). If most land under 70, adjust SIM_LOW / SIM_HIGH.</p>
            </>
          )}
        </div>
        <AdminReveal revealed={revealed} />
      </section>

      <section className="space-y-3">
        <p className="label">flagged queue ({flaggedRows?.length ?? 0})</p>
        {(flaggedRows ?? []).length === 0 && <p className="text-muted text-[15px]">Nothing waiting.</p>}
        {(flaggedRows ?? []).map((r) => <FlaggedItem key={r.id} resolutionId={r.id} body={r.body} reason={r.mod_reason ?? "flagged"} name={nameOf(r.user_id)} />)}
      </section>

      <section className="space-y-3">
        <p className="label">just in</p>
        {(recent ?? []).map((r) => (
          <div key={r.id} className="flex items-start justify-between gap-3 border-b border-border pb-3">
            <div className="min-w-0"><p className="font-bold break-words">{r.body}</p><p className="text-muted text-[13px]">{nameOf(r.user_id)} · {r.status}</p></div>
            <span className="shrink-0 text-muted text-[13px]">{ago(r.created_at)}</span>
          </div>
        ))}
      </section>
    </>
  );
}

export default function Admin() {
  return (
    <main className="mx-auto max-w-[440px] overflow-x-clip px-4 pt-6 pb-[calc(48px+env(safe-area-inset-bottom))] space-y-6">
      <Logo />
      <h1 className="display text-[clamp(48px,15vw,72px)]">Control <span className="hl">room.</span></h1>
      <Suspense><Content /></Suspense>
    </main>
  );
}
