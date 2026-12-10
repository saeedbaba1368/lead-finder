"use client";

import { useRef, useState, useEffect } from "react";
import { Quote, Star } from "lucide-react";
import { TESTIMONIALS } from "@/lib/site";
import { cn } from "@/lib/cn";

const toneClasses = {
  blue: "bg-primary-100 text-primary-800",
  green: "bg-secondary-100 text-secondary-800",
  amber: "bg-accent-100 text-primary-900",
} as const;

export default function Testimonials() {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const onScroll = () => {
      const cardWidth = el.scrollWidth / TESTIMONIALS.length;
      const idx = Math.round(Math.abs(el.scrollLeft) / cardWidth);
      setActive(Math.min(TESTIMONIALS.length - 1, Math.max(0, idx)));
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const scrollTo = (i: number) => {
    const el = scrollerRef.current;
    if (!el) return;
    const cardWidth = el.scrollWidth / TESTIMONIALS.length;
    el.scrollTo({ left: -cardWidth * i, behavior: "smooth" });
  };

  const cards = TESTIMONIALS.map((t, i) => (
    <figure
      key={i}
      className="flex w-[86%] shrink-0 snap-center flex-col rounded-2xl border border-primary-100 bg-white p-6 shadow-soft sm:w-[60%] md:w-auto"
    >
      <Quote className="size-8 text-secondary-500" fill="currentColor" strokeWidth={0} aria-hidden="true" />
      <div className="mt-2 flex items-center gap-0.5" aria-label="۵ ستاره از ۵">
        {Array.from({ length: 5 }).map((_, s) => (
          <Star key={s} className="size-4 fill-accent-500 text-accent-600" aria-hidden="true" />
        ))}
      </div>
      <blockquote className="mt-3 flex-1 leading-8 text-neutral-800">«{t.text}»</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-neutral-300/60 pt-4">
        <span
          aria-hidden="true"
          className={cn(
            "flex size-12 items-center justify-center rounded-full text-base font-extrabold",
            toneClasses[t.tone]
          )}
        >
          {t.initials}
        </span>
        <span>
          <span className="block font-extrabold text-primary-900">{t.name}</span>
          <span className="mt-0.5 block text-xs leading-5 text-neutral-600">{t.role}</span>
        </span>
      </figcaption>
    </figure>
  ));

  return (
    <div>
      {/* Mobile / tablet: snap slider */}
      <div
        ref={scrollerRef}
        aria-label="نظرات مشتریان"
        className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 md:hidden"
      >
        {cards}
      </div>
      {/* dots */}
      <div className="mt-4 flex items-center justify-center gap-2 md:hidden" role="tablist" aria-label="انتخاب نظر">
        {TESTIMONIALS.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={active === i}
            aria-label={`نظر ${i + 1}`}
            onClick={() => scrollTo(i)}
            className={cn(
              "h-2.5 rounded-full transition-all duration-200",
              active === i ? "w-6 bg-secondary-700" : "w-2.5 bg-neutral-300"
            )}
          />
        ))}
      </div>
      {/* Desktop: 3 fixed columns */}
      <div className="hidden gap-6 md:grid md:grid-cols-3">{cards}</div>
    </div>
  );
}
