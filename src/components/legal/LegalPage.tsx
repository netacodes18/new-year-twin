import Link from "next/link";
import { Logo } from "@/components/ui";
import { SiteFooter } from "@/components/SiteFooter";
import { CONTACT_EMAIL, DELETION_DATE, LEGAL_UPDATED } from "@/lib/legal";

const H = ({ children }: { children: React.ReactNode }) => <h2 className="display text-[30px] pt-6 text-lime">{children}</h2>;
const P = ({ children }: { children: React.ReactNode }) => <p className="text-muted text-[16px] leading-relaxed">{children}</p>;

function Privacy() {
  return (
    <>
      <H>What we store</H>
      <P>Your email (to stop spam and double entries), your resolutions (up to three), and anything you choose to add: a first name, a city, an age. We also store your match, a count of nudges, and a private link code for your share link. Sign-in with Google gives us your email and first name only. We never take your photo or surname.</P>
      <H>Who sees what</H>
      <P>Each of your resolutions gets its own twin, who sees that resolution and the first name, city and age you chose to add. If you are under 18, they see your first name only. Anyone with your share link sees your card and your twin&rsquo;s card with first names only. Nobody ever sees your email, surname or photo, and nothing is more precise than a city.</P>
      <H>What we never do</H>
      <P>We never sell your data, show ads, or let people message each other. Nudges are a count, nothing more. There are no chats, no DMs and no free text between users.</P>
      <H>Who helps us run this</H>
      <P>Supabase (database and sign-in), Vercel (hosting, plus privacy-friendly visit counts and page speed stats that use no cookies and don't identify you), Google (sign-in), Cloudflare (bot check), Resend (sign-in code emails from in-app browsers) and OpenAI (a safety check on your resolution text, when enabled). IP addresses are used only for rate limiting and are cleared within a few days.</P>
      <H>When it&rsquo;s deleted</H>
      <P>You can delete everything yourself at any time from Your stuff; it is erased straight away. {DELETION_DATE ? <>Whatever is left is deleted on <b className="text-text">{DELETION_DATE}</b>. </> : null}Cards you already posted elsewhere stay where you posted them.</P>
      <H>Questions</H>
      <P>Write to <b className="text-text">{CONTACT_EMAIL}</b>.</P>
    </>
  );
}

function Terms() {
  return (
    <>
      <H>Terms, quickly</H>
      <P>Resolution Twin is a fun, short-lived campaign. By using it you agree to the below.</P>
      <H>Who can use it</H>
      <P>You must be 13 or older (Google requires this for sign-in). Up to three resolutions per person. If you tell us you are under 18, you are only matched with other under-18s.</P>
      <H>What you can write</H>
      <P>Keep it about you. No hate, sexual or abusive content, no names or @handles of other people, no links, no spam. We may remove entries that break this.</P>
      <H>What a match is</H>
      <P>Matches are made by software comparing the meaning of resolutions. They are for fun, not advice, and they can be wrong. A &ldquo;Close enough&rdquo; match means nobody wrote anything very similar yet.</P>
      <H>The rest</H>
      <P>The service is provided as is, with no guarantees. The campaign can change or end at any time. Your data is handled as described in the Privacy tab.</P>
      <H>Questions</H>
      <P>Write to <b className="text-text">{CONTACT_EMAIL}</b>.</P>
    </>
  );
}

export function LegalPage({ tab }: { tab: "privacy" | "terms" }) {
  const t = (id: string, label: string) => (
    <Link href={`/${id}`} aria-current={tab === id ? "page" : undefined}
      className={`min-h-11 flex-1 inline-flex items-center justify-center rounded-[12px] font-bold ${tab === id ? "bg-lime text-bg" : "border-2 border-border2 text-text"}`}>{label}</Link>
  );
  return (
    <main className="mx-auto max-w-[440px] px-4 pt-6 pb-[calc(48px+env(safe-area-inset-bottom))]">
      <Logo />
      <h1 className="display text-[clamp(44px,13vw,64px)] mt-5">The fine print <span className="hl">(but short).</span></h1>
      <div className="flex gap-3 mt-5" role="tablist">{t("privacy", "Privacy")}{t("terms", "Terms")}</div>
      <div className="space-y-3">{tab === "privacy" ? <Privacy /> : <Terms />}</div>
      <p className="text-muted text-xs mt-8 mb-4">Last updated {LEGAL_UPDATED}.</p>
      <SiteFooter />
    </main>
  );
}
