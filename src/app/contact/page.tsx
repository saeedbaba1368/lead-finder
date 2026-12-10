import type { Metadata } from "next";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  Building2,
  Navigation,
  FileCheck2,
  ArrowLeft,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import ContactForm from "@/components/forms/ContactForm";
import SocialIcon from "@/components/site/SocialIcons";
import { OFFICES, SITE, SOCIALS, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "تماس با ما",
  description: `راه‌های ارتباط با ${SITE.name}؛ ${SITE.phoneDisplay}، واتساپ، ایمیل و دفاتر ${OFFICES.map((office) => office.city).join(" و ")}. ${SITE.hoursShort}.`,
  alternates: { canonical: "/contact" },
};

const QUICK = [
  { icon: Phone, label: "تلفن مستقیم", value: SITE.phoneDisplay, href: SITE.phoneHref, ltr: true, sub: SITE.hoursShort },
  { icon: Phone, label: "واتساپ", value: SITE.mobileDisplay, href: SITE.whatsapp, ltr: true, sub: `پاسخ در کمتر از ${SITE.responseTime}` },
  { icon: Mail, label: "ایمیل", value: SITE.email, href: SITE.emailHref, ltr: true, sub: "پاسخ همان روز کاری" },
  { icon: MapPin, label: OFFICES[0].label, value: SITE.addressShort, href: SITE.addressMapHref, ltr: false, sub: SITE.addressDetail },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        breadcrumb={[{ label: "خانه", href: "/" }, { label: "تماس با ما" }]}
        title="با ما در ارتباط باشید"
        subtitle={`تیم ما ${SITE.hoursDetail} پاسخگوی شماست.`}
      />

      {/* Quick action cards */}
      <section className="bg-white py-10">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 sm:grid-cols-2 sm:px-6 md:px-8 lg:grid-cols-4">
          {QUICK.map((q) => (
            <a
              key={q.label}
              href={q.href}
              {...(q.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="group flex min-h-24 items-center gap-4 rounded-2xl border border-primary-100 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:border-primary-500/40 hover:shadow-lift"
            >
              <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-50 transition group-hover:bg-primary-100">
                <q.icon className="size-7 text-primary-600" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold text-neutral-500">{q.label}</span>
                <span dir={q.ltr ? "ltr" : "rtl"} className="mt-0.5 block truncate font-extrabold text-primary-900">
                  {q.value}
                </span>
                <span className="mt-0.5 block text-[0.7rem] leading-5 text-neutral-500">{q.sub}</span>
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Form + info */}
      <section className="soft-gradient py-12 md:py-16">
        <div className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 md:px-8 lg:grid-cols-12">
          <div data-hide-sticky className="rounded-3xl border border-primary-100 bg-white p-6 shadow-soft md:p-8 lg:col-span-7">
            <h2 className="text-2xl font-extrabold text-primary-900">پیام بفرستید</h2>
            <p className="mt-1 text-sm text-neutral-600">فرم را تکمیل کنید؛ حداکثر تا {SITE.responseTime} آینده پاسخ می‌دهیم.</p>
            <a
              href={SITE.onlineClearanceUrl}
              className="mt-5 flex min-h-14 items-center gap-3 rounded-xl border border-primary-100 bg-primary-50 px-4 py-3 font-bold text-primary-800 transition hover:border-primary-500 hover:bg-primary-100"
            >
              <FileCheck2 className="size-6 shrink-0 text-secondary-700" aria-hidden="true" />
              <span className="flex-1">{SITE.onlineClearanceLabel}</span>
              <ArrowLeft className="size-5 shrink-0" aria-hidden="true" />
            </a>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            {/* Offices */}
            <div className="rounded-3xl border border-primary-100 bg-white p-6 shadow-soft">
              <h2 className="flex items-center gap-2 font-extrabold text-primary-900">
                <Building2 className="size-5 text-secondary-700" aria-hidden="true" />
                دفاتر {SITE.shortName}
              </h2>
              <ul className="mt-4 space-y-4 text-sm leading-7">
                {OFFICES.map((office) => (
                  <li key={office.key} className="rounded-2xl bg-primary-50/60 p-4">
                    <p className="font-extrabold text-primary-900">{office.title}</p>
                    <p className="mt-1 text-neutral-700">{office.address}</p>
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex items-center gap-2 border-t border-neutral-100 pt-4 text-sm text-neutral-700">
                <Clock className="size-5 shrink-0 text-secondary-700" aria-hidden="true" />
                {SITE.hours}
              </div>
              <div className="mt-4 flex items-center gap-2">
                {SOCIALS.map((s) => (
                  <a
                    key={s.key}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    className="flex size-12 items-center justify-center rounded-full border border-neutral-300 text-neutral-700 transition hover:border-primary-500 hover:text-primary-700"
                  >
                    <SocialIcon name={s.key} className="size-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Static map placeholder (no external embed until user interaction) */}
      <section className="bg-white pb-16" aria-label="موقعیت دفتر مرکزی روی نقشه">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-primary-100 shadow-soft">
            {/* Stylized map */}
            <svg viewBox="0 0 1200 320" role="img" aria-label={`نقشه شماتیک موقعیت ${OFFICES[0].label} در ${OFFICES[0].city}`} className="h-56 w-full bg-primary-50 md:h-72">
              <g stroke="#CBD9EC" strokeWidth="10" strokeLinecap="round">
                <path d="M-20 90 H 1220" />
                <path d="M-20 210 H 1220" />
                <path d="M240 -20 V 340" />
                <path d="M620 -20 V 340" />
                <path d="M980 -20 V 340" />
                <path d="M-20 150 L 400 150 L 560 40 L 1220 40" opacity="0.6" />
                <path d="M-20 260 L 500 260 L 760 150 L 1220 150" opacity="0.6" />
              </g>
              <g stroke="#E6EDF7" strokeWidth="26" strokeLinecap="round" opacity="0.9">
                <path d="M-20 150 H 1220" />
              </g>
              <circle cx="620" cy="150" r="18" fill="#FFC21A" stroke="#0B1F3A" strokeWidth="4" />
              <text x="620" y="156" textAnchor="middle" fontSize="15" fontWeight="800" fill="#0B1F3A">{SITE.shortName.charAt(0)}</text>
            </svg>
            <div className="absolute bottom-4 right-4 flex max-w-xs flex-col gap-2 rounded-2xl bg-white/95 p-4 shadow-lift backdrop-blur">
              <p className="flex items-center gap-2 font-extrabold text-primary-900">
                <MapPin className="size-5 text-secondary-700" aria-hidden="true" />
                {OFFICES[0].label} {SITE.shortName}
              </p>
              <p className="text-xs leading-6 text-neutral-600">{SITE.addressMapText}</p>
              <div className="flex gap-2">
                <a
                  href={SITE.addressMapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-primary-600 px-3 text-xs font-bold text-white transition hover:bg-primary-700"
                >
                  <Navigation className="size-4" aria-hidden="true" />
                  مسیریابی
                </a>
                <a
                  href={siteConfig.urls.neshanMap}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-primary-600 px-3 text-xs font-bold text-primary-700 transition hover:bg-primary-50"
                >
                  نشان مپ
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
