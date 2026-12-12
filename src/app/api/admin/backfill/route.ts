import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/auth/admin";
import { adminClient } from "@/lib/supabase/admin";
import { approve } from "@/lib/resolution/submit";

// Re-runs embedding for 'pending' rows whose embedding call failed.
export async function POST(req: Request) {
  if (!(await isAdminRequest(req))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { data: rows } = await adminClient().from("resolutions").select("id, body").eq("status", "pending").limit(50);
  let done = 0;
  for (const r of rows ?? []) if (await approve(r.id, r.body)) done++;
  return NextResponse.json({ processed: rows?.length ?? 0, approved: done });
}
