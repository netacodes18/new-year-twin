import "server-only";
import { io } from "next/cache";
import { adminClient } from "@/lib/supabase/admin";
import { REVEAL_AT } from "@/lib/config";

/** Revealed = the scheduled time has passed OR the admin triggered the reveal early. Edits are locked from then on. */
export async function isRevealed() {
  await io();
  if (Date.now() >= REVEAL_AT.getTime()) return true;
  const { data } = await adminClient().from("app_config").select("key").eq("key", "revealed_at").maybeSingle();
  return !!data;
}
