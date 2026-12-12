import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { adminClient } from "@/lib/supabase/admin";

import { saveResolution } from "@/lib/resolution/submit";

// Landing point after any successful sign-in (Google or code).
export async function GET(req: Request) {
  const { origin } = new URL(req.url);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(`${origin}/signin`);

  const { data: existing } = await adminClient().from("resolutions").select("id").eq("user_id", user.id).limit(1).maybeSingle();
  if (existing) return NextResponse.redirect(`${origin}/me`);

  const m = req.headers.get("cookie")?.match(/(?:^|; )rt_draft=([^;]*)/);
  const draft = m ? decodeURIComponent(m[1]) : "";
  if (!draft) return NextResponse.redirect(`${origin}/`);

  const r = await saveResolution(user, draft);
  const res = NextResponse.redirect(r.ok ? `${origin}/profile` : `${origin}/rejected?why=${r.reason}`);
  if (r.ok) res.cookies.set("rt_draft", "", { maxAge: 0, path: "/" });
  return res;
}
