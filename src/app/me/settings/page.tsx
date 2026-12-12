import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { adminClient } from "@/lib/supabase/admin";
import { isRevealed } from "@/lib/phase";
import { ProfileForm } from "@/components/me/ProfileForm";
import { SettingsActions } from "@/components/settings/SettingsActions";
import { Logo, ResolutionCard } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";

export const metadata = { robots: { index: false, follow: false } };

const mask = (e: string) => e.replace(/^(.).*(@.*)$/, (_, a, b) => `${a}•••${b}`);

async function Content() {
  const user = await requireUser();
  const db = adminClient();
  const [{ data: rs }, { data: p }, revealed] = await Promise.all([
    db.from("resolutions").select("body").eq("user_id", user.id).order("slot"),
    db.from("profiles").select("first_name, city, age").eq("user_id", user.id).maybeSingle(),
    isRevealed(),
  ]);
  if (!rs?.length) redirect("/");
  return (
    <>
      <section className="space-y-2">
        <p className="label">signed in as</p>
        <p className="text-[17px] font-medium">{user.email ? mask(user.email) : "—"}</p>
      </section>
      <section className="space-y-3">
        <p className="label">your resolution{rs.length > 1 ? "s" : ""}</p>
        {rs.map((r, i) => <ResolutionCard key={i} rot={i % 2 ? 1 : -1}>{r.body}</ResolutionCard>)}
        <p className="text-muted text-sm">{revealed ? "Locked since the reveal." : <>You can edit it until the reveal. <Link href="/me" className="underline">Edit on your home page</Link>.</>}</p>
      </section>
      <section className="space-y-3">
        <p className="label">what your twin sees</p>
        <ProfileForm settings next="/me/settings" resolution={rs[0].body} initialName={p?.first_name ?? ""} initialCity={p?.city ?? ""} initialAge={p?.age != null ? String(p.age) : ""} />
      </section>
      <SettingsActions />
    </>
  );
}

export default function Settings() {
  return (
    <main className="mx-auto max-w-[440px] px-4 pt-6 pb-[calc(48px+env(safe-area-inset-bottom))] space-y-7">
      <header className="flex items-center justify-between"><Logo /><Link href="/me" className="min-h-11 inline-flex items-center text-sm text-muted underline underline-offset-4">back</Link></header>
      <h1 className="display text-[clamp(52px,16vw,76px)]">Your <span className="hl">stuff.</span></h1>
      <Suspense><Content /></Suspense>
      <p className="text-muted text-[13px]">First name and city only. No chat. Delete anytime.</p>
      <SiteFooter />
    </main>
  );
}
