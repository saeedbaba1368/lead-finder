import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

export type Crumb = { label: string; href?: string };

/**
 * Slim gradient hero used on all interior pages.
 * Keeps the fixed transparent header legible (white text on dark background).
 */
export default function PageHero({
  breadcrumb,
  title,
  subtitle,
  children,
  titleTag = "h1",
}: {
  breadcrumb: Crumb[];
  title: string;
  subtitle?: string;
  children?: ReactNode;
  /** Content pages can already include their own <h1>; keep one heading per page. */
  titleTag?: "h1" | "p";
}) {
  const TitleTag = titleTag;
  return (
    <section className="hero-gradient relative overflow-hidden">
      <div className="dot-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-32 top-0 size-96 rounded-full bg-secondary-500/15 blur-3xl" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-24 sm:px-6 md:px-8 md:pb-16 md:pt-28 lg:px-12">
        <nav aria-label="مسیر صفحه" className="on-dark">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-white/65 sm:text-sm">
            {breadcrumb.map((crumb, i) => {
              const isLast = i === breadcrumb.length - 1;
              return (
                <li key={i} className="flex items-center gap-1.5">
                  {crumb.href && !isLast ? (
                    <Link href={crumb.href} className="transition hover:text-white">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={isLast ? "page" : undefined} className={isLast ? "font-semibold text-white/85" : undefined}>
                      {crumb.label}
                    </span>
                  )}
                  {!isLast && <ChevronLeft className="size-4 text-white/40" aria-hidden="true" />}
                </li>
              );
            })}
          </ol>
        </nav>
        <TitleTag className="mt-4 max-w-3xl text-[1.75rem] font-extrabold leading-[1.45] text-white md:text-[2.6rem] md:leading-[1.35]">
          {title}
        </TitleTag>
        {subtitle && (
          <p className="mt-3 max-w-2xl text-base leading-8 text-white/80 md:text-lg md:leading-8">{subtitle}</p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </section>
  );
}
