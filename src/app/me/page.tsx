import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { adminClient } from "@/lib/supabase/admin";
import { isRevealed } from "@/lib/phase";
import { getMyResolutions } from "@/lib/match/view";
import { Waiting } from "@/components/me/Waiting";
import { TwinPager } from "@/components/reveal/TwinPager";

export const metadata = { robots: { index: false, follow: false } };

async function Content() {
  const user = await requireUser();
  const db = adminClient();
  const [items, { data: p }] = await Promise.all([
    getMyResolutions(user.id),
    db.from("profiles").select("first_name").eq("user_id", user.id).maybeSingle(),
  ]);
  if (!items.length) redirect("/");
  const name = p?.first_name ?? "";
  const initial = (name || user.email || "?")[0].toUpperCase();

  if (!(await isRevealed())) return <Waiting items={items.map(({ id, body, token }) => ({ id, body, token }))} name={name} initial={initial} />;

  const { count } = await db.from("resolutions").select("id", { count: "exact", head: true }).eq("status", "approved");
  return <TwinPager items={items} myName={name} count={count ?? 0} initial={initial} />;
}

export default function Me() {
  return <Suspense fallback={<main className="min-h-dvh" />}><Content /></Suspense>;
}
