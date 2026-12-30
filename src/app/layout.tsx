import type { Metadata, Viewport } from "next";
import {
  Manrope,
  Plus_Jakarta_Sans,
  Noto_Sans_Gujarati,
  Noto_Sans_Devanagari,
} from "next/font/google";
import { AppProviders } from "@/components/providers/app-providers";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CompareTray } from "@/components/layout/compare-tray";
import { Analytics } from "@vercel/analytics/next";
import { organizationJsonLd, safeJsonLd, websiteJsonLd } from "@/lib/seo-schema";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const notoGujarati = Noto_Sans_Gujarati({
  subsets: ["gujarati"],
  variable: "--font-noto-gujarati",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari"],
  variable: "--font-noto-devanagari",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#0B1324",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://skyline-real-estate-3d.vercel.app"
  ),
  title: {
    default: "SKYLINE — Discover. Visualize. Select. Book. | 3D Real Estate India",
    template: "%s | SKYLINE 3D Real Estate",
  },
  description:
    "India's premier luxury 3D real estate marketplace and interactive apartment booking platform. Explore towers in real-time 3D, compare floor plans, calculate EMIs, and book securely with RERA transparency.",
  keywords: [
    "3D real estate India",
    "luxury apartments Ahmedabad Mumbai Bengaluru",
    "3D building explorer",
    "RERA apartment booking",
    "SKYLINE Residency",
  ],
  openGraph: {
    title: "SKYLINE — Discover Your Dream Home in 3D",
    description:
      "Explore luxury Indian towers in real-time 3D, inspect floor plans, calculate EMIs, and reserve apartments securely in INR.",
    type: "website",
    locale: "en_IN",
    siteName: "SKYLINE 3D Real Estate",
    images: [
      {
        url: "/images/hero-skyline.jpg",
        width: 1600,
        height: 900,
        alt: "SKYLINE Luxury 3D Real Estate Towers",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SKYLINE — Discover. Visualize. Select. Book.",
    description:
      "India's luxury 3D real estate & apartment booking platform.",
    images: ["/images/hero-skyline.jpg"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${jakarta.variable} ${notoGujarati.variable} ${notoDevanagari.variable}`}
    >
      <body className="font-sans antialiased bg-alabaster text-charcoal min-h-screen flex flex-col">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(organizationJsonLd()) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(websiteJsonLd()) }}
        />
        <AppProviders>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
          <CompareTray />
        </AppProviders>
        <Analytics />
      </body>
    </html>
  );
}
