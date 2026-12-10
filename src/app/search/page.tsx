import Link from "next/link";
import type { Metadata } from "next";
import { SearchX, ArrowLeft, MessageCircleQuestion, Search } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import PostCard, { type Post } from "@/components/site/PostCard";
import SearchBox from "@/components/site/SearchBox";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { asc } from "drizzle-orm";
import { faDigits } from "@/lib/format";
import { resolvePostCopy } from "@/lib/public-copy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "نتایج جستجو",
  robots: { index: false, follow: true },
};

/** Normalize Persian/Arabic letter variants so search doesn't miss results. */
function normalizePersian(s: string): string {
  return s
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[أإآا]/g, "ا")
    .replace(/ه[ ‌]/g, "ه ")
    .trim();
}

const SUGGESTIONS = ["ترخیص کالا", "رفع تعهد ارزی", "HS Code", "واردات از چین", "ثبت سفارش"];

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const normalized = normalizePersian(query);

  let results: Post[] = [];
  if (normalized.length >= 2) {
    let all: Post[] = [];
    try {
      all = (await db.select().from(posts).orderBy(asc(posts.publishedAt))).map(resolvePostCopy);
    } catch (err) {
      console.error("search query failed:", err);
    }
    results = all.filter((post) => {
      const haystack = normalizePersian(
        [post.title, post.excerpt, post.category, post.tags.join(" ")].join(" ")
      );
      return haystack.includes(normalized);
    });
  }

  return (
    <>
      <PageHero
        breadcrumb={[{ label: "خانه", href: "/" }, { label: "جستجو" }]}
        title={query ? `نتایج جستجو برای: «${query}»` : "جستجو در مقالات"}
        subtitle={
          query
            ? `${faDigits(results.length)} مقاله یافت شد`
            : "عبارت مورد نظرتان را بنویسید؛ مثلاً «ترخیص خودرو» یا «رفع تعهد ارزی»."
        }
      >
        <SearchBox initialQuery={query} size="lg" autoFocus={!query} placeholder="جستجو در مقالات…" />
      </PageHero>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 md:px-8">
        {!query && (
          <div className="mt-2">
            <p className="text-sm font-bold text-neutral-600">جستجوهای پرتکرار:</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <Link
                  key={s}
                  href={`/search?q=${encodeURIComponent(s)}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-primary-100 bg-primary-50 px-4 text-sm font-bold text-primary-800 transition hover:border-primary-500"
                >
                  <Search className="size-4" aria-hidden="true" />
                  {s}
                </Link>
              ))}
            </div>
          </div>
        )}

        {query && results.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {query && results.length === 0 && (
          <div className="flex flex-col items-center rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
            <span className="flex size-24 items-center justify-center rounded-full bg-primary-50">
              <SearchX className="size-12 text-primary-400" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <h2 className="mt-6 text-xl font-extrabold text-primary-900">مطلبی با این عنوان پیدا نکردیم.</h2>
            <p className="mt-2 max-w-md leading-8 text-neutral-600">
              املای عبارت را بررسی کنید یا یکی از موضوعات پرتکرار زیر را امتحان کنید.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <Link
                  key={s}
                  href={`/search?q=${encodeURIComponent(s)}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-neutral-300 px-4 text-sm font-bold text-neutral-700 transition hover:border-primary-500 hover:text-primary-700"
                >
                  {s}
                </Link>
              ))}
            </div>
            <Link
              href="/contact"
              className="mt-8 inline-flex h-14 items-center gap-2 rounded-xl border border-accent-600/70 bg-accent-500 px-8 text-lg font-extrabold text-primary-900 shadow-cta transition hover:bg-accent-600"
            >
              <MessageCircleQuestion className="size-6" aria-hidden="true" />
              از کارشناس بپرسید
              <ArrowLeft className="size-5" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
