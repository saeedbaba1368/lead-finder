import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  SquareCheckBig,
  MapPin,
  FileSearch,
  Phone,
  ChevronLeft,
  Globe2,
  Landmark,
  Scale,
  ReceiptText,
  FolderTree,
  AlertCircle,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import { LinkButton } from "@/components/site/Button";
import FAQAccordion from "@/components/site/FAQAccordion";
import PostCard from "@/components/site/PostCard";
import PrintButton from "@/components/site/PrintButton";
import { CUSTOMS_CLEARANCE_SUBPAGES, SERVICES, getService } from "@/lib/services";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { faDigits } from "@/lib/format";
import { SITE } from "@/lib/site";
import { resolvePostCopy } from "@/lib/public-copy";

export const dynamic = "force-dynamic";

const PAGE_URL = `${SITE.url}/tarkhis-kala/`;
const PAGE_TITLE = "ترخیص کالا | خدمات تخصصی ترخیص کالا | سپنتا هلدینگ";
const PAGE_DESCRIPTION =
  "خدمات تخصصی ترخیص کالا از گمرکات اجرایی کشور (بندرعباس، بوشهر، خرمشهر، غرب تهران) و ترخیص محموله‌های وارداتی از چین و دبی همراه با بررسی اسناد، اظهار گمرکی و پیگیری مرحله‌به‌لحظه.";

export const metadata: Metadata = {
  title: {
    absolute: PAGE_TITLE,
  },
  description: PAGE_DESCRIPTION,
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    type: "website",
    locale: "fa_IR",
    siteName: SITE.name,
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    url: PAGE_URL,
  },
};

const EVALUATION_CHANNELS = [
  {
    title: "مسیر سبز گمرکی",
    badgeClass: "bg-secondary-100 text-secondary-800 border-secondary-700/30",
    description:
      "در صورت انطباق اسناد، پیشینه مثبت صاحب کالا و ریسک پایین محموله، ارزیابی سیستمی انجام شده و پروانه پس از تسویه وجوه قانونی صادر می‌شود.",
  },
  {
    title: "مسیر زرد گمرکی",
    badgeClass: "bg-accent-100 text-warning border-accent-600/40",
    description:
      "کارشناس گمرک اسناد ضمیمه اظهارنامه، کد تعرفه (HS Code)، ارزش اظهاری و مجوزهای قانونی استاندارد یا بهداشت را به‌صورت اسنادی بررسی می‌کند.",
  },
  {
    title: "مسیر قرمز گمرکی",
    badgeClass: "bg-primary-100 text-primary-800 border-primary-500/40",
    description:
      "علاوه بر کنترل دقیق اسنادی و ارزش، ارزیابی فیزیکی محموله، نمونه‌برداری آزمایشگاهی یا توزین و شمارش در محوطه گمرکی صورت می‌گیرد.",
  },
];

const COST_CATEGORIES = [
  {
    title: "حقوق ورودی (حقوق گمرکی و سود بازرگانی)",
    description:
      "بر پایه ارزش گمرکی کالا (CIF شامل بهای خرید، کرایه حمل و بیمه) و مأخذ ردیف تعرفه مندرج در کتاب مقررات صادرات و واردات محاسبه و مستقیماً به حساب خزانه واریز می‌شود.",
  },
  {
    title: "مالیات بر ارزش افزوده و عوارض قانونی",
    description:
      "مطابق قوانین مالیاتی جاری بر مبنای مجموع ارزش گمرکی و حقوق ورودی محاسبه می‌شود و بر اساس نوع کالا می‌تواند مشمول معافیت یا نرخ مصوب سالانه باشد.",
  },
  {
    title: "هزینه‌های بندری، تخلیه، بارگیری و انبارداری",
    description:
      "شامل تعرفه خدمات ترمینال، جابه‌جایی کانتینر (THC)، توزین و نگهداری کالا در انبارهای گمرکی یا بندری است که مستقیماً به مدت توقف محموله وابسته است.",
  },
  {
    title: "دموراژ کانتینر و حق‌العمل خدمات ترخیص",
    description:
      "بازنگرداندن به‌موقع کانتینر به کشتیرانی پس از دوره معافیت (Free Time) موجب هزینه دموراژ می‌شود؛ آماده‌سازی اسناد پیش از ورود بار، اصلی‌ترین راه پیشگیری از این هزینه است.",
  },
];

export default async function TarkhisKalaPage() {
  const service = getService("customs-clearance")!;
  const countryPages = CUSTOMS_CLEARANCE_SUBPAGES.filter((p) => p.group === "country");
  const customsOfficePages = CUSTOMS_CLEARANCE_SUBPAGES.filter((p) => p.group === "customs");
  const advisoryPages = CUSTOMS_CLEARANCE_SUBPAGES.filter((p) => p.group === "advisory");
  const otherServices = SERVICES.filter((s) => s.slug !== "customs-clearance");
  const Icon = service.icon;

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
    console.error("customs related posts query failed:", err);
  }

  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: SITE.url },
        { "@type": "ListItem", position: 2, name: "خدمات", item: `${SITE.url}/services` },
        { "@type": "ListItem", position: 3, name: "ترخیص کالا", item: PAGE_URL },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: "خدمات تخصصی ترخیص کالا",
      url: PAGE_URL,
      description: PAGE_DESCRIPTION,
      provider: {
        "@type": "Organization",
        name: SITE.name,
        url: SITE.url,
      },
      areaServed: "IR",
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: service.serviceFaqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answer,
        },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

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
          <LinkButton href="#customs-hierarchy" variant="outlineLight" size="lg">
            مسیرها و گمرکات تخصصی
            <ArrowLeft className="size-5 rotate-90" aria-hidden="true" />
          </LinkButton>
        </div>
      </PageHero>

      {/* ══════ معرفی خدمات ترخیص کالا + ساختار سلسله‌مراتبی بخش ══════ */}
      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 sm:px-6 md:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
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
            <p className="mt-4 leading-8 text-neutral-700">
              در فرآیند بازرگانی خارجی، هماهنگی میان ثبت سفارش، اسناد حمل بین‌المللی، تعیین دقیق ردیف تعرفه (HS Code) و اخذ مجوزهای سازمان‌های هم‌جوار اهمیت تعیین‌کننده‌ای دارد. تیم عملیاتی ما در دفاتر تهران و بندرعباس، پیش از ورود محموله به قلمرو گمرکی، پرونده اسنادی را بررسی می‌کند تا ریسک مغایرت‌های اسنادی و توقف کالا به حداقل برسد.
            </p>

            {/* Quick contact box */}
            <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-primary-100 bg-primary-50/70 p-5 sm:flex-row sm:items-center">
              <div>
                <p className="font-extrabold text-primary-900">پاسخ سریع و بررسی اولیه اسناد</p>
                <p className="mt-1 text-sm text-neutral-600">
                  کارشناسان {service.title} {SITE.shortName} در ساعات کاری پاسخگوی سوالات گمرکی شما هستند.
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <a
                  href={SITE.phoneHref}
                  className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-extrabold text-primary-700 shadow-soft transition hover:bg-primary-100"
                >
                  <Phone className="size-4" aria-hidden="true" />
                  <span dir="ltr">{SITE.phoneDisplay}</span>
                </a>
                <LinkButton href="/contact" variant="secondary" size="sm">
                  درخواست مشاوره
                </LinkButton>
              </div>
            </div>
          </div>

          {/* Navigation Hierarchy Tree */}
          <aside id="customs-hierarchy" className="lg:col-span-5" aria-labelledby="hierarchy-heading">
            <div className="rounded-3xl border border-primary-100 bg-gradient-to-b from-primary-50/90 to-white p-6 shadow-soft">
              <div className="flex items-center gap-2.5">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary-600 text-white">
                  <FolderTree className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 id="hierarchy-heading" className="text-lg font-extrabold text-primary-900">
                    بخش‌های تخصصی ترخیص کالا
                  </h2>
                  <p className="text-xs text-neutral-600">دسترسی مستقیم به راهنمای کشورها و گمرکات اجرایی</p>
                </div>
              </div>

              <nav aria-label="زیرمجموعه‌های ترخیص کالا" className="mt-5">
                <div className="rounded-xl bg-primary-900 px-4 py-2.5 text-sm font-extrabold text-white">
                  ترخیص کالا
                </div>
                <ul className="mt-2 mr-3 space-y-2 border-r-2 border-secondary-500/60 pr-4">
                  {CUSTOMS_CLEARANCE_SUBPAGES.map((sub) => (
                    <li key={sub.href} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -right-[18px] top-1/2 h-0.5 w-3 -translate-y-1/2 bg-secondary-500/60"
                      />
                      <Link
                        href={sub.href}
                        className="group flex items-center justify-between rounded-xl border border-primary-100 bg-white px-3.5 py-2.5 text-sm font-bold text-primary-900 transition hover:border-primary-500 hover:bg-primary-50"
                      >
                        <span>{sub.shortLabel}</span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-primary-600 group-hover:text-primary-800">
                          مشاهده
                          <ArrowLeft className="size-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" aria-hidden="true" />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </aside>
        </div>
      </section>

      {/* ══════ ترخیص کالا از کشورهای مبدأ ══════ */}
      <section className="soft-gradient py-12 md:py-16" aria-labelledby="countries-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-3.5 py-1 text-xs font-extrabold text-primary-800">
                <Globe2 className="size-4" aria-hidden="true" />
                مبدأهای پرتردد واردات
              </span>
              <h2 id="countries-heading" className="mt-3 text-2xl font-extrabold text-primary-800 md:text-3xl">
                ترخیص کالا از کشورهای مبدأ
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-neutral-600">
                شرایط اسنادی، شیوه حمل بین‌المللی و گمرک ورودی بسته به کشور مبدأ متفاوت است. راهنمای اختصاصی هر مسیر را مطالعه کنید:
              </p>
            </div>
            <Link
              href="/services/import"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-extrabold text-primary-600 transition hover:text-primary-800"
            >
              آشنایی با خدمات واردات کالا
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {countryPages.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-3xl border border-primary-100 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-primary-500/50 hover:shadow-lift md:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-secondary-500 text-white">
                      <Globe2 className="size-6" strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-secondary-50 px-3 py-1 text-xs font-bold text-secondary-800">
                      راهنمای جامع مبدأ
                    </span>
                  </div>
                  <h3 className="mt-5 text-xl font-extrabold text-primary-900">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-7 text-neutral-600">{item.summary}</p>
                  <ul className="mt-4 space-y-1.5">
                    {item.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-2 text-xs font-semibold text-neutral-700">
                        <CheckCircle2 className="size-4 shrink-0 text-secondary-700" aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="mt-6 inline-flex items-center gap-2 text-sm font-extrabold text-primary-600 group-hover:text-primary-800">
                  مشاهده راهنمای {item.title}
                  <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ══════ ترخیص کالا در گمرکات اجرایی کشور ══════ */}
      <section className="bg-white py-12 md:py-16" aria-labelledby="customs-offices-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary-100 px-3.5 py-1 text-xs font-extrabold text-secondary-800">
            <Landmark className="size-4" aria-hidden="true" />
            گمرکات تخصصی ایران
          </span>
          <h2 id="customs-offices-heading" className="mt-3 text-2xl font-extrabold text-primary-800 md:text-3xl">
            ترخیص کالا در گمرکات اجرایی کشور
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-neutral-600">
            انتخاب گمرک مقصد بر اساس نوع کالا، شیوه حمل و محل انبار نهایی انجام می‌شود. صفحات اختصاصی چهار گمرک پرتردد کشور را بررسی کنید:
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {customsOfficePages.map((office) => (
              <Link
                key={office.href}
                href={office.href}
                className="group flex flex-col justify-between rounded-3xl border border-primary-100 bg-primary-50/35 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-500/50 hover:bg-white hover:shadow-lift"
              >
                <div>
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary-800 text-white">
                      <Landmark className="size-5" strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <h3 className="text-lg font-extrabold text-primary-900">{office.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-neutral-600">{office.summary}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {office.highlights.map((h) => (
                      <li
                        key={h}
                        className="rounded-full border border-primary-100 bg-white px-3 py-1 text-xs font-semibold text-primary-800"
                      >
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary-600 group-hover:text-primary-800">
                  ورود به صفحه {office.shortLabel}
                  <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          {/* سایر گمرکات تحت پوشش */}
          <div className="mt-8 rounded-2xl border border-primary-100 bg-white p-6 shadow-soft">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-primary-900">
              <MapPin className="size-5 text-secondary-700" aria-hidden="true" />
              پوشش عملیاتی در گمرکات اصلی کشور
            </h3>
            <div className="mt-4 flex flex-wrap gap-2">
              {service.coverage.map((item) => (
                <span
                  key={item}
                  className="inline-flex h-9 items-center rounded-full border border-secondary-700/30 bg-secondary-50 px-4 text-sm font-bold text-secondary-800"
                >
                  {item}
                </span>
              ))}
            </div>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-primary-50 p-3 text-xs leading-6 text-primary-800">
              <FileSearch className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              اگر محموله شما در گمرک دیگری اظهار شده است، با کارشناسان ما تماس بگیرید تا امکان انجام تشریفات بررسی و هماهنگ شود.
            </p>
          </div>

          {/* راهنماهای تخصصی رسیدگی به اختلافات گمرکی */}
          {advisoryPages.length > 0 && (
            <div className="mt-12 border-t border-primary-100 pt-10">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-100 px-3.5 py-1 text-xs font-extrabold text-primary-800">
                <Scale className="size-4" aria-hidden="true" />
                حل اختلاف و مشاوره گمرکی
              </span>
              <h3 className="mt-3 text-xl font-extrabold text-primary-800 md:text-2xl">
                بررسی و پیگیری اعتراضات ارزش و تعرفه گمرکی
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-neutral-600">
                در صورت بروز اختلاف بر سر ارزش‌گذاری یا طبقه‌بندی ردیف تعرفه کالا، راهنماهای تخصصی زیر مسیر قانونی و مدارک لازم را توضیح می‌دهند:
              </p>
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {advisoryPages.map((guide) => (
                  <Link
                    key={guide.href}
                    href={guide.href}
                    className="group flex flex-col justify-between rounded-3xl border border-primary-100 bg-primary-50/35 p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-500/50 hover:bg-white hover:shadow-lift"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-700 to-secondary-700 text-white">
                          <Scale className="size-5" strokeWidth={1.7} aria-hidden="true" />
                        </span>
                        <h4 className="text-lg font-extrabold text-primary-900">{guide.title}</h4>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-neutral-600">{guide.summary}</p>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {guide.highlights.map((h) => (
                          <li
                            key={h}
                            className="rounded-full border border-primary-100 bg-white px-3 py-1 text-xs font-semibold text-primary-800"
                          >
                            {h}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary-600 group-hover:text-primary-800">
                      مطالعه راهنمای {guide.shortLabel}
                      <ArrowLeft className="size-4 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ══════ مزایا و خدمات شرکت ══════ */}
      <section className="bg-primary-50/60 py-12 md:py-14" aria-labelledby="benefits-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="benefits-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
            چرا {service.title} با {SITE.shortName}؟
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            همراهی مستمر کارشناسان رسمی و باتجربه از مرحله پیش‌بررسی اسناد تا خروج قانونی محموله از درب گمرک
          </p>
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

      {/* ══════ فرایند ترخیص کالا (Stepper) ══════ */}
      <section id="process" className="bg-white py-12 md:py-16" aria-labelledby="process-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="process-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
            فرایند ترخیص کالا
          </h2>
          <p className="mt-2 text-neutral-600">از دریافت اولیه اسناد تا ترخیص نهایی، قدم‌به‌قدم کنار شما هستیم.</p>
          <ol className="mt-10 flex flex-col gap-6 md:flex-row md:gap-0">
            {service.process.map((step, i) => (
              <li key={i} className="relative flex items-start gap-4 md:flex-1 md:flex-col md:items-center md:text-center">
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

      {/* ══════ تماس، مشاوره و سامانه ترخیص آنلاین ══════ */}
      <section data-hide-sticky className="cta-gradient py-12 md:py-16" aria-labelledby="service-online-heading">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-4 sm:px-6 md:flex-row md:items-center md:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold text-white/80">مشاوره تخصصی گمرکی و سامانه آنلاین {SITE.shortName}</p>
            <h2 id="service-online-heading" className="mt-2 text-2xl font-extrabold leading-10 text-white md:text-3xl">
              آماده بررسی اسناد و ترخیص محموله شما هستیم
            </h2>
            <p className="mt-3 leading-8 text-white/85">
              برای بررسی مدارک پیش از رسیدن بار، استعلام ردیف تعرفه یا استفاده از خدمات{" "}
              <a href={SITE.onlineClearanceUrl} className="font-bold underline underline-offset-4">
                {SITE.onlineClearanceLabel}
              </a>{" "}
              با کارشناسان {SITE.name} در ارتباط باشید.
            </p>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <LinkButton href={SITE.onlineClearanceUrl} variant="primary" size="lg">
              {SITE.onlineClearanceLabel}
              <ArrowLeft className="size-5" aria-hidden="true" />
            </LinkButton>
            <LinkButton href="/contact" variant="outlineLight" size="lg">
              تماس و مشاوره
            </LinkButton>
          </div>
        </div>
      </section>

      {/* ══════ مدارک لازم + اظهار گمرکی و ارزیابی ══════ */}
      <section className="soft-gradient py-12 md:py-16" aria-labelledby="docs-eval-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="docs-eval-heading" className="sr-only">
            مدارک مورد نیاز و فرایند اظهار و ارزیابی گمرکی
          </h2>
          <div className="grid gap-6 lg:grid-cols-12">
            {/* مدارک لازم */}
            <div className="rounded-3xl border border-primary-100 bg-white p-6 shadow-soft lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="flex items-center gap-2 text-xl font-extrabold text-primary-900">
                  <SquareCheckBig className="size-6 text-secondary-700" aria-hidden="true" />
                  مدارک مورد نیاز برای ترخیص کالا
                </h3>
                <PrintButton />
              </div>
              <p className="mt-2 text-xs leading-6 text-neutral-600">
                تکمیل و تطابق دقیق اطلاعات میان این اسناد پیش از ثبت اظهارنامه، مانع از بروز مغایرت و توقف پرونده می‌شود:
              </p>
              <ul className="mt-4 space-y-2.5">
                {service.documents.map((doc) => (
                  <li key={doc} className="flex items-start gap-2.5 text-sm leading-7 text-neutral-800">
                    <SquareCheckBig className="mt-1 size-4 shrink-0 text-primary-600" aria-hidden="true" />
                    {doc}
                  </li>
                ))}
                <li className="flex items-start gap-2.5 text-sm leading-7 text-neutral-800">
                  <SquareCheckBig className="mt-1 size-4 shrink-0 text-primary-600" aria-hidden="true" />
                  ترخیصیه و قبض انبار الکترونیکی صادره توسط شرکت حمل و مرجع تحویل‌گیرنده
                </li>
                <li className="flex items-start gap-2.5 text-sm leading-7 text-neutral-800">
                  <SquareCheckBig className="mt-1 size-4 shrink-0 text-primary-600" aria-hidden="true" />
                  وکالت‌نامه رسمی یا معرفی‌نامه کارگزار گمرکی در سامانه پنجره واحد تجارت فرامرزی (EPL)
                </li>
              </ul>
            </div>

            {/* اظهار و ارزیابی گمرکی */}
            <div className="rounded-3xl border border-primary-100 bg-white p-6 shadow-soft lg:col-span-6">
              <h3 className="flex items-center gap-2 text-xl font-extrabold text-primary-900">
                <Scale className="size-6 text-secondary-700" aria-hidden="true" />
                اظهار گمرکی و مسیرهای ارزیابی
              </h3>
              <p className="mt-2 text-sm leading-7 text-neutral-700">
                پس از ثبت اطلاعات اسناد و کد تعرفه در سامانه جامع امور گمرکی و دریافت شماره کوتاژ، سامانه مدیریت ریسک گمرک پرونده را در یکی از سه مسیر زیر قرار می‌دهد:
              </p>
              <div className="mt-4 space-y-3">
                {EVALUATION_CHANNELS.map((ch) => (
                  <div key={ch.title} className="rounded-2xl border border-neutral-200/80 bg-neutral-100/50 p-4">
                    <span className={`inline-block rounded-full border px-3 py-0.5 text-xs font-extrabold ${ch.badgeClass}`}>
                      {ch.title}
                    </span>
                    <p className="mt-2 text-xs leading-6 text-neutral-700">{ch.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════ حقوق ورودی و هزینه‌های مرتبط ══════ */}
      <section className="bg-white py-12 md:py-16" aria-labelledby="duties-costs-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-3.5 py-1 text-xs font-extrabold text-primary-800">
              <ReceiptText className="size-4" aria-hidden="true" />
              ساختار مالی ترخیص
            </span>
            <h2 id="duties-costs-heading" className="mt-3 text-2xl font-extrabold text-primary-800 md:text-3xl">
              حقوق ورودی و هزینه‌های مرتبط با ترخیص کالا
            </h2>
            <p className="mt-2 text-sm leading-7 text-neutral-600">
              برآورد صحیح هزینه تمام‌شده واردات مستلزم تفکیک وجوه قانونی گمرک از هزینه‌های عملیاتی بندر، حمل و انبارداری است:
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {COST_CATEGORIES.map((cost) => (
              <div key={cost.title} className="rounded-2xl border border-primary-100 bg-white p-6 shadow-soft">
                <h3 className="font-extrabold text-primary-900">{cost.title}</h3>
                <p className="mt-2 text-sm leading-7 text-neutral-600">{cost.description}</p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-accent-600/40 bg-accent-100/50 p-4 text-xs leading-7 text-neutral-800">
            <AlertCircle className="mt-1 size-5 shrink-0 text-warning" aria-hidden="true" />
            <p>
              <strong>توجه مهم مقرراتی:</strong> مأخذ حقوق ورودی، نرخ ارز مبنای محاسبه گمرکی، فهرست اولویت‌های کالایی و الزامات مجوزها تابع قوانین بودجه سالانه و آخرین بخشنامه‌های ابلاغی گمرک جمهوری اسلامی ایران، وزارت صمت و بانک مرکزی است. مطالب این صفحه راهنمای عمومی فرآیندهاست و مبالغ قطعی هر محموله صرفاً پس از بررسی اسناد و استعلام ردیف تعرفه روز تعیین می‌شود.
            </p>
          </div>
        </div>
      </section>

      {/* ══════ سوالات متداول ══════ */}
      <section className="bg-primary-50/50 py-12 md:py-16" aria-labelledby="service-faq-heading">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 md:px-8">
          <h2 id="service-faq-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
            سوالات متداول {service.title}
          </h2>
          <p className="mt-2 text-sm text-neutral-600">
            پاسخ به پرسش‌های رایج بازرگانان و تولیدکنندگان درباره تشریفات ترخیص گمرکی
          </p>
          <div className="mt-6">
            <FAQAccordion items={service.serviceFaqs} />
          </div>
        </div>
      </section>

      {/* ══════ مقالات مرتبط ══════ */}
      {related.length > 0 && (
        <section className="bg-white py-12 md:py-14" aria-labelledby="related-heading">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
            <div className="flex items-center justify-between gap-4">
              <h2 id="related-heading" className="text-2xl font-extrabold text-primary-800">
                مقالات مرتبط با امور گمرکی
              </h2>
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

      {/* ══════ سایر خدمات ══════ */}
      <section className="bg-white py-12 md:py-14" aria-labelledby="other-services-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="other-services-heading" className="text-2xl font-extrabold text-primary-800">
            سایر خدمات بازرگانی {SITE.shortName}
          </h2>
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
