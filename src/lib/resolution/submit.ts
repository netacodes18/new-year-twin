import "server-only";
import { adminClient } from "@/lib/supabase/admin";
import { normalizeEmail } from "@/lib/auth/inapp-browser";
import { prefilter } from "@/lib/moderation/regex";
import { checkBlocklist } from "@/lib/moderation/blocklist";
import { openaiModerate } from "@/lib/moderation/openai";
import { embed } from "@/lib/match/embed";
import { matchNewcomer } from "@/lib/match/instant";
import { rematchResolutions } from "@/lib/match/delete";
import { MAX_LEN } from "@/lib/config";
import { isRevealed } from "@/lib/phase";

export const MAX_RESOLUTIONS = 3;
export type SubmitResult = { ok: true; id: string; created: boolean } | { ok: false; reason: string };

const same = (a: string, b: string) => a.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() === b.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Create (or, before the reveal, edit) one of a user's resolutions (up to MAX_RESOLUTIONS).
 *  Pipeline: regex -> blocklist -> OpenAI moderation -> embed -> 'approved'.
 *  Outcomes: rejected (user sees /rejected), 'flagged' (held for admin if the OpenAI check errored),
 *  or 'pending' (embedding failed; retried later by the admin/backfill route). Only 'approved' enters the pool.
 *  After the reveal nothing can be edited, and existing users can't add more (new users still get their first). */
export async function saveResolution(user: { id: string; email?: string | null }, raw: string, opts: { id?: string } = {}): Promise<SubmitResult> {
  const text = raw.replace(/\s+/g, " ").trim().slice(0, MAX_LEN);
  const pf = prefilter(text);
  if (!pf.ok) return pf;
  const bl = checkBlocklist(text);
  if (bl) return { ok: false, reason: bl };
  const verdict = await openaiModerate(text);
  if (verdict === "flagged") return { ok: false, reason: "openai" };
  if (!user.email) return { ok: false, reason: "no_email" };

  const db = adminClient();
  const held = verdict === "error"; // moderation service down: don't let it into the pool unreviewed
  const status = held ? "flagged" : "pending";
  const mod_reason = held ? "moderation_unavailable" : null;
  const { data: mine } = await db.from("resolutions").select("id, slot, body").eq("user_id", user.id);
  const rows = mine ?? [];
  const revealed = await isRevealed();

  if (opts.id) {
    if (!rows.some((r) => r.id === opts.id)) return { ok: false, reason: "not_found" };
    if (revealed) return { ok: false, reason: "locked" };
    if (rows.some((r) => r.id !== opts.id && same(r.body, text))) return { ok: false, reason: "same" };
    await db.from("resolutions").update({ body: text, status, mod_reason, embedding: null, updated_at: new Date().toISOString() }).eq("id", opts.id).eq("user_id", user.id);
    if (!held) await approve(opts.id, text);
    return { ok: true, id: opts.id, created: false };
  }

  if (rows.length >= MAX_RESOLUTIONS) return { ok: false, reason: "limit" };
  if (revealed && rows.length > 0) return { ok: false, reason: "locked" };
  if (rows.some((r) => same(r.body, text))) return { ok: false, reason: "same" };
  const slot = [1, 2, 3].find((s) => !rows.some((r) => r.slot === s))!;
  const { data: prof } = await db.from("profiles").select("age").eq("user_id", user.id).maybeSingle();
  const pool = prof?.age != null && prof.age < 18 ? "minor" : "adult";
  const { data: ins, error } = await db.from("resolutions").insert({ user_id: user.id, email_norm: normalizeEmail(user.email), slot, body: text, pool, status, mod_reason }).select("id").single();
  // 23505 = unique violation. The email+slot index means the same normalised email already has an entry under another account.
  if (error || !ins) return { ok: false, reason: error?.code === "23505" && /email/.test(error.message) ? "duplicate" : "error" };
  if (!held) await approve(ins.id, text);
  return { ok: true, id: ins.id, created: true };
}

/** Embed and approve a pending resolution. Safe to call repeatedly (used by the backfill route). */
export async function approve(resolutionId: string, text: string) {
  const vec = await embed(text);
  if (!vec) return false;
  await adminClient().from("resolutions").update({ embedding: vec as unknown as string, status: "approved", mod_reason: null }).eq("id", resolutionId).eq("status", "pending");
  if (await isRevealed()) await matchNewcomer(resolutionId); // post-reveal signups get a twin immediately, and may upgrade others
  return true;
}

/** Remove one resolution. Anyone who had it as their twin silently gets a new one. The last one can't be removed (delete the account instead). */
export async function deleteResolution(userId: string, id: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  const db = adminClient();
  const { data: rows } = await db.from("resolutions").select("id").eq("user_id", userId);
  if (!rows?.some((r) => r.id === id)) return { ok: false, reason: "not_found" };
  if (rows.length <= 1) return { ok: false, reason: "last" };
  const { data: affected } = await db.from("matches").select("resolution_id").eq("twin_resolution_id", id);
  await db.from("matches_dry").delete().or(`resolution_id.eq.${id},twin_resolution_id.eq.${id}`);
  await db.from("resolutions").delete().eq("id", id).eq("user_id", userId);
  await rematchResolutions((affected ?? []).map((a) => a.resolution_id));
  return { ok: true };
}
