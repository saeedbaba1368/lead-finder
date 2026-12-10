import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  SquareCheckBig,
  MapPin,
  FileSearch,
  Phone,
  ChevronLeft,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import { LinkButton } from "@/components/site/Button";
import FAQAccordion from "@/components/site/FAQAccordion";
import PostCard from "@/components/site/PostCard";
import PrintButton from "@/components/site/PrintButton";
import { IMPORT_COUNTRY_PAGES, SERVICES, getService } from "@/lib/services";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { faDigits } from "@/lib/format";
import { SITE } from "@/lib/site";
import { resolvePostCopy } from "@/lib/public-copy";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.filter((s) => s.slug !== "customs-clearance").map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return {
    title: service.title,
    description: service.heroSubtitle,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: { title: `${service.title} | ${SITE.name}`, description: service.heroSubtitle },
  };
}

export default async function ServiceDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  let related: (typeof posts.$inferSelect)[] = [];
  try {
    related = await db
      .select()
      .from(posts)
      .where(eq(posts.categorySlug, service.categorySlug))
      .orderBy(desc(posts.publishedAt))
      .limit(3)
      .then((rows) => rows.map(resolvePostCopy));
  } catch (err) {
    console.error("related posts query failed:", err);
  }

  const otherServices = SERVICES.filter((s) => s.slug !== service.slug).slice(0, 3);
  const Icon = service.icon;

  return (
    <>
      {/* ══════ Hero ══════ */}
      <PageHero
        breadcrumb={[
          { label: "خانه", href: "/" },
          { label: "خدمات", href: "/services" },
          { label: service.title },
        ]}
        title={service.heroTitle}
        subtitle={service.heroSubtitle}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <LinkButton href={SITE.onlineClearanceUrl} variant="primary" size="lg">
            {SITE.onlineClearanceLabel}
            <ArrowLeft className="size-5" aria-hidden="true" />
          </LinkButton>
          <LinkButton href="#process" variant="outlineLight" size="lg">
            فرایند کار
            <ArrowLeft className="size-5 rotate-90" aria-hidden="true" />
          </LinkButton>
        </div>
      </PageHero>

      {/* ══════ معرفی خدمت ══════ */}
      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="flex items-center gap-2 text-sm font-extrabold text-secondary-800">
              <Icon className="size-5" strokeWidth={1.8} aria-hidden="true" />
              {service.title}
            </p>
            <h2 className="mt-3 text-2xl font-extrabold leading-10 text-primary-800 md:text-3xl">
              {service.tagline}
            </h2>
            {service.intro.map((paragraph, i) => (
              <p key={i} className="mt-4 leading-8 text-neutral-700">
                {paragraph}
              </p>
            ))}
          </div>
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-primary-100 bg-primary-50/70 p-6">
              <p className="font-extrabold text-primary-900">پاسخ سریع می‌خواهید؟</p>
              <p className="mt-1.5 text-sm leading-7 text-neutral-600">
                کارشناسان {service.title} {SITE.shortName} آماده پاسخگویی هستند.
              </p>
              <a href={SITE.phoneHref} className="mt-4 flex min-h-12 items-center gap-2 font-extrabold text-primary-700">
                <Phone className="size-5" aria-hidden="true" />
                <span dir="ltr">{SITE.phoneDisplay}</span>
              </a>
              <LinkButton href={SITE.onlineClearanceUrl} variant="secondary" size="md" className="mt-2 w-full text-sm">
                {SITE.onlineClearanceLabel}
              </LinkButton>
            </div>
          </aside>
        </div>
      </section>

      {/* ══════ مزایا ══════ */}
      <section className="bg-primary-50/60 py-12 md:py-14" aria-labelledby="benefits-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="benefits-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
            چرا {service.title} با {SITE.shortName}؟
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {service.benefits.map((benefit) => (
              <li
                key={benefit}
                className="flex items-start gap-3 rounded-xl border border-secondary-100 bg-secondary-50 p-4"
              >
                <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-secondary-700" strokeWidth={2} aria-hidden="true" />
                <span className="leading-7 text-neutral-800">{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ══════ فرایند کار (stepper) ══════ */}
      <section id="process" className="bg-white py-12 md:py-16" aria-labelledby="process-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="process-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
            فرایند کار ما
          </h2>
          <p className="mt-2 text-neutral-600">از اولین تماس تا تحویل نهایی، قدم‌به‌قدم کنار شما هستیم.</p>
          <ol className="mt-10 flex flex-col gap-6 md:flex-row md:gap-0">
            {service.process.map((step, i) => (
              <li key={i} className="relative flex items-start gap-4 md:flex-1 md:flex-col md:items-center md:text-center">
                {/* connector line */}
                {i < service.process.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute right-[23px] top-12 h-[calc(100%-8px)] w-0.5 bg-secondary-500/40 md:right-auto md:top-6 md:h-0.5 md:w-full md:translate-x-1/2"
                  />
                )}
                <span className="z-10 flex size-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary-600 to-secondary-600 text-lg font-extrabold text-white ring-4 ring-white">
                  {faDigits(i + 1)}
                </span>
                <span className="md:mt-4 md:px-2">
                  <span className="block font-extrabold text-primary-900">{step.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-neutral-600">{step.description}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ══════ مدارک + پوشش ══════ */}
      <section className="soft-gradient py-12 md:py-14">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:px-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-primary-100 bg-white p-6 shadow-soft lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-xl font-extrabold text-primary-900">
                <SquareCheckBig className="size-6 text-secondary-700" aria-hidden="true" />
                مدارک لازم
              </h2>
              <PrintButton />
            </div>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {service.documents.map((doc) => (
                <li key={doc} className="flex items-start gap-2 text-sm leading-7 text-neutral-800">
                  <SquareCheckBig className="mt-1 size-4 shrink-0 text-primary-600" aria-hidden="true" />
                  {doc}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-primary-100 bg-white p-6 shadow-soft lg:col-span-5">
            <h2 className="flex items-center gap-2 text-xl font-extrabold text-primary-900">
              <MapPin className="size-6 text-secondary-700" aria-hidden="true" />
              پوشش خدمات
            </h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {service.coverage.map((item) => (
                <span key={item} className="inline-flex h-9 items-center rounded-full border border-secondary-700/30 bg-secondary-50 px-4 text-sm font-bold text-secondary-800">
                  {item}
                </span>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-primary-50 p-3 text-xs leading-6 text-primary-800">
              <FileSearch className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              اگر مقصد یا خدمت شما در این فهرست نیست، تماس بگیرید — احتمالاً باز هم می‌توانیم راه‌حل داشته باشیم.
            </p>
          </div>
        </div>
      </section>

      {/* ══════ راهنماهای تخصصی واردات بر اساس کشور ══════ */}
      {service.slug === "import" && (
        <section className="bg-white border-b border-primary-100/70 py-12 md:py-16" aria-labelledby="import-countries-heading">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
            <h2 id="import-countries-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
              راهنماهای تخصصی واردات کالا بر اساس کشور
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-neutral-600">
              شرایط تأمین‌کننده‌یابی، اسناد تجاری، روش‌های حمل و الزامات قانونی برای مبدأهای پرتردد واردات را در صفحات اختصاصی زیر مطالعه کنید:
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {IMPORT_COUNTRY_PAGES.map((country) => (
                <Link
                  key={country.href}
                  href={country.href}
                  className="group flex flex-col justify-between rounded-2xl border border-primary-100 bg-primary-50/35 p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary-500/40 hover:bg-white hover:shadow-lift"
                >
                  <div>
                    <span className="inline-block rounded-full bg-secondary-50 px-3 py-1 text-xs font-bold text-secondary-800">
                      {country.badge}
                    </span>
                    <h3 className="mt-3 text-lg font-extrabold text-primary-900">{country.title}</h3>
                    <p className="mt-1.5 text-xs leading-6 text-neutral-600">{country.summary}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-primary-600 group-hover:text-primary-700">
                    مطالعه راهنمای {country.shortLabel}
                    <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════ سوالات متداول این خدمت ══════ */}
      <section className="bg-white py-12 md:py-16" aria-labelledby="service-faq-heading">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 md:px-8">
          <h2 id="service-faq-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
            سوالات متداول {service.shortTitle}
          </h2>
          <div className="mt-6">
            <FAQAccordion items={service.serviceFaqs} />
          </div>
        </div>
      </section>

      {/* ══════ مقالات مرتبط ══════ */}
      {related.length > 0 && (
        <section className="bg-primary-50/50 py-12 md:py-14" aria-labelledby="related-heading">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
            <div className="flex items-center justify-between gap-4">
              <h2 id="related-heading" className="text-2xl font-extrabold text-primary-800">مقالات مرتبط</h2>
              <Link href="/blog" className="inline-flex min-h-11 items-center gap-1.5 font-bold text-primary-600">
                همه مقالات
                <ChevronLeft className="size-5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ══════ سامانه ترخیص آنلاین ══════ */}
      <section data-hide-sticky className="cta-gradient py-12 md:py-16" aria-labelledby="service-online-heading">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center md:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-white/80">سامانه آنلاین {SITE.shortName}</p>
            <h2 id="service-online-heading" className="mt-2 text-2xl font-extrabold leading-10 text-white md:text-3xl">
              <a href={SITE.onlineClearanceUrl} className="underline-offset-4 hover:underline">
                {SITE.onlineClearanceLabel}
              </a>
            </h2>
            <p className="mt-3 leading-8 text-white/85">
              برای استفاده از خدمات {SITE.onlineClearanceLabel}، به سامانه {SITE.onlinePlatformName} مراجعه کنید.
            </p>
          </div>
          <LinkButton href={SITE.onlineClearanceUrl} variant="primary" size="lg" className="w-full shrink-0 sm:w-auto">
            {SITE.onlineClearanceLabel}
            <ArrowLeft className="size-5" aria-hidden="true" />
          </LinkButton>
        </div>
      </section>

      {/* ══════ سایر خدمات ══════ */}
      <section className="bg-white py-12 md:py-14" aria-labelledby="other-services-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="other-services-heading" className="text-2xl font-extrabold text-primary-800">سایر خدمات {SITE.shortName}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {otherServices.map((s) => {
              const OtherIcon = s.icon;
              return (
                <Link
                  key={s.slug}
                  href={s.href}
                  className="group flex items-center gap-4 rounded-2xl border border-primary-100 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 text-white">
                    <OtherIcon className="size-7" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-extrabold text-primary-900">{s.title}</span>
                    <span className="mt-1 flex items-center gap-1 text-xs font-bold text-primary-600">
                      مشاهده جزئیات
                      <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
