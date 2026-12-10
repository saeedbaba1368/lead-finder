import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  Phone,
  ShieldCheck,
  FileCheck2,
  FolderTree,
  Globe2,
  Sparkles,
} from "lucide-react";
import { db } from "@/db";
import { posts, faqs } from "@/db/schema";
import { desc, asc } from "drizzle-orm";
import { LinkButton } from "@/components/site/Button";
import FAQAccordion from "@/components/site/FAQAccordion";
import Testimonials from "@/components/site/Testimonials";
import StatsBand from "@/components/site/StatsBand";
import PostCard from "@/components/site/PostCard";
import { CUSTOMS_CLEARANCE_SUBPAGES, IMPORT_COUNTRY_PAGES, SERVICES } from "@/lib/services";
import { CLIENT_LOGOS, COMPANY_TIMELINE, OFFICES, SITE, siteConfig } from "@/lib/site";
import { faDigits } from "@/lib/format";
import { resolveFaqCopy, resolvePostCopy } from "@/lib/public-copy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: {
    canonical: SITE.url,
  },
};

const TIMELINE = COMPANY_TIMELINE.filter((milestone) => milestone.summary);
const { experience, clearances } = siteConfig.stats;

export default async function HomePage() {
  let latestPosts: (typeof posts.$inferSelect)[] = [];
  let homeFaqs: (typeof faqs.$inferSelect)[] = [];
  try {
    [latestPosts, homeFaqs] = await Promise.all([
      db.select().from(posts).orderBy(desc(posts.featured), desc(posts.publishedAt)).limit(3).then((rows) => rows.map(resolvePostCopy)),
      db.select().from(faqs).orderBy(asc(faqs.sortOrder)).limit(5).then((rows) => rows.map(resolveFaqCopy)),
    ]);
  } catch (err) {
    console.error("home query failed:", err);
  }

  const faqJsonLd = homeFaqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: homeFaqs.map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
      }
    : null;

  return (
    <>
      {faqJsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      )}

      {/* ═══════════ ۱) HERO ═══════════ */}
      <section className="hero-gradient relative overflow-hidden">
        <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-28 top-24 size-80 rounded-full bg-secondary-500/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-24 bottom-0 size-96 rounded-full bg-primary-500/25 blur-3xl" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-4 pb-12 pt-24 sm:px-6 md:gap-12 md:px-8 md:pb-16 md:pt-28 lg:grid-cols-12 lg:px-12 lg:pb-20">
          {/* Text */}
          <div className="lg:col-span-6">
            <span className="inline-flex h-10 items-center gap-2 rounded-full border border-secondary-500/40 bg-secondary-500/15 px-4 text-sm font-bold text-secondary-100">
              <ShieldCheck className="size-5 text-secondary-500" strokeWidth={2} aria-hidden="true" />
              بیش از {faDigits(experience.value)} {experience.label}
            </span>
            <h1 className="mt-5 text-[2.05rem] font-extrabold leading-[1.35] tracking-tight text-white sm:text-5xl sm:leading-[1.28] lg:text-[3.4rem] lg:leading-[1.22]">
              {SITE.heroTagline.firstLine}
              {SITE.heroTagline.accent && (
                <>
                  <br />
                  {SITE.heroTagline.lead}<span className="text-accent-500">{SITE.heroTagline.accent}</span>
                </>
              )}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/85">
              از سفارش در مبدأ تا ترخیص در گمرک و رفع تعهد ارزی، {SITE.name} تمام مسیر را برای
              شما هموار می‌کند تا شما فقط روی رشد کسب‌وکارتان تمرکز کنید.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <LinkButton href={SITE.onlineClearanceUrl} variant="primary" size="lg" className="w-full sm:w-auto">
                {SITE.onlineClearanceLabel}
                <ArrowLeft className="size-5" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/contact" variant="outlineLight" size="lg" className="w-full sm:w-auto">
                <Phone className="size-5" aria-hidden="true" />
                تماس با ما
              </LinkButton>
            </div>
            {/* Trust line */}
            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/80">
              {["مشاوره رایگان", `پاسخ در کمتر از ${SITE.responseTime}`, "پیگیری آنلاین پرونده"].map((item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-5 text-secondary-500" strokeWidth={2.2} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Visual */}
          <div className="relative mx-auto w-full max-w-md lg:col-span-6 lg:max-w-none">
            <Image
              src="/images/hero.jpg"
              alt={`کشتی کانتینری در بندر کانتینری هنگام بارگیری — ${SITE.name}`}
              width={1280}
              height={960}
              priority
              className="aspect-[4/3] w-full rounded-3xl border border-white/15 object-cover shadow-lift sm:aspect-[5/4]"
            />
            {/* Floating card: track record */}
            <div className="absolute -start-2 top-6 flex items-center gap-3 rounded-2xl border border-primary-100 bg-white/95 p-3 pe-4 shadow-lift backdrop-blur sm:-start-5 sm:p-4">
              <span className="flex size-12 items-center justify-center rounded-xl bg-secondary-50">
                <FileCheck2 className="size-7 text-secondary-700" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xl font-extrabold leading-6 text-primary-900">{faDigits(clearances.value)}{clearances.suffix}</span>
                <span className="mt-1 block text-[0.7rem] font-semibold text-neutral-600">{clearances.label}</span>
              </span>
            </div>
            {/* Floating card: coverage */}
            <div className="absolute -end-2 bottom-8 rounded-2xl border border-accent-600/50 bg-accent-500 p-3 px-4 text-primary-900 shadow-cta sm:-end-4">
              <p className="text-sm font-extrabold">همه گمرکات کشور</p>
              <p className="mt-0.5 text-[0.7rem] font-bold text-primary-800/90">شهید رجایی · امام خمینی · بوشهر · بازرگان و…</p>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ ۲) معرفی شرکت ═══════════ */}
      <section className="overflow-hidden bg-white py-14 md:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 md:px-8 lg:grid-cols-12 lg:gap-14 lg:px-12">
          <div className="relative lg:col-span-5">
            <Image
              src="/images/about-team.jpg"
              alt={`تیم ${SITE.name} در حال بررسی اسناد محموله در ${OFFICES[0].label} ${OFFICES[0].city}`}
              width={900}
              height={760}
              className="aspect-[5/5.6] w-full rounded-3xl object-cover shadow-lift"
            />
            <div className="absolute -bottom-5 end-5 rounded-2xl border border-accent-600/50 bg-accent-500 px-5 py-4 text-center shadow-cta">
              <p className="text-2xl font-extrabold leading-none text-primary-900">از {SITE.foundedDisplay}</p>
              <p className="mt-1 text-[0.7rem] font-bold text-primary-800">در کنار بازرگانان ایرانی</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <span className="inline-flex h-9 items-center rounded-full bg-primary-50 px-4 text-sm font-bold text-primary-700">
              درباره {SITE.shortName}
            </span>
            <h2 className="mt-4 text-3xl font-extrabold leading-[1.4] text-primary-800 md:text-4xl">
              شریک مطمئن تجارت شما از {SITE.foundedDisplay}
            </h2>
            <p className="mt-4 max-w-2xl leading-8 text-neutral-700">
              {SITE.name} فعالیت خود را با یک هدف ساده آغاز کرد: اینکه تجارت بین‌الملل برای
              بازرگانان ایرانی پیچیده و پرریسک نباشد. امروز با تیمی متخصص در امور گمرکی،
              بازرگانی و ارزی، همراه صدها کسب‌وکار در مسیر واردات و صادرات هستیم و هر پرونده را
              مثل پرونده خودمان پیگیری می‌کنیم.
            </p>
            {/* Timeline */}
            <ol className="mt-6 max-w-xl border-r-2 border-secondary-500/50 pr-6">
              {TIMELINE.map((t) => (
                <li key={t.year} className="relative flex items-baseline gap-4 py-2">
                  <span aria-hidden="true" className="absolute -right-[31px] top-4 size-3 rounded-full border-2 border-white bg-secondary-600 ring-2 ring-secondary-500/40" />
                  <span className="shrink-0 rounded-full bg-secondary-100 px-3 py-1 text-sm font-extrabold text-secondary-800">
                    {t.year}
                  </span>
                  <span className="leading-7 text-neutral-700">{t.summary}</span>
                </li>
              ))}
            </ol>
            <Link
              href="/about"
              className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-lg px-2 font-extrabold text-primary-600 transition hover:text-primary-700"
            >
              بیشتر درباره ما
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════ ۳) خدمات ═══════════ */}
      <section className="soft-gradient py-14 md:py-20" aria-labelledby="services-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="services-heading" className="text-3xl font-extrabold text-primary-800 md:text-4xl">
                خدمات ما
              </h2>
              <p className="mt-2 max-w-md leading-7 text-neutral-600">
                هر مرحله از تجارت شما را با دقت و شفافیت مدیریت می‌کنیم.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex min-h-12 items-center gap-2 rounded-lg font-extrabold text-primary-600 transition hover:text-primary-700"
            >
              مشاهده همه خدمات
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
          </div>

          {/* Cards — horizontal scroll on mobile, grid on desktop */}
          <div className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 no-scrollbar md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-4">
            {SERVICES.map((service) => {
              const Icon = service.icon;
              return (
                <Link
                  key={service.slug}
                  href={service.href}
                  className="service-card group flex w-[82%] shrink-0 snap-start flex-col rounded-2xl border border-primary-100 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lift sm:w-[60%] md:w-auto"
                >
                  <span className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 text-white shadow-soft">
                    <Icon className="size-8" strokeWidth={1.7} aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-xl font-extrabold text-primary-900">{service.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-neutral-600">{service.cardText}</p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-extrabold text-primary-600 transition-colors group-hover:text-primary-700">
                    جزئیات خدمت
                    <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════ ۳.۱) بخش‌های تخصصی ترخیص کالا ═══════════ */}
      <section id="specialized-customs" className="bg-white py-14 md:py-16" aria-labelledby="specialized-customs-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-12">
          <div className="rounded-3xl border border-primary-100 bg-gradient-to-b from-primary-50/90 to-white p-5 shadow-soft sm:p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3 sm:items-center">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary-600 text-white sm:size-12">
                  <FolderTree className="size-5 sm:size-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="specialized-customs-heading" className="text-xl font-extrabold text-primary-900 sm:text-2xl md:text-3xl">
                    بخش‌های تخصصی ترخیص کالا
                  </h2>
                  <p className="mt-1 text-sm leading-7 text-neutral-600">
                    دسترسی مستقیم به راهنمای کشورها و گمرکات اجرایی
                  </p>
                </div>
              </div>
              <Link
                href="/tarkhis-kala/"
                className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg text-sm font-extrabold text-primary-600 transition hover:text-primary-700"
              >
                صفحه اصلی ترخیص کالا
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <nav aria-label="زیرمجموعه‌های ترخیص کالا" className="mt-6">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-primary-900 px-4 py-2.5 text-sm font-extrabold text-white">
                <span>ترخیص کالا</span>
                <span className="text-xs font-semibold text-primary-100">
                  {faDigits(CUSTOMS_CLEARANCE_SUBPAGES.length)} راهنمای تخصصی
                </span>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {CUSTOMS_CLEARANCE_SUBPAGES.map((sub) => (
                  <li key={sub.href}>
                    <Link
                      href={sub.href}
                      className="group flex h-full min-h-12 flex-col justify-between gap-2.5 rounded-xl border border-primary-100 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-500 hover:bg-primary-50/70 hover:shadow-soft"
                    >
                      <div>
                        <span className="inline-block rounded-full bg-secondary-50 px-2.5 py-0.5 text-[0.7rem] font-bold text-secondary-800">
                          {sub.group === "country"
                            ? "مبدأ واردات"
                            : sub.group === "advisory"
                              ? "حل اختلاف و مشاوره"
                              : "گمرک اجرایی"}
                        </span>
                        <h3 className="mt-2 text-sm font-extrabold leading-6 text-primary-900">
                          {sub.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 transition-colors group-hover:text-primary-800">
                        مشاهده راهنما
                        <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      {/* ═══════════ ۳.۲) بخش‌های تخصصی واردات کالا ═══════════ */}
      <section id="specialized-import" className="soft-gradient py-14 md:py-16" aria-labelledby="specialized-import-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-12">
          <div className="rounded-3xl border border-primary-100 bg-gradient-to-b from-white to-primary-50/70 p-5 shadow-soft sm:p-6 md:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3 sm:items-center">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary-700 text-white sm:size-12">
                  <Globe2 className="size-5 sm:size-6" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="specialized-import-heading" className="text-xl font-extrabold text-primary-900 sm:text-2xl md:text-3xl">
                    بخش‌های تخصصی واردات کالا
                  </h2>
                  <p className="mt-1 text-sm leading-7 text-neutral-600">
                    دسترسی مستقیم به راهنمای واردات از کشورهای مختلف و مسیرهای تأمین کالا
                  </p>
                </div>
              </div>
              <Link
                href="/services/import"
                className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg text-sm font-extrabold text-primary-600 transition hover:text-primary-700"
              >
                صفحه خدمات واردات کالا
                <ArrowLeft className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <nav aria-label="زیرمجموعه‌های واردات کالا" className="mt-6">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-secondary-800 px-4 py-2.5 text-sm font-extrabold text-white">
                <span>واردات کالا</span>
                <span className="text-xs font-semibold text-secondary-100">
                  {faDigits(IMPORT_COUNTRY_PAGES.length)} راهنمای تخصصی
                </span>
              </div>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                {IMPORT_COUNTRY_PAGES.map((country) => (
                  <li key={country.href}>
                    <Link
                      href={country.href}
                      className="group flex h-full min-h-12 flex-col justify-between gap-2.5 rounded-xl border border-primary-100 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-500 hover:bg-primary-50/70 hover:shadow-soft"
                    >
                      <div>
                        <span className="inline-block rounded-full bg-primary-50 px-2.5 py-0.5 text-[0.7rem] font-bold text-primary-800">
                          {country.badge}
                        </span>
                        <h3 className="mt-2 text-sm font-extrabold leading-6 text-primary-900">
                          {country.title}
                        </h3>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 transition-colors group-hover:text-primary-800">
                        مشاهده راهنما
                        <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </div>
        </div>
      </section>

      {/* ═══════════ ۴) آمار ═══════════ */}
      <StatsBand />

      {/* ═══════════ ۵) مشتریان ═══════════ */}
      <section className="border-b border-neutral-100 bg-white py-12 md:py-16" aria-labelledby="clients-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-12">
          <h2 id="clients-heading" className="text-center text-sm font-extrabold uppercase tracking-widest text-neutral-500">
            به ما اعتماد کرده‌اند
          </h2>
          <div
            dir="ltr"
            className="marquee-wrap no-scrollbar mt-6 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]"
          >
            <div className="animate-marquee flex w-max gap-4">
              {[...CLIENT_LOGOS, ...CLIENT_LOGOS].map((name, i) => (
                <span
                  key={i}
                  aria-hidden={i >= CLIENT_LOGOS.length}
                  className="flex h-16 shrink-0 items-center whitespace-nowrap rounded-xl border border-neutral-300/70 bg-neutral-100/60 px-6 text-base font-extrabold text-neutral-500 transition-colors hover:border-primary-500 hover:text-primary-800"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════ ۶) نظرات مشتریان ═══════════ */}
      <section className="soft-gradient py-14 md:py-20" aria-labelledby="testimonials-heading">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-12">
          <h2 id="testimonials-heading" className="text-3xl font-extrabold text-primary-800 md:text-4xl">
            نظر مشتریان ما
          </h2>
          <p className="mt-2 text-neutral-600">بازرگانان راضی بهترین معرفی‌نامه ما هستند.</p>
          <div className="mt-8">
            <Testimonials />
          </div>
        </div>
      </section>

      {/* ═══════════ ۷) مقالات اخیر ═══════════ */}
      {latestPosts.length > 0 && (
        <section className="bg-white py-14 md:py-20" aria-labelledby="articles-heading">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 lg:px-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="articles-heading" className="flex items-center gap-3 text-3xl font-extrabold text-primary-800 md:text-4xl">
                  <Sparkles className="size-7 text-secondary-600" strokeWidth={1.7} aria-hidden="true" />
                  دانستنی‌های تجارت
                </h2>
                <p className="mt-2 text-neutral-600">آخرین مقالات و تحلیل‌های تیم {SITE.shortName}</p>
              </div>
              <Link
                href="/blog"
                className="inline-flex min-h-12 items-center gap-2 rounded-lg font-extrabold text-primary-600 transition hover:text-primary-700"
              >
                همه مقالات
                <ArrowLeft className="size-5" aria-hidden="true" />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════ ۸) سوالات متداول ═══════════ */}
      {homeFaqs.length > 0 && (
        <section className="bg-primary-50 py-14 md:py-20" aria-labelledby="faq-heading">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 md:px-8">
            <h2 id="faq-heading" className="text-center text-3xl font-extrabold text-primary-800 md:text-4xl">
              سوالات پرتکرار
            </h2>
            <p className="mx-auto mt-2 max-w-md text-center text-neutral-600">
              پاسخ رایج‌ترین سوالات درباره واردات، ترخیص و رفع تعهد ارزی
            </p>
            <div className="mt-8">
              <FAQAccordion items={homeFaqs.map((f) => ({ question: f.question, answer: f.answer }))} />
            </div>
            <div className="mt-6 text-center">
              <LinkButton href="/faq" variant="outline">
                مشاهده همه سوالات
                <ChevronLeft className="size-5" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
        </section>
      )}

      {/* ═══════════ ۹) سامانه ترخیص آنلاین ═══════════ */}
      <section id="online-clearance" data-hide-sticky className="cta-gradient relative overflow-hidden py-14 md:py-20" aria-labelledby="online-clearance-heading">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 md:px-8 lg:grid-cols-12 lg:px-12">
          <div className="on-dark lg:col-span-5">
            <h2 id="online-clearance-heading" className="text-3xl font-extrabold leading-[1.4] text-white md:text-4xl md:leading-[1.4]">
              پروژه بعدی‌تان را
              <br />
              با ما شروع کنید
            </h2>
            <ul className="mt-6 space-y-4">
              {[
                "مشاوره تخصصی برای امور گمرکی",
                "همراهی کارشناسان در مسیر ترخیص کالا",
                `دسترسی آسان به سامانه آنلاین ${SITE.shortName}`,
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-white">
                  <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-accent-500" strokeWidth={2.2} aria-hidden="true" />
                  <span className="leading-8">{item}</span>
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t border-white/20 pt-6">
              <p className="text-sm font-semibold text-white/70">ترجیح می‌دهید تماس بگیرید؟</p>
              <a href={SITE.phoneHref} className="mt-2 inline-flex items-center gap-3 text-accent-500 transition hover:text-accent-100">
                <Phone className="size-7" aria-hidden="true" />
                <span dir="ltr" className="text-3xl font-extrabold tracking-wide">{SITE.phoneDisplay}</span>
              </a>
              <p className="mt-2 text-xs text-white/65">{SITE.hoursDash}</p>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="rounded-3xl border border-white/40 bg-white p-6 shadow-lift md:p-10">
              <span className="flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-secondary-500 text-white shadow-soft">
                <FileCheck2 className="size-8" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <p className="mt-5 text-sm font-bold text-secondary-700">سامانه آنلاین {SITE.shortName}</p>
              <h3 className="mt-2 text-2xl font-extrabold leading-9 text-primary-900">
                <a href={SITE.onlineClearanceUrl} className="underline-offset-4 hover:underline">
                  {SITE.onlineClearanceLabel}
                </a>
              </h3>
              <p className="mt-3 max-w-xl leading-8 text-neutral-600">
                برای استفاده از خدمات {SITE.onlineClearanceLabel}، وارد سامانه {SITE.onlinePlatformName} شوید.
              </p>
              <div className="mt-6 rounded-xl border border-primary-100 bg-primary-50 px-4 py-3 text-sm text-primary-700">
                نشانی سامانه: <span dir="ltr" className="inline-block font-bold">{SITE.onlineClearanceHost}</span>
              </div>
              <LinkButton href={SITE.onlineClearanceUrl} variant="primary" size="lg" className="mt-5 w-full sm:w-auto">
                {SITE.onlineClearanceLabel}
                <ArrowLeft className="size-5" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
