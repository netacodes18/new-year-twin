import "server-only";
import { adminClient } from "@/lib/supabase/admin";
import { kindFor, toScore } from "./score";

const CHUNK = 200;
const ZERO = "00000000-0000-0000-0000-000000000000";

type Run = { id: string; mode: "dry" | "live"; status: string; matched: number; weak: number; cursor: string | null; stats: { buckets: number[] } };

/** Process pages of users until `budgetMs` is spent or everything is done. Resumable via the run's cursor. */
export async function revealRun(mode: "dry" | "live", runId?: string, budgetMs = 45000) {
  const db = adminClient();
  let run: Run;
  if (runId) {
    const { data } = await db.from("reveal_runs").select("*").eq("id", runId).single();
    run = data as Run;
  } else {
    if (mode === "dry") await db.from("matches_dry").delete().neq("resolution_id", ZERO);
    else await db.from("app_config").upsert({ key: "revealed_at", value: { at: new Date().toISOString() } }); // locks edits, unlocks results
    const { data } = await db.from("reveal_runs").insert({ mode, cursor: ZERO }).select("*").single();
    run = data as Run;
  }

  const started = Date.now();
  let processed = 0;
  while (run.status === "running" && Date.now() - started < budgetMs) {
    const { data: rows, error } = await db.rpc("reveal_chunk", { p_after: run.cursor ?? ZERO, p_limit: CHUNK });
    if (error) throw new Error(error.message);
    const page = (rows ?? []) as { resolution_id: string; user_id: string; twin_resolution_id: string; twin_user_id: string; similarity: number }[];

    // reveal_chunk skips resolutions with no neighbour, so advance the cursor with a second cheap query.
    const { data: ids } = await db.from("resolutions").select("id").eq("status", "approved").not("embedding", "is", null).gt("id", run.cursor ?? ZERO).order("id").limit(CHUNK);
    const lastId = ids?.length ? ids[ids.length - 1].id : null;

    const buckets = [...run.stats.buckets];
    let strong = 0, weak = 0;
    const out = page.map((m) => {
      const score = toScore(m.similarity), kind = kindFor(score);
      kind === "strong" ? strong++ : weak++;
      buckets[Math.min(9, Math.floor(score / 10))]++;
      return { resolution_id: m.resolution_id, user_id: m.user_id, twin_resolution_id: m.twin_resolution_id, twin_user_id: m.twin_user_id, similarity: m.similarity, score, kind, run_id: run.id, updated_at: new Date().toISOString() };
    });
    if (out.length) {
      const { error: e2 } = await db.from(mode === "dry" ? "matches_dry" : "matches").upsert(out, { onConflict: "resolution_id" });
      if (e2) throw new Error(e2.message);
    }

    const done = !ids || ids.length < CHUNK;
    const next = { cursor: lastId ?? run.cursor, matched: run.matched + strong, weak: run.weak + weak, stats: { buckets }, ...(done ? { status: "done", finished_at: new Date().toISOString() } : {}) };
    await db.from("reveal_runs").update(next).eq("id", run.id);
    run = { ...run, ...next } as Run;
    processed += ids?.length ?? 0;
  }
  return { runId: run.id, mode, status: run.status, processed, matched: run.matched, weak: run.weak, buckets: run.stats.buckets, done: run.status === "done" };
}
