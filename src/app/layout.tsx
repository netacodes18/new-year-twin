import type { Metadata, Viewport } from "next";
import { Anton, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const grotesk = Space_Grotesk({ weight: ["400", "500", "700"], subsets: ["latin"], variable: "--font-grotesk", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  openGraph: { images: [{ url: "/api/og", width: 1200, height: 630 }], siteName: "Resolution Twin", type: "website", locale: "en_IN" },
  twitter: { card: "summary_large_image", images: ["/api/og"] },
  applicationName: "Resolution Twin",
  title: "Resolution Twin — find your 2027 twin",
  alternates: { canonical: "./" },
  // Paste the token from Google Search Console (HTML tag method) into NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION.
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } : undefined,
  description: "Write your 2027 resolution. On 31.12 at 9 PM IST, meet the stranger who wrote the same thing.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0d0d0d",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${grotesk.variable}`}>
      <body className="min-h-dvh">{children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
