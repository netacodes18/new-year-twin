import Link from "next/link";
import { Logo, Sticker } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[440px] flex-col justify-center gap-6 overflow-x-clip px-4 py-8">
      <div className="relative z-10 self-start"><Logo /></div>
      <p className="display text-[clamp(120px,40vw,180px)] text-lime -rotate-6 leading-[.8]">404</p>
      <h1 className="display text-[clamp(44px,13vw,64px)]">This page has no <span className="hl">twin.</span></h1>
      <Sticker tone="white" rot={2}>it&rsquo;s not you, it&rsquo;s the url</Sticker>
      <Link href="/" className="inline-flex h-[58px] w-full items-center justify-center rounded-[14px] bg-lime font-display text-[22px] uppercase text-bg">Take me home →</Link>
      <SiteFooter />
    </main>
  );
}
