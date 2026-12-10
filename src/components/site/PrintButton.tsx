"use client";

import { Printer } from "lucide-react";

export default function PrintButton({ label = "چاپ چک‌لیست" }: { label?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-neutral-300 px-4 text-sm font-bold text-neutral-700 transition hover:border-primary-600 hover:text-primary-700"
    >
      <Printer className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
