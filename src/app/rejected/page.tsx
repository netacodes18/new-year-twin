import { Suspense } from "react";
import { Logo, Sticker } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";
import { REASON_COPY } from "@/lib/moderation/regex";
import { RewriteForm } from "@/components/me/RewriteForm";

export const metadata = { robots: { index: false, follow: false } };

async function Content({ searchParams }: { searchParams: Promise<{ why?: string }> }) {
  const { why } = await searchParams;
  const dup = why === "duplicate";
  return (
    <>
      <Sticker tone="white" rot={-2}>our filter said nope</Sticker>
      <h1 className="display text-[clamp(48px,15vw,72px)]">{dup ? <>Already <span className="hl">in.</span></> : <>Hmm. Try that <span className="hl">again?</span></>}</h1>
      <p className="text-muted text-[17px]">{dup ? "This email already has a resolution under another account. Sign in with that one." : REASON_COPY[why ?? ""] ?? REASON_COPY.blocked}</p>
      {!dup && <RewriteForm />}
    </>
  );
}

export default function Rejected({ searchParams }: { searchParams: Promise<{ why?: string }> }) {
  return (
    <main className="mx-auto max-w-[440px] px-4 pt-6 pb-[calc(40px+env(safe-area-inset-bottom))] space-y-5">
      <Logo />
      <Suspense><Content searchParams={searchParams} /></Suspense>
      <SiteFooter />
    </main>
  );
}
