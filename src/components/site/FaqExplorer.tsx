"use client";

import { useMemo, useState } from "react";
import { Search, Phone, Inbox } from "lucide-react";
import FAQAccordion from "@/components/site/FAQAccordion";
import { faDigits } from "@/lib/format";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/cn";

export type FaqRow = {
  id: number;
  category: string;
  categoryLabel: string;
  question: string;
  answer: string;
};

const TABS = [
  { key: "all", label: "همه" },
  { key: "general", label: "عمومی" },
  { key: "import", label: "واردات" },
  { key: "export", label: "صادرات" },
  { key: "customs", label: "ترخیص" },
  { key: "currency", label: "تعهدات ارزی" },
  { key: "costs", label: "هزینه‌ها" },
];

export default function FaqExplorer({ items }: { items: FaqRow[] }) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");

  const normalized = query.trim()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .toLowerCase();

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        if (tab !== "all" && item.category !== tab) return false;
        if (normalized) {
          const hay = `${item.question} ${item.answer}`.replace(/[يى]/g, "ی").replace(/ك/g, "ک").toLowerCase();
          if (!hay.includes(normalized)) return false;
        }
        return true;
      }),
    [items, tab, normalized]
  );

  const grouped = useMemo(() => {
    const groups: { label: string; rows: FaqRow[] }[] = [];
    for (const item of filtered) {
      const existing = groups.find((g) => g.label === item.categoryLabel);
      if (existing) existing.rows.push(item);
      else groups.push({ label: item.categoryLabel, rows: [item] });
    }
    return groups;
  }, [filtered]);

  return (
    <div>
      {/* Search */}
      <div className="flex h-14 items-center gap-2 rounded-2xl border border-primary-100 bg-white pe-4 shadow-soft focus-within:border-primary-500 focus-within:ring-4 focus-within:ring-primary-500/15">
        <Search className="ms-4 size-5 shrink-0 text-neutral-400" aria-hidden="true" />
        <label htmlFor="faq-search" className="sr-only">جستجو در سوالات</label>
        <input
          id="faq-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="مثلاً: «دموراژ» یا «سامانه نیما»…"
          className="h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-neutral-400/90"
        />
      </div>

      {/* Category chips — horizontally scrollable on mobile */}
      <div
        className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 pb-1"
        role="tablist"
        aria-label="دسته‌بندی سوالات"
      >
        {TABS.map((t) => {
          const countForTab = t.key === "all" ? items.length : items.filter((i) => i.category === t.key).length;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex h-12 shrink-0 items-center gap-2 rounded-full border px-5 text-sm font-bold transition",
                active
                  ? "border-primary-600 bg-primary-600 text-white"
                  : "border-neutral-300 bg-white text-neutral-700 hover:border-primary-500 hover:text-primary-700"
              )}
            >
              {t.label}
              <span className={cn("text-xs", active ? "text-white/80" : "text-neutral-400")}>{faDigits(countForTab)}</span>
            </button>
          );
        })}
      </div>

      {/* Results */}
      <p className="mt-5 text-sm font-semibold text-neutral-600" role="status">
        {faDigits(filtered.length)} سوال یافت شد
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-14 text-center">
          <Inbox className="size-12 text-neutral-300" strokeWidth={1.4} aria-hidden="true" />
          <p className="mt-4 font-extrabold text-primary-900">سوالی با این مشخصات پیدا نکردیم.</p>
          <p className="mt-1 text-sm text-neutral-600">عبارت دیگری امتحان کنید یا مستقیماً بپرسید.</p>
          <a href={SITE.phoneHref} className="mt-6 inline-flex h-14 items-center gap-2 rounded-xl border border-accent-600/70 bg-accent-500 px-7 text-lg font-extrabold text-primary-900 shadow-cta transition hover:bg-accent-600">
            <Phone className="size-6" aria-hidden="true" />
            تماس با کارشناس
          </a>
        </div>
      ) : (
        <div className="mt-4 space-y-8">
          {grouped.map((group) => (
            <section key={group.label} aria-label={group.label}>
              {tab === "all" && (
                <h2 className="mb-3 border-r-4 border-secondary-500 pr-3 text-xl font-extrabold text-primary-800">
                  {group.label}
                </h2>
              )}
              <FAQAccordion items={group.rows.map((r) => ({ question: r.question, answer: r.answer }))} />
            </section>
          ))}
        </div>
      )}

      {/* Bottom help box */}
      <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-primary-100 bg-primary-50 p-6 sm:flex-row">
        <div>
          <p className="font-extrabold text-primary-900">جواب سوالتان را پیدا نکردید؟</p>
          <p className="mt-1 text-sm text-neutral-600">کارشناسان ما {SITE.hoursShort} پاسخگو هستند.</p>
        </div>
        <a
          href={SITE.phoneHref}
          className="flex h-14 shrink-0 items-center gap-2 rounded-xl bg-primary-600 px-6 font-extrabold text-white transition hover:bg-primary-700"
        >
          <Phone className="size-5" aria-hidden="true" />
          <span dir="ltr">{SITE.phoneDisplay}</span>
        </a>
      </div>
    </div>
  );
}
