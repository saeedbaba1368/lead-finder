"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Phone } from "lucide-react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/cn";

const HIDDEN_PATHS = ["/inquiry", "/contact", "/admin"];

/**
 * Sticky bottom conversion bar — mobile & tablet only.
 * Appears after the hero, hides while an inquiry form / menu is on screen.
 */
export default function MobileCTABar() {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const [formInView, setFormInView] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const hiddenByPath = HIDDEN_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 480);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Reset the form-visibility flag when the route changes (during render, not in an effect)
  const [formPath, setFormPath] = useState(pathname);
  if (formPath !== pathname) {
    setFormPath(pathname);
    setFormInView(false);
  }

  // Hide when an inquiry form is on screen; observers only update state from callbacks
  useEffect(() => {
    const targets = document.querySelectorAll("[data-hide-sticky]");
    if (targets.length === 0) return;
    const io = new IntersectionObserver(
      (entries) => setFormInView(entries.some((e) => e.isIntersecting)),
      { rootMargin: "-15% 0px -15% 0px", threshold: 0.08 }
    );
    targets.forEach((t) => io.observe(t));
    return () => io.disconnect();
  }, [pathname]);

  // Hide when the mobile menu is open
  useEffect(() => {
    const sync = () => setMenuOpen(document.body.dataset.menuOpen === "true");
    sync();
    window.addEventListener("sp:menu-change", sync);
    return () => window.removeEventListener("sp:menu-change", sync);
  }, []);

  const show = visible && !hiddenByPath && !formInView && !menuOpen;

  return (
    <div
      aria-hidden={!show}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-neutral-300/70 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_24px_-8px_rgba(11,31,58,0.35)] backdrop-blur-md transition-transform duration-300 lg:hidden",
        show ? "translate-y-0" : "pointer-events-none translate-y-full"
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-2xl items-stretch gap-2 px-3 py-2">
        <a
          href={SITE.onlineClearanceUrl}
          tabIndex={show ? 0 : -1}
          className="flex min-h-12 min-w-0 flex-[7] items-center justify-center rounded-lg border border-accent-600/70 bg-accent-500 px-2 text-center text-[0.8rem] font-extrabold leading-5 text-primary-900 shadow-cta transition active:bg-accent-600 min-[360px]:text-sm sm:text-base"
        >
          {SITE.onlineClearanceLabel}
        </a>
        <a
          href={SITE.phoneHref}
          tabIndex={show ? 0 : -1}
          aria-label="تماس تلفنی فوری"
          className="flex min-h-12 flex-[2] items-center justify-center gap-2 rounded-lg bg-primary-600 text-lg font-extrabold text-white transition active:bg-primary-700"
        >
          <Phone className="size-5" aria-hidden="true" />
          تماس
        </a>
      </div>
    </div>
  );
}
