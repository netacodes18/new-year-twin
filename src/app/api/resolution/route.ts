import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { saveResolution, deleteResolution } from "@/lib/resolution/submit";

const Create = z.object({ text: z.string().min(1).max(400) });
const Edit = Create.extend({ id: z.string().uuid() });
const Remove = z.object({ id: z.string().uuid() });

async function authed() {
  const { data: { user } } = await (await createClient()).auth.getUser();
  return user;
}
const fail = (reason: string) => NextResponse.json({ error: reason }, { status: reason === "not_found" ? 404 : 422 });

// POST {text}        -> add a resolution (up to 3)
// PATCH {id, text}   -> edit one, before the reveal
// DELETE {id}        -> remove one (not the last)
async function save(req: Request, edit: boolean) {
  const parsed = (edit ? Edit : Create).safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const user = await authed();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const { data: ok } = await adminClient().rpc("rate_limit", { p_key: `sub:${ip}`, p_limit: 20, p_window_seconds: 3600 });
  if (ok !== true) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const d = parsed.data as { text: string; id?: string };
  const r = await saveResolution(user, d.text, { id: d.id });
  return r.ok ? NextResponse.json(r) : fail(r.reason);
}
export const POST = (req: Request) => save(req, false);
export const PATCH = (req: Request) => save(req, true);

export async function DELETE(req: Request) {
  const parsed = Remove.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const user = await authed();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const r = await deleteResolution(user.id, parsed.data.id);
  return r.ok ? NextResponse.json({ ok: true }) : fail(r.reason);
}
