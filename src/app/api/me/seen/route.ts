import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";

// POST {resolutionId?}: marks that resolution's twin as seen (or all of the user's, if omitted).
export async function POST(req: Request) {
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const id = (await req.json().catch(() => null))?.resolutionId;
  let q = adminClient().from("matches").update({ seen_at: new Date().toISOString() }).eq("user_id", user.id).is("seen_at", null);
  if (typeof id === "string") q = q.eq("resolution_id", id);
  await q;
  return NextResponse.json({ ok: true });
}
