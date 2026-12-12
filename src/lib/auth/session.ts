import "server-only";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function requireUser() {
  await io(); // Supabase's session check reads the clock; keep it at request time
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/signin");
  return user;
}
