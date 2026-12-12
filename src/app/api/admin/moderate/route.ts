import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminRequest } from "@/lib/auth/admin";
import { adminClient } from "@/lib/supabase/admin";
import { approve } from "@/lib/resolution/submit";
import { rematchResolutions } from "@/lib/match/delete";

const Body = z.object({ resolutionId: z.string().uuid(), action: z.enum(["approve", "remove"]) });

export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { resolutionId, action } = parsed.data;
  const db = adminClient();

  if (action === "remove") {
    const { data: affected } = await db.from("matches").select("resolution_id").eq("twin_resolution_id", resolutionId);
    await db.from("resolutions").update({ status: "removed", mod_reason: "removed_by_admin" }).eq("id", resolutionId);
    await db.from("matches").delete().eq("resolution_id", resolutionId);
    await rematchResolutions((affected ?? []).map((a) => a.resolution_id));
    return NextResponse.json({ ok: true });
  }

  const { data: r } = await db.from("resolutions").select("body").eq("id", resolutionId).maybeSingle();
  if (!r) return NextResponse.json({ error: "not_found" }, { status: 404 });
  await db.from("resolutions").update({ status: "pending", mod_reason: null }).eq("id", resolutionId);
  const ok = await approve(resolutionId, r.body); // embeds, then approves (and matches it straight away if the reveal already happened)
  return NextResponse.json({ ok: true, embedded: ok });
}
