"use client";

import { useEffect, useState } from "react";
import { ListTree } from "lucide-react";
import { cn } from "@/lib/cn";

export type TocItem = { id: string; text: string };

/** Sticky table of contents with scroll-spy — desktop only. */
export default function ArticleTOC({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState<string>(items[0]?.id ?? "");

  useEffect(() => {
    const headings = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => !!el);
    if (headings.length === 0) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
    );
    headings.forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label="فهرست مطالب مقاله" className="rounded-2xl border border-primary-100 bg-primary-50/60 p-5">
      <p className="flex items-center gap-2 font-extrabold text-primary-800">
        <ListTree className="size-5" aria-hidden="true" />
        در این مقاله می‌خوانید
      </p>
      <ul className="mt-3 space-y-1 border-r border-primary-100 pr-3">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "location" : undefined}
              className={cn(
                "-mr-[13px] block rounded-lg border-r-2 py-2 pl-2 text-sm leading-6 transition-colors",
                active === item.id
                  ? "border-secondary-600 font-bold text-secondary-800"
                  : "border-transparent text-neutral-600 hover:text-primary-700"
              )}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
