import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";
import { isInAppBrowser, normalizeEmail } from "@/lib/auth/inapp-browser";

const Body = z.object({ email: z.string().email().max(254), captchaToken: z.string().optional() });

export async function POST(req: Request) {
  // Email codes are only for in-app browsers (Resend free tier = 100/day). Everyone else uses Google.
  if (!isInAppBrowser(req.headers.get("user-agent"))) return NextResponse.json({ error: "use_google" }, { status: 403 });

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_email" }, { status: 400 });
  const { email, captchaToken } = parsed.data;

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  const db = adminClient();
  const allow = async (key: string, limit: number, secs: number) => {
    const { data } = await db.rpc("rate_limit", { p_key: key, p_limit: limit, p_window_seconds: secs });
    return data === true;
  };

  if (!(await allow(`otp:ip:${ip}`, 8, 3600)) || !(await allow(`otp:email:${normalizeEmail(email)}`, 5, 3600)))
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  if (!(await allow("otp:global:day", Number(process.env.OTP_DAILY_LIMIT ?? 90), 86400)))
    return NextResponse.json({ error: "busy" }, { status: 503 });

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: true, captchaToken } });
  if (error) return NextResponse.json({ error: "send_failed" }, { status: 400 });
  return NextResponse.json({ ok: true });
}
