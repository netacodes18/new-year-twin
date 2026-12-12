import { NextResponse, connection } from "next/server";
import { adminClient } from "@/lib/supabase/admin";

export async function GET() {
  await connection(); // never prerender at build
  const { count } = await adminClient().from("resolutions").select("id", { count: "exact", head: true }).in("status", ["pending", "approved"]);
  return NextResponse.json({ count: count ?? 0 }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60" } });
}
