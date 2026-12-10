"use client";

import { CheckCircle2, RotateCcw } from "lucide-react";
import { faDigits } from "@/lib/format";
import { SITE } from "@/lib/site";

export default function FormSuccess({
  trackingCode,
  onReset,
  compact,
}: {
  trackingCode: string;
  onReset: () => void;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-secondary-100 bg-secondary-50 px-6 py-8 text-center" role="status" aria-live="polite">
      <span className="flex size-16 items-center justify-center rounded-full bg-secondary-700/15">
        <CheckCircle2 className="size-10 text-secondary-700" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-2xl font-extrabold text-secondary-800">درخواست شما ثبت شد!</h3>
      <p className="mt-2 max-w-sm leading-7 text-neutral-600">
        کارشناسان ما حداکثر تا <strong>{SITE.responseTime}</strong> آینده با شما تماس می‌گیرند.
      </p>
      <div className="mt-4 rounded-xl border border-secondary-700/25 bg-white px-6 py-3">
        <p className="text-xs font-semibold text-neutral-600">شماره پیگیری</p>
        <p dir="ltr" className="mt-1 text-2xl font-extrabold tracking-[0.18em] text-primary-800">
          {faDigits(trackingCode)}
        </p>
      </div>
      <p className="mt-3 text-xs text-neutral-600">
        برای پیگیری، این شماره را نزد خود نگه دارید.
      </p>
      {!compact && (
        <button
          type="button"
          onClick={onReset}
          className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-lg border-2 border-secondary-700/40 px-5 font-bold text-secondary-800 transition hover:bg-secondary-100"
        >
          <RotateCcw className="size-4" aria-hidden="true" />
          ثبت درخواست جدید
        </button>
      )}
    </div>
  );
}
