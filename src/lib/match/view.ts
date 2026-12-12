import "server-only";
import { adminClient } from "@/lib/supabase/admin";
import { similarFloor } from "./score";

export type TwinPerson = { name: string; meta: string; body: string };
export type MatchView = {
  score: number; weak: boolean; fresh: boolean; // fresh = never seen (play the search animation)
  twin: TwinPerson; similar: number;
  upgrade?: { prevScore: number; prevTwin: TwinPerson | null };
  nudges: { received: number; twinNudgedMe: boolean; sent: number };
};
export type MyResolution = { id: string; slot: number; body: string; token: string; status: string; view: MatchView | null };

/** What the twin chose to show. Under-18s: first name ONLY. Nothing more precise than city. */
async function person(resolutionId: string): Promise<TwinPerson | null> {
  const db = adminClient();
  const { data: r } = await db.from("resolutions").select("body, user_id").eq("id", resolutionId).maybeSingle();
  if (!r) return null;
  const { data: p } = await db.from("profiles").select("first_name, city, age").eq("user_id", r.user_id).maybeSingle();
  const minor = p?.age != null && p.age < 18;
  const meta = minor ? "" : [p?.city, p?.age].filter(Boolean).join(" · ");
  return { name: p?.first_name || "someone", meta, body: r.body };
}

/** All of a user's resolutions (slot order), each with its own twin view when it has one. */
export async function getMyResolutions(userId: string): Promise<MyResolution[]> {
  const db = adminClient();
  const { data: rows } = await db.from("resolutions").select("id, slot, body, share_token, status").eq("user_id", userId).order("slot");
  const list = rows ?? [];
  if (!list.length) return [];
  const [{ data: ms }, { data: inc }, { data: out }] = await Promise.all([
    db.from("matches").select("*").in("resolution_id", list.map((r) => r.id)),
    db.from("nudges").select("from_user, count").eq("to_user", userId),
    db.from("nudges").select("to_user, count").eq("from_user", userId),
  ]);
  const received = (inc ?? []).reduce((a, r) => a + r.count, 0);
  const result: MyResolution[] = [];
  for (const r of list) {
    const m = (ms ?? []).find((x) => x.resolution_id === r.id);
    let view: MatchView | null = null;
    const twin = m?.twin_resolution_id ? await person(m.twin_resolution_id) : null;
    if (m && twin) {
      const { data: similar } = await db.rpc("similar_count", { p_resolution: r.id, p_min: similarFloor });
      const upgrade = m.prev_score != null && !m.seen_at
        ? { prevScore: m.prev_score as number, prevTwin: m.prev_twin_resolution_id ? await person(m.prev_twin_resolution_id) : null }
        : undefined;
      view = {
        score: m.score, weak: m.kind === "weak", fresh: !m.seen_at && m.prev_score == null, twin, similar: (similar as number) ?? 0, upgrade,
        nudges: { received, twinNudgedMe: (inc ?? []).some((x) => x.from_user === m.twin_user_id), sent: (out ?? []).find((x) => x.to_user === m.twin_user_id)?.count ?? 0 },
      };
    }
    result.push({ id: r.id, slot: r.slot, body: r.body, token: r.share_token, status: r.status, view });
  }
  return result;
}
