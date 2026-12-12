import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/env";
import { SUPABASE_SECRET_KEY } from "@/lib/env.server";

/** Service-role client. Server only. Bypasses RLS. */
export const adminClient = () =>
  createClient(SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false } });
