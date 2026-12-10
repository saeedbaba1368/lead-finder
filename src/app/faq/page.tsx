import type { Metadata } from "next";
import { asc } from "drizzle-orm";
import PageHero from "@/components/site/PageHero";
import FaqExplorer, { type FaqRow } from "@/components/site/FaqExplorer";
import { db } from "@/db";
import { faqs } from "@/db/schema";
import { resolveFaqCopy } from "@/lib/public-copy";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "سوالات متداول",
  description:
    `پاسخ رایج‌ترین سوالات درباره واردات، صادرات، ترخیص کالا، رفع تعهد ارزی، مهلت‌ها و هزینه‌های گمرکی — به قلم کارشناسان ${SITE.shortName}.`,
  alternates: { canonical: "/faq" },
};

export default async function FaqPage() {
  let rows: FaqRow[] = [];
  try {
    rows = (await db.select().from(faqs).orderBy(asc(faqs.sortOrder))).map(resolveFaqCopy);
  } catch (err) {
    console.error("faq query failed:", err);
  }

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: rows.slice(0, 12).map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      <PageHero
        breadcrumb={[{ label: "خانه", href: "/" }, { label: "سوالات متداول" }]}
        title="سوالات متداول"
        subtitle={`پاسخ سوال‌هایی که بازرگانان ${SITE.shortName} بیشتر می‌پرسند؛ جستجو کنید یا دسته‌بندی را انتخاب کنید.`}
      />
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 md:px-8">
        <FaqExplorer items={rows} />
      </div>
    </>
  );
}
