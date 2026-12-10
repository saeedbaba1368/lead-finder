import Link from "next/link";
import { Ship, Home, Phone, ArrowLeft } from "lucide-react";
import SearchBox from "@/components/site/SearchBox";
import { LinkButton } from "@/components/site/Button";
import { SERVICES_NAV, SITE } from "@/lib/site";

const QUICK_LINKS = SERVICES_NAV.map(({ href, label }) => ({ href, label }));

export default function NotFound() {
  return (
    <section className="on-dark relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-primary-900 px-4 pb-16 pt-24 text-center text-white">
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-24 size-96 rounded-full bg-secondary-500/10 blur-3xl" aria-hidden="true" />

      {/* Illustration: lost container on a compass route */}
      <svg viewBox="0 0 320 170" role="img" aria-label="کانتینر گمشده روی اسکله" className="relative w-64 sm:w-80">
        <path d="M20 150 H300" stroke="#1E6FD9" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
        <path d="M20 150 H300" stroke="#14A37A" strokeWidth="4" strokeLinecap="round" strokeDasharray="14 18" opacity="0.9" />
        <g transform="translate(96 38) rotate(-8)">
          <rect x="0" y="0" width="130" height="66" rx="6" fill="#1656B0" stroke="#FFC21A" strokeWidth="3" />
          <path d="M22 0V66M44 0V66M66 0V66M88 0V66M110 0V66" stroke="#0F2D57" strokeWidth="3" opacity="0.75" />
          <text x="65" y="40" textAnchor="middle" fontSize="26" fontWeight="800" fill="#FFC21A">؟</text>
        </g>
        <circle cx="268" cy="52" r="26" fill="none" stroke="#FFC21A" strokeWidth="4" />
        <path d="M268 34 L274 52 L268 70 L262 52 Z" fill="#FFC21A" />
      </svg>

      <p className="relative mt-6 text-7xl font-extrabold leading-none text-accent-500">۴۰۴</p>
      <h1 className="relative mt-4 text-2xl font-extrabold sm:text-3xl">این محموله به مقصد نرسید!</h1>
      <p className="relative mt-3 max-w-md leading-8 text-white/75">
        صفحه‌ای که دنبالش هستید جابه‌جا شده یا دیگر وجود ندارد. نگران نباشید — مسیر درست را با هم پیدا می‌کنیم.
      </p>

      <div className="relative mt-8 w-full max-w-md">
        <SearchBox autoFocus size="lg" placeholder="جستجو: ترخیص کالا، رفع تعهد…" />
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-center gap-2">
        {QUICK_LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-flex h-11 items-center rounded-full border border-white/25 bg-white/5 px-4 text-sm font-bold text-white/85 transition hover:border-secondary-500 hover:text-white"
          >
            {l.label}
          </Link>
        ))}
      </div>

      <div className="relative mt-8 flex flex-col items-center gap-4 sm:flex-row">
        <LinkButton href="/" variant="primary" size="lg">
          <Home className="size-5" aria-hidden="true" />
          بازگشت به صفحه اصلی
          <ArrowLeft className="size-5" aria-hidden="true" />
        </LinkButton>
        <a href={SITE.phoneHref} className="inline-flex h-14 items-center gap-2 font-extrabold text-white/85 transition hover:text-white">
          <Phone className="size-5 text-accent-500" aria-hidden="true" />
          <span dir="ltr">{SITE.phoneDisplay}</span>
        </a>
      </div>

      <p className="relative mt-10 flex items-center gap-2 text-xs text-white/40">
        <Ship className="size-4" aria-hidden="true" />
        {SITE.name} — {SITE.tagline}
      </p>
    </section>
  );
}
