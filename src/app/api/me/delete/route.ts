import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { deleteUserData } from "@/lib/match/delete";

export async function POST() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "auth" }, { status: 401 });
  try {
    await deleteUserData(user.id, user.email ?? null);
  } catch {
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
  await supabase.auth.signOut().catch(() => {});
  return NextResponse.json({ ok: true });
}
