import "server-only";
import { adminClient } from "@/lib/supabase/admin";
import { kindFor, toScore, UPGRADE_MARGIN } from "./score";

const K = 20;
type Near = { twin_resolution_id: string; twin_user_id: string; similarity: number };

/** After the reveal: match a newcomer's resolution straight away, and offer it to other resolutions as an upgrade.
 *  Matches are one-directional, so both sides are handled separately. */
export async function matchNewcomer(resolutionId: string) {
  const db = adminClient();
  const { data: me } = await db.from("resolutions").select("user_id").eq("id", resolutionId).maybeSingle();
  if (!me) return;
  const { data: nn } = await db.rpc("nearest_neighbor", { p_resolution: resolutionId, p_k: K });
  const near = (nn ?? []) as Near[];
  if (!near.length) return;
  const now = () => new Date().toISOString();

  // 1) this resolution's own twin
  const { data: mine } = await db.from("matches").select("resolution_id").eq("resolution_id", resolutionId).maybeSingle();
  if (!mine) {
    const best = near[0], score = toScore(best.similarity);
    await db.from("matches").upsert({ resolution_id: resolutionId, user_id: me.user_id, twin_resolution_id: best.twin_resolution_id, twin_user_id: best.twin_user_id, similarity: best.similarity, score, kind: kindFor(score), updated_at: now() }, { onConflict: "resolution_id" });
  }

  // 2) every nearby resolution may get a closer twin (or its first twin, if it had none)
  const { data: theirs } = await db.from("matches").select("resolution_id, twin_resolution_id, score").in("resolution_id", near.map((n) => n.twin_resolution_id));
  const byRes = new Map((theirs ?? []).map((m) => [m.resolution_id as string, m]));
  for (const n of near) {
    const score = toScore(n.similarity), cur = byRes.get(n.twin_resolution_id);
    if (cur?.twin_resolution_id === resolutionId) continue;
    if (!cur) {
      await db.from("matches").upsert({ resolution_id: n.twin_resolution_id, user_id: n.twin_user_id, twin_resolution_id: resolutionId, twin_user_id: me.user_id, similarity: n.similarity, score, kind: kindFor(score), updated_at: now() }, { onConflict: "resolution_id" });
    } else if (score >= cur.score + UPGRADE_MARGIN) {
      await db.from("matches").update({
        prev_twin_resolution_id: cur.twin_resolution_id, prev_score: cur.score,
        twin_resolution_id: resolutionId, twin_user_id: me.user_id, similarity: n.similarity, score, kind: kindFor(score), seen_at: null, updated_at: now(),
      }).eq("resolution_id", n.twin_resolution_id).eq("score", cur.score); // only if nobody upgraded them in the meantime
    }
  }
}
