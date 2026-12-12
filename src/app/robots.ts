import type { MetadataRoute } from "next";

const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

// Public pages are crawlable. Private pages carry a noindex tag instead (so Google can read it), and the API/admin are blocked outright.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/admin", "/auth/"] }],
    sitemap: `${site}/sitemap.xml`,
    host: site,
  };
}
