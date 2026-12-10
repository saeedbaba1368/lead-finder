import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Header from "@/components/site/Header";
import Footer from "@/components/site/Footer";
import MobileCTABar from "@/components/site/MobileCTABar";
import { OFFICES, SITE, SOCIALS } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  verification: {
    google: "X7k7yz3KCEV62qSyC4e3OyMDGXNJ6x43nV_OusyzVuY",
  },
  title: {
    default: `${SITE.name} | واردات، صادرات، ترخیص کالا و رفع تعهد ارزی`,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
  keywords: [
    "ترخیص کالا",
    "واردات کالا",
    "صادرات کالا",
    "رفع تعهد ارزی",
    "گمرک",
    "حمل و نقل بین المللی",
    SITE.name,
  ],
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: SITE.name,
    title: `${SITE.name} | ${SITE.tagline}`,
    description: SITE.description,
    images: [{ url: "/images/hero.jpg", width: 1600, height: 900, alt: `بندر کانتینری — ${SITE.name}` }],
  },
  robots: { index: true, follow: true },
  icons: { icon: SITE.brandMark },
};

export const viewport: Viewport = {
  themeColor: "#0F2D57",
  width: "device-width",
  initialScale: 1,
};

const ORG_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE.name,
  alternateName: SITE.nameEn,
  url: SITE.url,
  logo: `${SITE.url}${SITE.brandMark}`,
  foundingDate: SITE.foundedGregorian,
  telephone: SITE.phonePlain,
  email: SITE.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: SITE.addressStreet,
    addressLocality: OFFICES[0].city,
    addressCountry: OFFICES[0].country,
  },
  sameAs: SOCIALS.map((s) => s.href),
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-dvh bg-white font-sans text-neutral-900">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORG_JSON_LD).replace(/</g, "\\u003c") }}
        />
        {/* Skip to content — accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-primary-900 focus:px-5 focus:py-3 focus:text-white"
        >
          پرش به محتوای اصلی
        </a>
        <Header />
        <main id="main-content" className="pb-[76px] md:pb-0">
          {children}
        </main>
        <Footer />
        <MobileCTABar />
      </body>
    </html>
  );
}
