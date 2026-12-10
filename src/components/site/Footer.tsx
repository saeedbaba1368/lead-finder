"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  ChevronDown,
  ShieldCheck,
  BadgeCheck,
  ArrowLeft,
} from "lucide-react";
import Logo from "./Logo";
import SocialIcon from "./SocialIcons";
import { SERVICES_NAV, SITE, SOCIALS } from "@/lib/site";
import { LinkButton } from "./Button";

const SERVICE_LINKS = SERVICES_NAV.map(({ href, label }) => ({ href, label }));

const QUICK_LINKS = [
  { href: "/about", label: "درباره ما" },
  { href: "/blog", label: "مقالات و دانستنی‌های تجارت" },
  { href: "/faq", label: "سوالات متداول" },
  { href: "/contact", label: "تماس با ما" },
  { href: "/terms", label: "قوانین و مقررات" },
  { href: "/privacy", label: "حریم خصوصی" },
];

export default function Footer() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <footer className="on-dark bg-primary-900 text-white/80">
      {/* ── CTA strip (desktop) ─────────────────────────────── */}
      <div className="hidden lg:block">
        <div className="mx-auto max-w-7xl px-8 xl:px-12">
          <div className="-mb-2 flex items-center justify-between gap-8 rounded-3xl border border-white/10 bg-gradient-to-l from-primary-700 via-primary-600 to-secondary-700 p-8 shadow-lift">
            <div>
              <p className="text-2xl font-extrabold text-white">ترخیص منطقه آزاد، آنلاین و آسان</p>
              <p className="mt-1 text-white/80">برای استفاده از خدمات ترخیص، وارد سامانه {SITE.onlinePlatformName} شوید.</p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <a
                href={SITE.phoneHref}
                className="inline-flex h-14 items-center gap-2 rounded-lg border border-white/30 px-6 font-bold text-white transition hover:bg-white/10"
                dir="ltr"
              >
                <Phone className="size-5" aria-hidden="true" />
                <span dir="rtl">{SITE.phoneDisplay}</span>
              </a>
              <LinkButton href={SITE.onlineClearanceUrl} variant="primary" size="lg">
                {SITE.onlineClearanceLabel}
                <ArrowLeft className="size-5" aria-hidden="true" />
              </LinkButton>
            </div>
          </div>
        </div>
      </div>

      {/* ── Main footer ─────────────────────────────── */}
      <div className="footer-map">
        <div className="mx-auto max-w-7xl px-5 pb-24 pt-10 sm:px-6 md:pt-14 lg:px-12 lg:pb-10">
          <div className="grid gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Brand column */}
            <div className="lg:col-span-4">
              <Logo inverted />
              <p className="mt-4 max-w-sm leading-7 text-white/75">
                {SITE.name}؛ همراه مطمئن شما در تجارت بین‌الملل از {SITE.foundedDisplay} — از سفارش در مبدأ تا
                ترخیص در گمرک و رفع تعهد ارزی.
              </p>
              <div className="mt-5 flex items-center gap-2">
                {SOCIALS.map((s) => (
                  <a
                    key={s.key}
                    href={s.href}
                    aria-label={`${s.label} ${SITE.shortName}`}
                    rel="noopener noreferrer"
                    target="_blank"
                    className="flex size-12 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/85 transition hover:border-secondary-500 hover:text-white"
                  >
                    <SocialIcon name={s.key} className="size-5" />
                  </a>
                ))}
              </div>
              {/* Trust badges */}
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                  <ShieldCheck className="size-7 text-secondary-100" strokeWidth={1.6} aria-hidden="true" />
                  <span className="text-[0.7rem] leading-4 text-white/70">
                    نماد اعتماد
                    <br />
                    الکترونیکی
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2">
                  <BadgeCheck className="size-7 text-secondary-100" strokeWidth={1.6} aria-hidden="true" />
                  <span className="text-[0.7rem] leading-4 text-white/70">
                    عضو اتاق
                    <br />
                    بازرگانی ایران
                  </span>
                </div>
              </div>
            </div>

            {/* Services — accordion on mobile, static on desktop */}
            <nav className="lg:col-span-2" aria-label="خدمات">
              <details className="group rounded-2xl border border-white/10 lg:border-0" open>
                <summary className="flex h-14 cursor-pointer items-center justify-between px-4 font-extrabold text-white lg:pointer-events-none lg:h-auto lg:px-0 lg:pb-3 lg:text-base">
                  خدمات
                  <ChevronDown className="size-5 transition-transform duration-200 group-open:rotate-180 lg:hidden" aria-hidden="true" />
                </summary>
                <ul className="space-y-1 px-4 pb-4 lg:px-0 lg:pb-0">
                  {SERVICE_LINKS.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="flex min-h-11 items-center rounded-lg text-sm text-white/70 transition hover:text-white lg:min-h-8"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            </nav>

            {/* Quick access */}
            <nav className="lg:col-span-2" aria-label="دسترسی سریع">
              <details className="group rounded-2xl border border-white/10 lg:border-0" open>
                <summary className="flex h-14 cursor-pointer items-center justify-between px-4 font-extrabold text-white lg:pointer-events-none lg:h-auto lg:px-0 lg:pb-3 lg:text-base">
                  دسترسی سریع
                  <ChevronDown className="size-5 transition-transform duration-200 group-open:rotate-180 lg:hidden" aria-hidden="true" />
                </summary>
                <ul className="space-y-1 px-4 pb-4 lg:px-0 lg:pb-0">
                  {QUICK_LINKS.map((l) => (
                    <li key={l.href}>
                      <Link
                        href={l.href}
                        className="flex min-h-11 items-center rounded-lg text-sm text-white/70 transition hover:text-white lg:min-h-8"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            </nav>

            {/* Contact — always visible */}
            <div className="lg:col-span-3">
              <h2 className="px-1 text-base font-extrabold text-white lg:pb-3">تماس با ما</h2>
              <ul className="mt-3 space-y-3 text-sm lg:mt-0">
                <li className="flex items-start gap-3 px-1 leading-6">
                  <MapPin className="mt-1 size-5 shrink-0 text-secondary-500" aria-hidden="true" />
                  <span>{SITE.address}</span>
                </li>
                <li>
                  <a href={SITE.phoneHref} className="flex min-h-11 items-center gap-3 rounded-lg px-1 transition hover:text-white">
                    <Phone className="size-5 shrink-0 text-secondary-500" aria-hidden="true" />
                    <span dir="ltr" className="font-bold text-white/90">{SITE.phoneDisplay}</span>
                  </a>
                </li>
                <li>
                  <a href={SITE.emailHref} className="flex min-h-11 items-center gap-3 rounded-lg px-1 transition hover:text-white">
                    <Mail className="size-5 shrink-0 text-secondary-500" aria-hidden="true" />
                    <span dir="ltr" className="text-white/90">{SITE.email}</span>
                  </a>
                </li>
                <li className="flex items-start gap-3 px-1 leading-6">
                  <Clock className="mt-1 size-5 shrink-0 text-secondary-500" aria-hidden="true" />
                  <span>{SITE.hours}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ─────────────────────────────── */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-5 py-4 text-xs text-white/60 sm:flex-row sm:px-6 lg:px-12 lg:pb-6">
          <p>تمامی حقوق برای {SITE.name} محفوظ است. © {new Intl.DateTimeFormat("fa-IR", { calendar: "persian", year: "numeric" }).format(new Date())}</p>
          <p className="flex items-center gap-4">
            <Link href="/terms" className="transition hover:text-white">قوانین و مقررات</Link>
            <span aria-hidden="true">·</span>
            <Link href="/privacy" className="transition hover:text-white">حریم خصوصی</Link>
          </p>
        </div>
      </div>
    </footer>
  );
}
