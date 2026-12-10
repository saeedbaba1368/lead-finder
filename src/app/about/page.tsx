import Image from "next/image";
import type { Metadata } from "next";
import {
  Target,
  Eye,
  Gem,
  BadgeCheck,
  Building2,
  ShieldCheck,
  ArrowLeft,
  Globe2,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import StatsBand from "@/components/site/StatsBand";
import { LinkButton } from "@/components/site/Button";
import { COMPANY_TIMELINE, OFFICES, SITE, SOCIALS, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: `درباره ${SITE.name}`,
  description: `${SITE.shortName} در زبان کهن به معنای «مقدس و افزاینده» است؛ از ${SITE.foundedDisplay} در کنار بازرگانان ایرانی — داستان، مأموریت، تیم مدیریت، مجوزها و دستاوردهای ${SITE.name}.`,
  alternates: { canonical: "/about" },
};

const VALUES = [
  { icon: ShieldCheck, title: "شفافیت", text: "هیچ هزینه پنهانی در کار نیست؛ پیش‌فاکتور کتبی می‌دهیم و به همان پایبندیم." },
  { icon: BadgeCheck, title: "تعهد", text: "قول می‌دهیم و عمل می‌کنیم؛ حتی اگر مسیر سخت شود." },
  { icon: Globe2, title: "سرعت", text: "در تجارت، زمان پول است؛ پاسخ و تحویل را جدی می‌گیریم." },
  { icon: Gem, title: "دانش", text: "به‌روز ماندن با بخشنامه‌ها و سامانه‌ها بخشی از کار روزمره ماست." },
];

const toneClasses = {
  blue: "bg-primary-100 text-primary-800",
  green: "bg-secondary-100 text-secondary-800",
  amber: "bg-accent-100 text-primary-900",
};

const linkedIn = SOCIALS.find((social) => social.key === "linkedin");

export default function AboutPage() {
  return (
    <>
      <PageHero
        breadcrumb={[{ label: "خانه", href: "/" }, { label: "درباره ما" }]}
        title={`درباره ${SITE.name}`}
        subtitle={`از ${SITE.foundedDisplay} تا امروز؛ قدیمی‌ترین و قابل‌اعتمادترین شریک شما در تجارت بین‌الملل`}
      />

      {/* داستان ما */}
      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 sm:px-6 md:px-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <Image
              src="/images/about-team.jpg"
              alt={`اعضای تیم ${SITE.name} در ${OFFICES[0].label} ${OFFICES[0].city}`}
              width={900}
              height={760}
              className="aspect-[5/5.2] w-full rounded-3xl object-cover shadow-lift"
            />
          </div>
          <div className="lg:col-span-7">
            <span className="inline-flex h-9 items-center gap-2 rounded-full bg-primary-50 px-4 text-sm font-bold text-primary-700">
              <Building2 className="size-4" aria-hidden="true" />
              داستان ما
            </span>
            <h2 className="mt-4 text-2xl font-extrabold leading-10 text-primary-800 md:text-3xl">
              {SITE.shortName}؛ مقدس و افزاینده
            </h2>
            <p className="mt-4 leading-8 text-neutral-700">
              <strong className="font-extrabold text-primary-900">«{SITE.shortName}»</strong> در زبان کهن به معنای
              «مقدس و افزاینده» است و ما هم همین را برای کسب‌وکار مشتریانمان می‌خواهیم: رشدِ مداوم بر
              پایه‌ی درستی. فعالیت را در {SITE.foundedDisplay} با یک کارگزاری کوچک گمرکی شروع کردیم؛ با این باور که
              بازرگان ایرانی لیاقت دارد بدون ترس از بخشنامه‌ها و بروکراسی، تجارت کند.
            </p>
            <p className="mt-4 leading-8 text-neutral-700">
              امروز {SITE.name} یک خانواده‌ی {SITE.teamSizeDisplay} نفره است: کارشناسان ترخیص، بازرگانان بین‌الملل،
              متخصصان ارزی و تیم عملیاتی {OFFICES[1].city}؛ اما فرهنگ کاری ما همان است که روز اول بود:
              پرونده‌ی شما، پرونده‌ی ماست.
            </p>
          </div>
        </div>
      </section>

      {/* مأموریت / چشم‌انداز / ارزش‌ها */}
      <section className="soft-gradient py-14 md:py-16" aria-labelledby="mission-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-3xl border border-primary-100 bg-white p-7 shadow-soft">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-600 to-primary-500 text-white">
                <Target className="size-7" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-extrabold text-primary-900">مأموریت ما</h2>
              <p className="mt-3 text-lg leading-9 text-neutral-800">
                ساده‌سازی تجارت بین‌الملل برای کسب‌وکارهای ایرانی؛ از نخستین تماس تا آخرین برگ اسناد.
              </p>
            </div>
            <div className="rounded-3xl border border-secondary-100 bg-white p-7 shadow-soft">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-gradient-to-br from-secondary-700 to-secondary-500 text-white">
                <Eye className="size-7" strokeWidth={1.7} aria-hidden="true" />
              </span>
              <h2 className="mt-5 text-2xl font-extrabold text-primary-900">چشم‌انداز ما</h2>
              <p className="mt-3 text-lg leading-9 text-neutral-800">
                معتبرترین شریک بازرگانی منطقه تا افق ۱۴۱۰؛ نخستین انتخاب بازرگانان برای واردات و صادرات.
              </p>
            </div>
          </div>
          <h3 className="mt-10 text-center text-xl font-extrabold text-primary-800" id="values-heading">ارزش‌های ما</h3>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-2xl border border-primary-100 bg-white p-6 text-center shadow-soft">
                <v.icon className="mx-auto size-9 text-secondary-700" strokeWidth={1.6} aria-hidden="true" />
                <p className="mt-3 font-extrabold text-primary-900">{v.title}</p>
                <p className="mt-1.5 text-sm leading-7 text-neutral-600">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* خط زمانی کامل */}
      <section className="bg-white py-14 md:py-16" aria-labelledby="journey-heading">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 md:px-8">
          <h2 id="journey-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
            مسیر رشد {SITE.shortName}
          </h2>
          <ol className="mt-8 border-r-2 border-secondary-500/60 pr-7">
            {COMPANY_TIMELINE.map((t) => (
              <li key={t.year} className="relative flex flex-col gap-1 py-3 sm:flex-row sm:items-baseline sm:gap-6">
                <span aria-hidden="true" className="absolute -right-[35px] top-4 size-4 rounded-full border-[3px] border-white bg-secondary-600 ring-2 ring-secondary-500/40" />
                <span className="w-14 shrink-0 text-lg font-extrabold text-secondary-800">{t.year}</span>
                <span className="leading-8 text-neutral-700">{t.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* آمار */}
      <StatsBand />

      {/* تیم مدیریت */}
      <section className="bg-white py-14 md:py-16" aria-labelledby="team-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="team-heading" className="text-2xl font-extrabold text-primary-800 md:text-3xl">
            تیم مدیریت
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {siteConfig.team.map((member) => (
              <figure key={member.name} className="rounded-2xl border border-primary-100 bg-white p-5 text-center shadow-soft">
                <span
                  aria-hidden="true"
                  className={`mx-auto flex size-20 items-center justify-center rounded-2xl text-2xl font-extrabold ${toneClasses[member.tone]}`}
                >
                  {member.initials}
                </span>
                <figcaption className="mt-4">
                  <p className="font-extrabold leading-7 text-primary-900">{member.name}</p>
                  <p className="mt-1 text-xs leading-6 text-neutral-600">{member.role}</p>
                  <a
                    href={linkedIn?.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex min-h-11 items-center text-xs font-bold text-primary-600 transition hover:text-primary-700"
                    aria-label={`لینکدین ${member.name}`}
                  >
                    مشاهده رزومه در لینکدین
                  </a>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* مجوزها */}
      <section className="soft-gradient py-14 md:py-16" aria-labelledby="licenses-heading">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <h2 id="licenses-heading" className="text-2xl font-extrabold text-primary-800">مجوزها و عضویت‌ها</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {siteConfig.licenses.map((license) => (
              <div key={license} className="flex items-center gap-3 rounded-xl border border-secondary-100 bg-secondary-50 p-4">
                <BadgeCheck className="size-7 shrink-0 text-secondary-700" strokeWidth={1.7} aria-hidden="true" />
                <span className="text-sm font-bold leading-7 text-secondary-800">{license}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA پایانی */}
      <section className="bg-white pb-16 pt-4">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
          <div className="cta-gradient rounded-3xl p-8 text-center md:p-12">
            <p className="text-2xl font-extrabold text-white md:text-3xl">آماده همکاری هستیم</p>
            <p className="mx-auto mt-2 max-w-md leading-8 text-white/85">
              چه به یک مشاوره کوتاه نیاز داشته باشید و چه به یک شریک اجرایی کامل، کنار شما هستیم.
            </p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <LinkButton href={SITE.onlineClearanceUrl} variant="primary" size="lg">
                {SITE.onlineClearanceLabel}
                <ArrowLeft className="size-5" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/contact" variant="outlineLight" size="lg">تماس با ما</LinkButton>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
