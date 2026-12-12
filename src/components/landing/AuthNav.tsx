import Link from "next/link";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** Top-right nav item: "sign in" for visitors, an account chip once signed in. Streams in after the static shell. */
export async function AuthNav() {
  await io();
  let user: { email?: string | null; user_metadata?: Record<string, unknown> } | null = null;
  try {
    const supabase = await createClient();
    user = (await supabase.auth.getUser()).data.user;
  } catch { /* treat as signed out */ }

  if (!user) {
    return (
      <Link href="/signin" className="min-h-11 inline-flex items-center text-muted underline underline-offset-4 lg:no-underline lg:rounded-[12px] lg:border-2 lg:border-border2 lg:px-4 lg:text-text">sign in</Link>
    );
  }
  const name = ((user.user_metadata?.given_name as string | undefined) ?? user.email ?? "?").trim();
  return (
    <Link href="/me" aria-label="My account" className="min-h-11 inline-flex items-center gap-2 rounded-full border-2 border-lime pl-1.5 pr-4 font-bold text-text">
      <span aria-hidden className="grid size-8 place-items-center rounded-full bg-lime text-bg display text-[18px] leading-none">{name.charAt(0).toUpperCase()}</span>
      <span className="hidden sm:inline">My account</span><span className="sm:hidden">Me</span>
    </Link>
  );
}
