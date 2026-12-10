"use client";

import { useState, useId } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";

export type FaqItem = { question: string; answer: string };

/**
 * Accessible single-open accordion. First item open by default.
 */
export default function FAQAccordion({
  items,
  className,
}: {
  items: FaqItem[];
  className?: string;
}) {
  const [open, setOpen] = useState(0);
  const uid = useId();

  return (
    <div className={cn("divide-y divide-neutral-300/60 overflow-hidden rounded-2xl border border-neutral-300/70 bg-white shadow-soft", className)}>
      {items.map((item, i) => {
        const isOpen = open === i;
        const btnId = `${uid}-q-${i}`;
        const panelId = `${uid}-a-${i}`;
        return (
          <div key={i}>
            <button
              type="button"
              id={btnId}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-right transition hover:bg-primary-50/60 focus-visible:bg-primary-50"
            >
              <span className="text-[1.05rem] font-bold leading-7 text-primary-900">{item.question}</span>
              <Plus
                className={cn(
                  "size-5 shrink-0 text-secondary-700 transition-transform duration-300",
                  isOpen && "rotate-45"
                )}
                strokeWidth={2.4}
                aria-hidden="true"
              />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={btnId}
              className={cn(
                "grid transition-[grid-template-rows] duration-300 ease-out",
                isOpen ? "[grid-template-rows:1fr]" : "[grid-template-rows:0fr]"
              )}
            >
              <div className="overflow-hidden">
                <div className="border-r-[3px] border-secondary-500/70 px-5 pb-5 pt-0 text-[0.98rem] leading-8 text-neutral-700 me-5 ms-5">
                  {item.answer}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
