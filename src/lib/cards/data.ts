import "server-only";
import { adminClient } from "@/lib/supabase/admin";
import { isRevealed } from "@/lib/phase";
import { similarFloor } from "@/lib/match/score";

export type CardData = {
  mine: { name: string; body: string };
  all?: string[]; // every resolution of this person (combined pre-reveal card)
  similar?: number; // other people with a similar resolution (pre-reveal card)
  twin?: { name: string; body: string; score: number; weak: boolean };
};

type Which = { token: string } | { userId: string; resolutionId?: string; all?: boolean };

/** Data for one resolution's card. Names are first names only (the twin never gets city/age on shareable images).
 *  By token: that resolution. By user: the given resolution (must be theirs) or, without one, their first. */
export async function cardDataFor(match: Which): Promise<CardData | null> {
  const db = adminClient();
  let q = db.from("resolutions").select("id, user_id, body");
  if ("token" in match) q = q.eq("share_token", match.token);
  else {
    q = q.eq("user_id", match.userId);
    if (match.resolutionId) q = q.eq("id", match.resolutionId);
  }
  const { data: r } = await q.order("slot").limit(1).maybeSingle();
  if (!r) return null;

  const { data: p } = await db.from("profiles").select("first_name").eq("user_id", r.user_id).maybeSingle();
  const out: CardData = { mine: { name: p?.first_name ?? "", body: r.body } };

  if (!("token" in match) && match.all) {
    const { data: rows } = await db.from("resolutions").select("body").eq("user_id", match.userId).order("slot");
    if (rows && rows.length > 1) { out.all = rows.map((x) => x.body); return out; }
  }

  try {
    const { data: n } = await db.rpc("similar_count", { p_resolution: r.id, p_min: similarFloor });
    if (typeof n === "number" && n > 0) out.similar = n;
  } catch { /* optional */ }

  if (await isRevealed()) {
    const { data: m } = await db.from("matches").select("twin_resolution_id, twin_user_id, score, kind").eq("resolution_id", r.id).maybeSingle();
    if (m?.twin_resolution_id) {
      const [{ data: tr }, { data: tp }] = await Promise.all([
        db.from("resolutions").select("body").eq("id", m.twin_resolution_id).maybeSingle(),
        db.from("profiles").select("first_name").eq("user_id", m.twin_user_id).maybeSingle(),
      ]);
      if (tr) out.twin = { name: tp?.first_name ?? "", body: tr.body, score: m.score, weak: m.kind === "weak" };
    }
  }
  return out;
}
