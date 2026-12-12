import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";

const clean = (max: number) => z.string().trim().max(max).transform((s) => s || null).nullable().optional();
const Body = z.object({ first_name: clean(40), city: clean(60), age: z.number().int().min(13).max(120).nullable().optional() });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { data: { user } } = await (await createClient()).auth.getUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  const { first_name, city, age } = parsed.data;
  const minor = age != null && age < 18;
  // Under-18s: only a first name is ever stored for display; city is dropped.
  const { error } = await adminClient().from("profiles").upsert({ user_id: user.id, first_name: first_name ?? null, city: minor ? null : city ?? null, age: age ?? null });
  return error ? NextResponse.json({ error: "error" }, { status: 500 }) : NextResponse.json({ ok: true });
}
