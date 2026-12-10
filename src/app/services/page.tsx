import Link from "next/link";
import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  ShieldCheck,
  Zap,
  GraduationCap,
  HandHeart,
  Phone,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import { LinkButton } from "@/components/site/Button";
import { SERVICES } from "@/lib/services";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `خدمات ${SITE.name}`,
  description: `واردات کالا، صادرات کالا، ترخیص کالا از گمرکات کشور و رفع تعهد ارزی؛ هر مرحله از تجارت بین‌الملل شما با ${SITE.name}.`,
  alternates: { canonical: "/services" },
};

const WHY = [
  { icon: ShieldCheck, title: "شفافیت کامل هزینه‌ها", text: "پیش‌فاکتور کتبی؛ بدون یک ریال هزینه پنهان." },
  { icon: Zap, title: "سرعت در اجرا", text: `پاسخ در کمتر از ${SITE.responseTime} و ترخیص در کمترین زمان.` },
  { icon: GraduationCap, title: "دانش به‌روز گمرک", text: "کارشناسان مسلط به آخرین بخشنامه‌ها و سامانه‌ها." },
  { icon: HandHeart, title: "همراهی تا انتها", text: "کارشناس اختصاصی؛ پرونده شما مثل پرونده خودمان است." },
];

export default function ServicesPage() {
  return (
    <>
      <PageHero
        breadcrumb={[{ label: "خانه", href: "/" }, { label: "خدمات" }]}
        title={`خدمات ${SITE.name}`}
        subtitle="چهار خدمت تخصصی که کل مسیر تجارت بین‌الملل — از مبدأ تا مقصد و از اسناد تا ارز — را برایتان قانونی، سریع و شفاف انجام می‌دهد."
      />

      {/* Service cards */}
      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-5 px-4 sm:px-6 md:px-8">
          {SERVICES.map((service) => {
            const Icon = service.icon;
            return (
              <Link
                key={service.slug}
                href={service.href}
                className="group grid items-center gap-5 rounded-3xl border border-primary-100 bg-white p-6 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-primary-500/40 hover:shadow-lift md:grid-cols-12 md:p-7"
              >
                <div className="flex md:col-span-2 md:justify-center">
                  <span className="flex size-20 items-center justify-center rounded-3xl bg-gradient-to-br from-primary-500 to-secondary-500 text-white shadow-soft transition-transform duration-200 group-hover:scale-105">
                    <Icon className="size-10" strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </div>
                <div className="md:col-span-8">
                  <h2 className="text-2xl font-extrabold text-primary-900">{service.title}</h2>
                  <p className="mt-1 font-semibold text-secondary-800">{service.tagline}</p>
                  <p className="mt-3 leading-8 text-neutral-600">{service.cardText}</p>
                  <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-neutral-700">
                    {service.benefits.slice(0, 2).map((b) => (
                      <li key={b} className="flex items-center gap-1.5">
                        <CheckCircle2 className="size-4 text-secondary-700" aria-hidden="true" />
                        <span className="line-clamp-1 max-w-72">{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex items-center gap-3 md:col-span-2 md:justify-end">
                  <span className="inline-flex h-12 items-center gap-2 rounded-xl bg-primary-50 px-5 font-extrabold text-primary-700 transition group-hover:bg-primary-100">
                    جزئیات
                    <ArrowLeft className="size-5 transition-transform duration-200 group-hover:-translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Why Sepanta */}
      <section className="soft-gradient py-12 md:py-16" aria-labelledby="why-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="why-heading" className="text-center text-3xl font-extrabold text-primary-800 md:text-4xl">
            چرا بازرگانان {SITE.shortName} را انتخاب می‌کنند؟
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w) => (
              <div key={w.title} className="rounded-2xl border border-primary-100 bg-white p-6 text-center shadow-soft">
                <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-secondary-50">
                  <w.icon className="size-7 text-secondary-700" strokeWidth={1.7} aria-hidden="true" />
                </span>
                <h3 className="mt-4 font-extrabold text-primary-900">{w.title}</h3>
                <p className="mt-1.5 text-sm leading-7 text-neutral-600">{w.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA band */}
      <section className="bg-white pb-14 pt-4 md:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <div className="cta-gradient flex flex-col items-center justify-between gap-6 rounded-3xl p-8 text-center md:flex-row md:p-10 md:text-right">
            <div className="on-dark">
              <p className="text-2xl font-extrabold text-white md:text-3xl">نمی‌دانید از کجا شروع کنید؟</p>
              <p className="mt-2 max-w-md leading-7 text-white/85">یک تماس کوتاه کافی است؛ مسیر درست را با هم انتخاب می‌کنیم.</p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <LinkButton href={SITE.onlineClearanceUrl} variant="primary" size="lg">{SITE.onlineClearanceLabel}</LinkButton>
              <a href={SITE.phoneHref} className="inline-flex h-14 items-center justify-center gap-2 rounded-lg border-2 border-white/60 px-6 font-bold text-white transition hover:bg-white/10">
                <Phone className="size-5" aria-hidden="true" />
                <span dir="ltr">{SITE.phoneDisplay}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
