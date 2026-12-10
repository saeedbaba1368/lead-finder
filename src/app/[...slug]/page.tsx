import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, FileCheck2, Globe2, Phone } from "lucide-react";
import PageHero, { type Crumb } from "@/components/site/PageHero";
import { LinkButton } from "@/components/site/Button";
import { getContentPage, splitContentHtmlAtMiddleHeading } from "@/lib/contentPages";
import { CUSTOMS_CLEARANCE_SUBPAGES, IMPORT_COUNTRY_PAGES } from "@/lib/services";
import { SITE } from "@/lib/site";

/** Config-driven landing pages: no source change is needed to publish a new URL. */
export const dynamic = "force-dynamic";


function ConsultationCta({ variant, title }: { variant: "customs" | "import"; title: string }) {
  const isImport = variant === "import";
  return (
    <section
      data-hide-sticky
      className="cta-gradient py-12 md:py-14"
      aria-labelledby={isImport ? "import-cta-heading" : "subpage-cta-heading"}
    >
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center md:px-8">
        <div className="max-w-xl">
          <h2 id={isImport ? "import-cta-heading" : "subpage-cta-heading"} className="text-2xl font-extrabold leading-10 text-white">
            نیاز به مشاوره تخصصی برای {title} دارید؟
          </h2>
          <p className="mt-2 text-sm leading-7 text-white/85">
            {isImport
              ? <>کارشناسان بازرگانی {SITE.name} پیش از خرید، امکان واردات، کد تعرفه و اسناد محموله شما را بررسی می‌کنند.</>
              : <>کارشناسان گمرکی {SITE.name} پیش از رسیدن محموله، اسناد و شرایط اظهار کالای شما را بررسی می‌کنند.</>}
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <LinkButton href="/contact" variant="primary" size="lg">
            {isImport ? "درخواست مشاوره واردات" : "مشاوره و تماس با ما"}
            <ArrowLeft className="size-5" aria-hidden="true" />
          </LinkButton>
          <a
            href={SITE.phoneHref}
            className="inline-flex h-14 items-center justify-center gap-2 rounded-lg border-2 border-white/70 px-6 font-bold text-white transition hover:bg-white/10"
          >
            <Phone className="size-5" aria-hidden="true" />
            <span dir="ltr">{SITE.phoneDisplay}</span>
          </a>
        </div>
      </div>
    </section>
  );
}

type PageProps = { params: Promise<{ slug: string[] }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = getContentPage(slug);
  if (!page) return { title: "صفحه یافت نشد" };
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: page.canonical },
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: SITE.name,
      title: `${page.title} | ${SITE.name}`,
      description: page.description,
      url: page.canonical,
    },
  };
}

export default async function ContentHtmlPage({ params }: PageProps) {
  const { slug } = await params;
  const page = getContentPage(slug);
  if (!page) notFound();

  const isCustomsSection = page.matchKey.startsWith("/tarkhis-kala/");
  const isImportSection = page.matchKey.startsWith("/import/");
  const breadcrumb: Crumb[] = isCustomsSection
    ? [
        { label: "خانه", href: "/" },
        { label: "ترخیص کالا", href: "/tarkhis-kala/" },
        { label: page.title },
      ]
    : isImportSection
      ? [
          { label: "خانه", href: "/" },
          { label: "واردات کالا", href: "/services/import" },
          { label: page.title },
        ]
      : [{ label: "خانه", href: "/" }, { label: page.title }];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumb.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.label,
      item: item.href ? `${SITE.url}${item.href === "/" ? "" : item.href}` : page.canonical,
    })),
  };

  const relatedCustomsPages = isCustomsSection
    ? CUSTOMS_CLEARANCE_SUBPAGES.filter((item) => item.href.replace(/\/+$/, "") !== page.matchKey)
    : [];
  const relatedImportPages = isImportSection
    ? IMPORT_COUNTRY_PAGES.filter((item) => item.href.replace(/\/+$/, "") !== page.matchKey)
    : [];
  const showConsultationCta = isCustomsSection || isImportSection;
  const { before: contentBefore, after: contentAfter } = showConsultationCta
    ? splitContentHtmlAtMiddleHeading(page.html)
    : { before: page.html, after: "" };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <PageHero
        breadcrumb={breadcrumb}
        title={page.title}
        subtitle={page.description}
        titleTag={page.hasH1 ? "p" : "h1"}
      />
      <section className={contentAfter ? "bg-white pb-0 pt-10 md:pt-14" : "bg-white py-10 md:py-14"}>
        <div className="mx-auto max-w-3xl px-4 sm:px-6 md:px-8">
          <article
            dir="rtl"
            lang="fa"
            className="content-prose"
            dangerouslySetInnerHTML={{ __html: contentBefore }}
          />
        </div>
      </section>

      {showConsultationCta && (
        <ConsultationCta variant={isImportSection ? "import" : "customs"} title={page.title} />
      )}

      {contentAfter && (
        <section className="bg-white pb-10 pt-0 md:pb-14">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 md:px-8">
            <article
              dir="rtl"
              lang="fa"
              className="content-prose"
              dangerouslySetInnerHTML={{ __html: contentAfter }}
            />
          </div>
        </section>
      )}

      {isCustomsSection && (
        <>
          <section className="soft-gradient border-t border-primary-100/70 py-12 md:py-14" aria-labelledby="customs-nav-heading">
            <div className="mx-auto max-w-5xl px-4 sm:px-6 md:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 id="customs-nav-heading" className="text-xl font-extrabold text-primary-900 md:text-2xl">
                    سایر راهنماها و خدمات بخش ترخیص کالا
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    مشاهده صفحه اصلی خدمات ترخیص و مسیرهای تخصصی واردات و گمرکات اجرایی کشور
                  </p>
                </div>
                <Link
                  href="/tarkhis-kala/"
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-600 px-5 text-sm font-extrabold text-white transition hover:bg-primary-700"
                >
                  <FileCheck2 className="size-4" aria-hidden="true" />
                  صفحه اصلی ترخیص کالا
                  <ArrowLeft className="size-4" aria-hidden="true" />
                </Link>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {relatedCustomsPages.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    className="group flex flex-col justify-between rounded-2xl border border-primary-100 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary-500/40 hover:shadow-lift"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-secondary-50 px-3 py-1 text-xs font-bold text-secondary-800">
                        {sub.group === "country" ? "مبدأ واردات" : sub.group === "advisory" ? "حل اختلاف و مشاوره" : "گمرک اجرایی"}
                      </span>
                      <h3 className="mt-3 font-extrabold text-primary-900">{sub.title}</h3>
                      <p className="mt-1.5 text-xs leading-6 text-neutral-600">{sub.summary}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-primary-600 group-hover:text-primary-700">
                      مطالعه راهنما
                      <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

        </>
      )}

      {isImportSection && (
        <>
          <section className="soft-gradient border-t border-primary-100/70 py-12 md:py-14" aria-labelledby="import-nav-heading">
            <div className="mx-auto max-w-5xl px-4 sm:px-6 md:px-8">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 id="import-nav-heading" className="text-xl font-extrabold text-primary-900 md:text-2xl">
                    سایر راهنماهای واردات کالا بر اساس کشور
                  </h2>
                  <p className="mt-1 text-sm text-neutral-600">
                    مقایسه مبدأهای تجاری و دسترسی به خدمات واردات و ترخیص کالا در {SITE.name}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/services/import"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-primary-600 px-5 text-sm font-extrabold text-white transition hover:bg-primary-700"
                  >
                    <Globe2 className="size-4" aria-hidden="true" />
                    صفحه خدمات واردات کالا
                    <ArrowLeft className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/tarkhis-kala/"
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-primary-600/30 bg-white px-4 text-sm font-bold text-primary-800 transition hover:bg-primary-50"
                  >
                    <FileCheck2 className="size-4" aria-hidden="true" />
                    بخش ترخیص کالا
                  </Link>
                </div>
              </div>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {relatedImportPages.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col justify-between rounded-2xl border border-primary-100 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary-500/40 hover:shadow-lift"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-primary-50 px-3 py-1 text-xs font-bold text-primary-800">
                        {item.badge}
                      </span>
                      <h3 className="mt-3 font-extrabold text-primary-900">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-6 text-neutral-600">{item.summary}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-primary-600 group-hover:text-primary-700">
                      مطالعه راهنمای {item.shortLabel}
                      <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

        </>
      )}
    </>
  );
}
