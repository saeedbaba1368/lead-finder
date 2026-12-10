"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumberFa } from "@/lib/format";

/**
 * Animated counter that runs once when scrolled into view.
 * Honors prefers-reduced-motion.
 */
export default function Counter({
  value,
  suffix = "",
  label,
  sublabel,
}: {
  value: number;
  suffix?: string;
  label: string;
  sublabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [display, setDisplay] = useState(0);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");

    const run = () => {
      if (started.current) return;
      started.current = true;
      if (media.matches) {
        setDisplay(value);
        return;
      }
      const duration = 1600;
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(2, -9 * t); // easeOutExpo
        setDisplay(Math.round(value * (t === 1 ? 1 : eased)));
        if (t < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          run();
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [value]);

  return (
    <div ref={ref} className="flex flex-col items-center gap-1 px-2 text-center">
      <p className="text-4xl font-extrabold leading-none text-white tabular-nums sm:text-5xl">
        {formatNumberFa(display)}
        <span className="text-secondary-100">{suffix}</span>
      </p>
      <p className="mt-2 text-xs font-semibold leading-6 text-secondary-100/90 sm:text-sm">{label}</p>
      {sublabel && <p className="text-[0.7rem] text-white/50">{sublabel}</p>}
    </div>
  );
}
