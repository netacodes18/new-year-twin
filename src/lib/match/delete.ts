import "server-only";
import { adminClient } from "@/lib/supabase/admin";
import { kindFor, toScore } from "./score";

/** Erase everything about a user now. People who had one of their resolutions as a twin silently get a new one (no "upgrade" screen, no notice). */
export async function deleteUserData(userId: string, email: string | null) {
  const db = adminClient();
  const { data: affected } = await db.from("matches").select("resolution_id").eq("twin_user_id", userId);
  const { data: r } = await db.from("resolutions").select("email_norm").eq("user_id", userId).limit(1).maybeSingle();

  await db.from("matches_dry").delete().or(`user_id.eq.${userId},twin_user_id.eq.${userId}`);
  const norm = r?.email_norm ?? email?.toLowerCase();
  if (norm) await db.from("rate_events").delete().like("key", `%${norm}%`);
  const { error } = await db.auth.admin.deleteUser(userId); // cascades profiles, resolutions, matches, nudges
  if (error) throw new Error(error.message);

  await rematchResolutions((affected ?? []).map((a) => a.resolution_id));
}

/** Give each resolution a fresh closest twin (no "upgrade" screen, no notice). No neighbour left => no match row. */
export async function rematchResolutions(resolutionIds: string[]) {
  if (!resolutionIds.length) return;
  const db = adminClient();
  const { data: owners } = await db.from("resolutions").select("id, user_id").in("id", resolutionIds);
  for (const o of owners ?? []) {
    const { data: nn } = await db.rpc("nearest_neighbor", { p_resolution: o.id, p_k: 1 });
    const best = (nn as { twin_resolution_id: string; twin_user_id: string; similarity: number }[] | null)?.[0];
    if (!best) { await db.from("matches").delete().eq("resolution_id", o.id); continue; }
    const score = toScore(best.similarity);
    await db.from("matches").upsert({
      resolution_id: o.id, user_id: o.user_id, twin_resolution_id: best.twin_resolution_id, twin_user_id: best.twin_user_id,
      similarity: best.similarity, score, kind: kindFor(score), prev_twin_resolution_id: null, prev_score: null, seen_at: null, updated_at: new Date().toISOString(),
    }, { onConflict: "resolution_id" });
  }
}
