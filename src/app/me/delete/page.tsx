import { Suspense } from "react";
import { requireUser } from "@/lib/auth/session";
import { DeleteConfirm } from "@/components/settings/DeleteConfirm";
import { Logo, Sticker } from "@/components/ui";

export const metadata = { robots: { index: false, follow: false } };

async function Content() {
  await requireUser();
  const items = ["Your resolution, details and match are erased.", "Your twin gets a new twin, and isn't told why.", "Cards you posted elsewhere stay where you posted them."];
  return (
    <>
      <ul className="space-y-3">{items.map((t) => <li key={t} className="rounded-[14px] border border-border2 bg-surface p-4 text-[16px]">{t}</li>)}</ul>
      <DeleteConfirm />
    </>
  );
}

export default function Delete() {
  return (
    <main className="mx-auto max-w-[440px] px-4 pt-6 pb-[calc(48px+env(safe-area-inset-bottom))] space-y-6">
      <Logo />
      <Sticker tone="outline" rot={-2}>can&rsquo;t be undone</Sticker>
      <h1 className="display text-[clamp(48px,15vw,72px)]">Delete <span className="hl">everything?</span></h1>
      <Suspense><Content /></Suspense>
    </main>
  );
}
