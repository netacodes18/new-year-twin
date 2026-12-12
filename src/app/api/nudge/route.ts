import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";

const PAIR_CAP = 5; // counts only: no text, ever

// POST {resolutionId}: nudge the person whose resolution is the twin of that one of yours.
export async function POST(req: Request) {
  const resolutionId = (await req.json().catch(() => null))?.resolutionId;
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const db = adminClient();

  if (typeof resolutionId !== "string") return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { data: m } = await db.from("matches").select("twin_user_id").eq("user_id", user.id).eq("resolution_id", resolutionId).maybeSingle();
  if (!m?.twin_user_id) return NextResponse.json({ error: "no_twin" }, { status: 400 });
  const { data: ok } = await db.rpc("rate_limit", { p_key: `nudge:${user.id}`, p_limit: 20, p_window_seconds: 3600 });
  if (ok !== true) return NextResponse.json({ error: "limit" }, { status: 429 });

  const { data: cur } = await db.from("nudges").select("count").eq("from_user", user.id).eq("to_user", m.twin_user_id).maybeSingle();
  const next = (cur?.count ?? 0) + 1;
  if (next > PAIR_CAP) return NextResponse.json({ error: "limit" }, { status: 429 });
  await db.from("nudges").upsert({ from_user: user.id, to_user: m.twin_user_id, count: next, last_at: new Date().toISOString() }, { onConflict: "from_user,to_user" });
  return NextResponse.json({ sent: next });
}
