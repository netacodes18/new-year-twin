import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";

export async function GET() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const db = adminClient();
  const [{ data: rs }, { data: p }, { data: ms }, { data: sent }, { data: got }] = await Promise.all([
    db.from("resolutions").select("id, slot, body, status, created_at, updated_at").eq("user_id", user.id).order("slot"),
    db.from("profiles").select("first_name, city, age, created_at").eq("user_id", user.id).maybeSingle(),
    db.from("matches").select("resolution_id, twin_resolution_id, twin_user_id, score, kind, updated_at").eq("user_id", user.id),
    db.from("nudges").select("count").eq("from_user", user.id),
    db.from("nudges").select("count").eq("to_user", user.id),
  ]);
  const resolutions = [];
  for (const r of rs ?? []) {
    const m = (ms ?? []).find((x) => x.resolution_id === r.id);
    let twin = null;
    if (m?.twin_resolution_id) {
      const [{ data: tr }, { data: tp }] = await Promise.all([
        db.from("resolutions").select("body").eq("id", m.twin_resolution_id).maybeSingle(),
        db.from("profiles").select("first_name").eq("user_id", m.twin_user_id).maybeSingle(),
      ]);
      twin = { first_name: tp?.first_name ?? null, resolution: tr?.body ?? null, match_percent: m.score, kind: m.kind, updated_at: m.updated_at };
    }
    const { id: _id, ...rest } = r; void _id;
    resolutions.push({ ...rest, twin_as_shown_to_you: twin });
  }
  const body = {
    exported_at: new Date().toISOString(),
    email: user.email, profile: p, resolutions,
    nudges: { sent: (sent ?? []).reduce((a, x) => a + x.count, 0), received: (got ?? []).reduce((a, x) => a + x.count, 0) },
  };
  return new NextResponse(JSON.stringify(body, null, 2), {
    headers: { "content-type": "application/json", "content-disposition": 'attachment; filename="resolution-twin-my-data.json"', "cache-control": "private, no-store" },
  });
}
