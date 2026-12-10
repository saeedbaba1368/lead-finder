"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Phone,
  ChevronDown,
  Ship,
  Plane,
  FileCheck2,
  HandCoins,
  ArrowLeft,
} from "lucide-react";
import SocialIcon from "./SocialIcons";
import Logo from "./Logo";
import { SERVICES_NAV, SITE, SOCIALS } from "@/lib/site";
import { cn } from "@/lib/cn";

const SERVICE_DETAILS = {
  import: { icon: Ship, desc: "از تأمین‌کننده تا انبار شما" },
  export: { icon: Plane, desc: "بازاریابی تا رفع تعهد ارزی" },
  "customs-clearance": { icon: FileCheck2, desc: "ترخیص سریع از همه گمرکات" },
  "currency-obligations": { icon: HandCoins, desc: "نیما و سامانه جامع تجارت" },
};
const SERVICE_LINKS = SERVICES_NAV.map((service) => ({ ...service, ...SERVICE_DETAILS[service.slug] }));
const MOBILE_SOCIALS = [...SOCIALS.filter((s) => s.key === "whatsapp"), ...SOCIALS.filter((s) => s.key !== "whatsapp")];

const NAV = [
  { label: "صفحه اصلی", href: "/" },
  { label: "درباره ما", href: "/about" },
  { label: "مقالات", href: "/blog" },
  { label: "سوالات متداول", href: "/faq" },
  { label: "تماس با ما", href: "/contact" },
];

export default function Header() {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isArticle = /^\/blog\/[^/]+\/?$/.test(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [hiddenMobile, setHiddenMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(true);
  const lastY = useRef(0);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      if (window.innerWidth < 768) {
        if (y > 150 && y > lastY.current + 6) setHiddenMobile(true);
        else if (y < lastY.current - 6 || y <= 150) setHiddenMobile(false);
      } else {
        setHiddenMobile(false);
      }
      lastY.current = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on navigation (state reset during render, not in an effect)
  const [menuPath, setMenuPath] = useState(pathname);
  if (menuPath !== pathname) {
    setMenuPath(pathname);
    setMenuOpen(false);
  }

  // Body scroll lock + focus management + sticky-CTA notification
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
      document.body.dataset.menuOpen = "true";
      window.dispatchEvent(new Event("sp:menu-change"));
      closeRef.current?.focus();
    } else {
      document.body.style.overflow = "";
      delete document.body.dataset.menuOpen;
      window.dispatchEvent(new Event("sp:menu-change"));
    }
    return () => {
      document.body.style.overflow = "";
      delete document.body.dataset.menuOpen;
      window.dispatchEvent(new Event("sp:menu-change"));
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (isAdmin) return null;

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);
  const servicesActive = pathname.startsWith("/services") || pathname.startsWith("/tarkhis-kala");

  return (
    <>
      <header
        className={cn(
          "on-dark fixed inset-x-0 top-0 z-40 transition-all duration-300",
          scrolled || isArticle ? "bg-primary-800/95 shadow-header backdrop-blur-md" : "bg-transparent",
          hiddenMobile && "max-md:-translate-y-full"
        )}
      >
        <div
          className={cn(
            "mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 transition-all duration-300 sm:px-6 md:px-8 lg:px-12",
            scrolled ? "h-16" : "h-[72px] md:h-20"
          )}
        >
          {/* Logo (right in RTL) */}
          <Link href="/" aria-label={`${SITE.name} — صفحه اصلی`} className="shrink-0">
            <Logo inverted />
          </Link>

          {/* Desktop nav */}
          <nav aria-label="ناوبری اصلی" className="hidden items-center gap-1 lg:flex">
            <NavItem href="/" label="صفحه اصلی" active={isActive("/")} />

            {/* Services dropdown */}
            <div className="group relative">
              <Link
                href="/services"
                aria-haspopup="true"
                className="relative flex h-11 items-center gap-1.5 rounded-lg px-3 text-[0.95rem] font-semibold text-white/90 transition hover:text-white"
              >
                خدمات
                <ChevronDown
                  className="size-4 transition-transform duration-200 group-hover:rotate-180 group-focus-within:rotate-180"
                  aria-hidden="true"
                />
                <ActiveBar active={servicesActive} />
              </Link>
              <div className="invisible absolute right-0 top-full z-50 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100">
                <div className="w-[30rem] rounded-2xl border border-primary-100 bg-white p-3 text-neutral-900 shadow-lift">
                  <p className="px-3 pb-2 pt-1 text-xs font-bold text-neutral-600">
                    خدمات تخصصی {SITE.shortName}
                  </p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {SERVICE_LINKS.map((s) => {
                      const Icon = s.icon;
                      return (
                        <Link
                          key={s.slug}
                          href={s.href}
                          className="group/item flex items-start gap-3 rounded-xl p-3 transition hover:bg-primary-50"
                        >
                          <span className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 text-white">
                            <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
                          </span>
                          <span>
                            <span className="block text-sm font-bold text-primary-800">
                              {s.label}
                            </span>
                            <span className="mt-0.5 block text-[0.72rem] leading-5 text-neutral-600">
                              {s.desc}
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <Link
                    href="/services"
                    className="mt-1 flex h-11 items-center justify-center gap-2 rounded-xl bg-primary-50 text-sm font-bold text-primary-700 transition hover:bg-primary-100"
                  >
                    مشاهده همه خدمات
                    <ArrowLeft className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>

            {NAV.slice(1).map((item) => (
              <NavItem key={item.href} href={item.href} label={item.label} active={isActive(item.href)} />
            ))}
          </nav>

          {/* Desktop phone + CTA */}
          <div className="hidden items-center gap-3 md:flex">
            <a
              href={SITE.phoneHref}
              className="hidden h-11 items-center gap-2 rounded-lg px-2 text-white/90 transition hover:text-white xl:flex"
            >
              <span className="flex size-10 items-center justify-center rounded-full bg-secondary-500/20">
                <Phone className="size-5 text-secondary-100" aria-hidden="true" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-[0.68rem] text-white/60">{SITE.hoursShort}</span>
                <span dir="ltr" className="text-sm font-extrabold tracking-wide">
                  {SITE.phoneDisplay}
                </span>
              </span>
            </a>
            <a
              href={SITE.onlineClearanceUrl}
              className="inline-flex h-12 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-accent-600/70 bg-accent-500 px-3 text-sm font-extrabold text-primary-900 shadow-cta transition hover:-translate-y-0.5 hover:bg-accent-600 xl:px-4"
            >
              {SITE.onlineClearanceLabel}
            </a>
          </div>

          {/* Phone icon and menu remain available on mobile and tablet. */}
          <div className="flex items-center gap-1.5 lg:hidden">
            <a
              href={SITE.phoneHref}
              aria-label={`تماس تلفنی با ${SITE.shortName}`}
              className="flex size-12 items-center justify-center rounded-xl text-white transition hover:bg-white/10"
            >
              <Phone className="size-6" aria-hidden="true" />
            </a>
            <button
              ref={hamburgerRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="باز کردن منو"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="flex size-12 items-center justify-center rounded-xl text-white transition hover:bg-white/10"
            >
              <Menu className="size-7" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* ------------------------- Mobile menu (slide from right, RTL) ------------------------- */}
      {menuOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="منوی اصلی" id="mobile-menu">
          {/* overlay */}
          <button
            type="button"
            aria-label="بستن منو"
            className="absolute inset-0 h-full w-full cursor-default bg-primary-900/60 backdrop-blur-[2px]"
            onClick={() => setMenuOpen(false)}
          />
          {/* panel */}
          <aside className="absolute right-0 top-0 flex h-full w-[85%] max-w-sm flex-col overflow-y-auto bg-primary-900 text-white shadow-lift">
            <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
              <Logo inverted className="origin-right scale-90" />
              <button
                ref={closeRef}
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="بستن منو"
                className="flex size-12 items-center justify-center rounded-xl transition hover:bg-white/10"
              >
                <X className="size-7" aria-hidden="true" />
              </button>
            </div>

            <nav aria-label="منوی موبایل" className="flex-1 px-3 py-3">
              <MobileLink href="/" label="صفحه اصلی" />

              {/* Services accordion */}
              <button
                type="button"
                onClick={() => setServicesOpen((v) => !v)}
                aria-expanded={servicesOpen}
                aria-controls="mobile-services"
                className="flex h-14 w-full items-center justify-between rounded-xl px-3 text-lg font-bold text-white/95 transition hover:bg-white/5"
              >
                <span>خدمات</span>
                <ChevronDown
                  className={cn("size-5 transition-transform duration-200", servicesOpen && "rotate-180")}
                  aria-hidden="true"
                />
              </button>
              {servicesOpen && (
                <div id="mobile-services" className="mb-1 border-r-2 border-secondary-500/60 pr-3">
                  {SERVICE_LINKS.map((s) => (
                    <MobileLink key={s.slug} href={s.href} label={s.label} small />
                  ))}
                  <MobileLink href="/services" label="همه خدمات" small accent />
                </div>
              )}

              {NAV.slice(1).map((item) => (
                <MobileLink key={item.href} href={item.href} label={item.label} />
              ))}

              {/* CTA */}
              <a
                href={SITE.onlineClearanceUrl}
                onClick={() => setMenuOpen(false)}
                className="mt-4 flex min-h-14 w-full items-center justify-center rounded-xl border border-accent-600/70 bg-accent-500 px-3 text-center text-base font-extrabold text-primary-900 shadow-cta"
              >
                {SITE.onlineClearanceLabel}
              </a>

              <a href={SITE.phoneHref} className="mt-3 flex h-14 items-center justify-center gap-2 rounded-xl bg-white/10 font-bold text-white">
                <Phone className="size-5 text-accent-500" aria-hidden="true" />
                <span dir="ltr">{SITE.phoneDisplay}</span>
              </a>
            </nav>

            <div className="border-t border-white/10 p-4">
              <div className="flex items-center justify-center gap-3">
                {MOBILE_SOCIALS.map((social) => (
                  <a key={social.key} href={social.href} aria-label={social.label} className="flex size-12 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20">
                    <SocialIcon name={social.key} className="size-6" />
                  </a>
                ))}
              </div>
              <p className="mt-3 text-center text-[0.72rem] text-white/55">
                {SITE.hoursDash}
              </p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

function NavItem({ href, label, active }: { href: string; label: string; active?: boolean }) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className="relative flex h-11 items-center rounded-lg px-3 text-[0.95rem] font-semibold text-white/90 transition hover:text-white"
    >
      {label}
      <ActiveBar active={active} />
    </Link>
  );
}

function ActiveBar({ active }: { active?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute inset-x-3 bottom-0.5 h-[3px] rounded-full bg-secondary-500 transition-all duration-200",
        active ? "opacity-100 scale-x-100" : "opacity-0 scale-x-50"
      )}
    />
  );
}

function MobileLink({
  href,
  label,
  small,
  accent,
}: {
  href: string;
  label: string;
  small?: boolean;
  accent?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center rounded-xl px-3 font-semibold transition hover:bg-white/5",
        small ? "h-12 text-base text-white/85" : "h-14 text-lg text-white/95",
        accent && "text-secondary-100"
      )}
    >
      {label}
    </Link>
  );
}
