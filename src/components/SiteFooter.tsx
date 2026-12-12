import Link from "next/link";

/** Small link row for pages that would otherwise be dead ends. */
export function SiteFooter() {
  return (
    <nav aria-label="Site" className="flex flex-wrap gap-x-5 border-t border-border pt-4 text-sm text-muted">
      <Link href="/" className="min-h-11 inline-flex items-center underline">Home</Link>
      <Link href="/#how" className="min-h-11 inline-flex items-center underline">How it works</Link>
      <Link href="/privacy" className="min-h-11 inline-flex items-center underline">Privacy</Link>
      <Link href="/terms" className="min-h-11 inline-flex items-center underline">Terms</Link>
    </nav>
  );
}
