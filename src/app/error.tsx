"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, Phone, RotateCcw } from "lucide-react";
import { SITE } from "@/lib/site";

/**
 * Route-level error boundary (keeps the site chrome from layout.tsx).
 * UI stays Persian/RTL. The digest is the only safe detail to surface to the
 * visitor — the raw error is logged for the operator, never rendered.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("route error:", error);
  }, [error]);

  return (
    <section className="soft-gradient flex min-h-[60vh] items-center justify-center px-4 py-20">
      <div className="w-full max-w-lg rounded-2xl border border-neutral-300/70 bg-white p-8 text-center shadow-soft">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent-100 text-accent-600">
          <AlertTriangle className="size-7" aria-hidden="true" />
        </span>

        <h1 className="mt-5 text-2xl font-extrabold text-primary-900">مشکلی پیش آمد</h1>
        <p className="mt-3 leading-8 text-neutral-600">
          این بخش در حال حاضر بارگذاری نشد. می‌توانید یک‌بار دیگر تلاش کنید؛ اگر مشکل ادامه داشت،
          با ما تماس بگیرید و همین کد را اعلام کنید.
        </p>

        {error.digest && (
          <p className="mt-3 inline-block rounded-lg bg-neutral-100 px-3 py-1 text-xs text-neutral-600">
            کد خطا: <span dir="ltr">{error.digest}</span>
          </p>
        )}

        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary-600 px-6 font-bold text-white transition hover:bg-primary-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-600"
          >
            <RotateCcw className="size-5" aria-hidden="true" />
            تلاش دوباره
          </button>
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-neutral-300 px-6 font-bold text-primary-900 transition hover:border-primary-600 hover:text-primary-600"
          >
            <Home className="size-5" aria-hidden="true" />
            صفحه اصلی
          </Link>
        </div>

        <a
          href={SITE.phoneHref}
          className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-neutral-600 transition hover:text-primary-600"
        >
          <Phone className="size-4 text-secondary-500" aria-hidden="true" />
          <span dir="ltr">{SITE.phoneDisplay}</span>
        </a>
      </div>
    </section>
  );
}
