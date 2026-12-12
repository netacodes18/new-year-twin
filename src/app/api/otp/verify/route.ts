import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { normalizeEmail } from "@/lib/auth/inapp-browser";

const Body = z.object({ email: z.string().email(), token: z.string().regex(/^\d{6}$/) });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_code" }, { status: 400 });
  const { email, token } = parsed.data;

  const { data: ok } = await adminClient().rpc("rate_limit", { p_key: `otpv:${normalizeEmail(email)}`, p_limit: 10, p_window_seconds: 3600 });
  if (ok !== true) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) return NextResponse.json({ error: "wrong_code" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
