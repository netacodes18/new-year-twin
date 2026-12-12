import "server-only";
import { createClient } from "@/lib/supabase/server";

export const isAdminEmail = (email?: string | null) =>
  !!email && (process.env.ADMIN_EMAILS ?? "").toLowerCase().split(",").map((s) => s.trim()).filter(Boolean).includes(email.toLowerCase());

export async function isAdminRequest(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") === `Bearer ${secret}`) return true;
  const { data: { user } } = await (await createClient()).auth.getUser();
  return isAdminEmail(user?.email);
}
