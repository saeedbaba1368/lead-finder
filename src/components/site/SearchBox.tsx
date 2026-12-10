"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { cn } from "@/lib/cn";

export default function SearchBox({
  initialQuery = "",
  placeholder = "جستجو در مقالات…",
  size = "md",
  autoFocus,
}: {
  initialQuery?: string;
  placeholder?: string;
  size?: "md" | "lg";
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const query = q.trim();
    if (query) router.push(`/search?q=${encodeURIComponent(query)}`);
  }

  return (
    <form onSubmit={onSubmit} role="search" className="w-full">
      <label htmlFor="site-search" className="sr-only">جستجو در مقالات</label>
      <div
        className={cn(
          "flex w-full items-center gap-2 overflow-hidden rounded-2xl border border-primary-100 bg-white shadow-soft transition focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/15",
          size === "lg" ? "h-14 pe-2" : "h-12 pe-1.5"
        )}
      >
        <input
          id="site-search"
          type="search"
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent px-4 text-base outline-none placeholder:text-neutral-400/90"
          enterKeyHint="search"
        />
        <button
          type="submit"
          aria-label="جستجو"
          className={cn(
            "flex shrink-0 items-center justify-center gap-2 rounded-xl bg-primary-600 font-bold text-white transition hover:bg-primary-700",
            size === "lg" ? "h-10 px-4" : "size-9"
          )}
        >
          <Search className="size-5" aria-hidden="true" />
          {size === "lg" && <span className="hidden sm:inline">جستجو</span>}
        </button>
      </div>
    </form>
  );
}
