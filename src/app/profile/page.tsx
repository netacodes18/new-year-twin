import { Suspense } from "react";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { adminClient } from "@/lib/supabase/admin";
import { ProfileForm } from "@/components/me/ProfileForm";
import { Logo } from "@/components/ui";

export const metadata = { robots: { index: false, follow: false } };

async function Content() {
  const user = await requireUser();
  const { data: r } = await adminClient().from("resolutions").select("body").eq("user_id", user.id).order("slot").limit(1).maybeSingle();
  if (!r) redirect("/");
  const given = (user.user_metadata?.given_name as string | undefined) ?? "";
  return <ProfileForm resolution={r.body} initialName={given} />;
}

export default function Profile() {
  return (
    <main className="mx-auto max-w-[440px] px-4 pt-6 pb-[calc(40px+env(safe-area-inset-bottom))] space-y-5">
      <Logo />
      <h1 className="display text-[clamp(44px,13vw,64px)]">What should your twin <span className="hl">see?</span></h1>
      <p className="text-muted">All optional. Never your email, surname or photo.</p>
      <Suspense><Content /></Suspense>
    </main>
  );
}
