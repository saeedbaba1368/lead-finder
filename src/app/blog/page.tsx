import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import {
  ChevronLeft,
  Flame,
  FolderTree,
  CalendarDays,
  Clock3,
  ArrowLeft,
  Inbox,
  PhoneCall,
} from "lucide-react";
import PageHero from "@/components/site/PageHero";
import PostCard from "@/components/site/PostCard";
import SearchBox from "@/components/site/SearchBox";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { desc, eq, count, and } from "drizzle-orm";
import { faDigits, persianDate } from "@/lib/format";
import { cn } from "@/lib/cn";
import { SITE } from "@/lib/site";
import { resolvePostCopy, resolvePublicCopy } from "@/lib/public-copy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "مقالات و دانستنی‌های تجارت",
  description: `راهنماهای کاربردی ترخیص کالا، واردات، صادرات، رفع تعهد ارزی و بخشنامه‌های گمرکی؛ به قلم کارشناسان ${SITE.name}.`,
  alternates: { canonical: "/blog" },
};

const PAGE_SIZE = 6;

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; category?: string }>;
}) {
  const { page: pageParam, category = "" } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);

  let featured: (typeof posts.$inferSelect) | null = null;
  let list: (typeof posts.$inferSelect)[] = [];
  let total = 0;
  let categoryCounts: { category: string; categorySlug: string; count: number }[] = [];
  let popular: (typeof posts.$inferSelect)[] = [];

  try {
    const where = category ? eq(posts.categorySlug, category) : undefined;
    const featuredRows = await db.select().from(posts).where(eq(posts.featured, true)).orderBy(desc(posts.publishedAt)).limit(1);
    featured = featuredRows[0] ? resolvePostCopy(featuredRows[0]) : null;
    const totalRows = await db.select({ total: count() }).from(posts).where(where);
    total = totalRows[0]?.total ?? 0;
    list = await db
      .select()
      .from(posts)
      .where(where)
      .orderBy(desc(posts.publishedAt))
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE)
      .then((rows) => rows.map(resolvePostCopy));
    categoryCounts = await db
      .select({ category: posts.category, categorySlug: posts.categorySlug, count: count() })
      .from(posts)
      .groupBy(posts.category, posts.categorySlug)
      .then((rows) => rows.map((row) => ({ ...row, category: resolvePublicCopy(row.category) })));
    popular = (await db.select().from(posts).orderBy(desc(posts.views)).limit(4)).map(resolvePostCopy);
  } catch (err) {
    console.error("blog query failed:", err);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const activeCategoryLabel = categoryCounts.find((c) => c.categorySlug === category)?.category;

  const buildHref = (p: number, cat: string) => {
    const params = new URLSearchParams();
    if (cat) params.set("category", cat);
    if (p > 1) params.set("page", String(p));
    const qs = params.toString();
    return qs ? `/blog?${qs}` : "/blog";
  };

  return (
    <>
      <PageHero
        breadcrumb={[{ label: "خانه", href: "/" }, { label: "مقالات" }]}
        title="مقالات و دانستنی‌های تجارت"
        subtitle="تجربه‌ی واقعی از دل گمرکات کشور؛ راهنماهایی که در عمل به دردتان می‌خورد."
      >
        <SearchBox size="lg" placeholder="جستجو در مقالات: ترخیص، HS Code، رفع تعهد…" />
      </PageHero>

      {/* Category chips — horizontally scrollable on mobile */}
      <div className="sticky top-16 z-20 border-b border-neutral-100 bg-white/90 backdrop-blur-md md:top-20">
        <div
          className="no-scrollbar mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6 md:px-8 lg:px-12"
          role="tablist"
          aria-label="فیلتر دسته‌بندی مقالات"
        >
          <Link
            href="/blog"
            role="tab"
            aria-selected={!category}
            className={cn(
              "flex h-11 shrink-0 items-center rounded-full border px-5 text-sm font-bold transition",
              !category
                ? "border-primary-600 bg-primary-600 text-white"
                : "border-neutral-300 text-neutral-700 hover:border-primary-500 hover:text-primary-700"
            )}
          >
            همه مقالات
          </Link>
          {categoryCounts.map((c) => (
            <Link
              key={c.categorySlug}
              href={`/blog?category=${c.categorySlug}`}
              role="tab"
              aria-selected={category === c.categorySlug}
              className={cn(
                "flex h-11 shrink-0 items-center gap-2 rounded-full border px-5 text-sm font-bold transition",
                category === c.categorySlug
                  ? "border-primary-600 bg-primary-600 text-white"
                  : "border-neutral-300 text-neutral-700 hover:border-primary-500 hover:text-primary-700"
              )}
            >
              {c.category}
              <span className={cn("text-xs", category === c.categorySlug ? "text-white/80" : "text-neutral-400")}>
                {faDigits(c.count)}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:px-8 lg:grid-cols-12 lg:px-12">
        {/* ── Main column ─────────────────────────── */}
        <div className="lg:col-span-8">
          {/* Featured post */}
          {featured && !category && page === 1 && (
            <Link
              href={`/blog/${featured.slug}`}
              className="group grid overflow-hidden rounded-3xl border border-primary-100 bg-white shadow-soft transition hover:shadow-lift md:grid-cols-2"
            >
              <div className="relative aspect-[16/10] md:aspect-auto md:min-h-64">
                {featured.coverImage ? (
                  <Image
                    src={featured.coverImage}
                    alt={featured.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                    className="object-cover"
                  />
                ) : (
                  <div className="dot-grid h-full w-full bg-gradient-to-br from-primary-800 to-secondary-700" />
                )}
                <span className="absolute right-4 top-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-accent-500 px-4 text-sm font-extrabold text-primary-900 shadow-cta">
                  <Flame className="size-4" aria-hidden="true" />
                  مقاله ویژه
                </span>
              </div>
              <div className="flex flex-col p-6 md:p-7">
                <span className="text-xs font-extrabold text-secondary-800">{featured.category}</span>
                <h2 className="mt-2 text-xl font-extrabold leading-9 text-primary-900 md:text-2xl md:leading-10">
                  {featured.title}
                </h2>
                <p className="mt-3 line-clamp-3 leading-7 text-neutral-600">{featured.excerpt}</p>
                <div className="mt-auto flex flex-wrap items-center gap-4 pt-5 text-xs text-neutral-600">
                  <span className="flex items-center gap-1.5">
                    <CalendarDays className="size-4" aria-hidden="true" />
                    {persianDate(featured.publishedAt)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock3 className="size-4" aria-hidden="true" />
                    {faDigits(featured.readingMinutes)} دقیقه مطالعه
                  </span>
                </div>
              </div>
            </Link>
          )}

          {/* Result summary when filtering */}
          {category && (
            <p className="mb-4 flex items-center gap-2 text-sm font-semibold text-neutral-600">
              <FolderTree className="size-5 text-primary-600" aria-hidden="true" />
              {faDigits(total)} مقاله در «{activeCategoryLabel ?? category}»
              <Link href="/blog" className="font-bold text-primary-600 hover:underline">حذف فیلتر</Link>
            </p>
          )}

          {/* Article grid */}
          {list.length > 0 ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              {list.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-16 text-center">
              <Inbox className="size-14 text-neutral-300" strokeWidth={1.4} aria-hidden="true" />
              <p className="mt-4 font-extrabold text-primary-900">هنوز مقاله‌ای در این دسته منتشر نشده است.</p>
              <p className="mt-1 text-sm text-neutral-600">دسته دیگری را انتخاب کنید یا به همه مقالات برگردید.</p>
              <Link href="/blog" className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-primary-600 px-6 font-bold text-primary-700 transition hover:bg-primary-50">
                همه مقالات
              </Link>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <nav className="mt-8 flex items-center justify-center gap-2" aria-label="صفحه‌بندی مقالات">
              {page > 1 && (
                <Link href={buildHref(page - 1, category)} rel="prev" className="flex h-12 min-w-12 items-center justify-center rounded-xl border border-neutral-300 px-4 font-bold text-neutral-700 transition hover:border-primary-500 hover:text-primary-700" aria-label="صفحه قبل">
                  <ChevronLeft className="size-5 rotate-180" aria-hidden="true" />
                </Link>
              )}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <Link
                  key={p}
                  href={buildHref(p, category)}
                  aria-current={p === page ? "page" : undefined}
                  className={cn(
                    "flex size-12 items-center justify-center rounded-xl border text-lg font-extrabold transition",
                    p === page
                      ? "border-primary-600 bg-primary-600 text-white"
                      : "border-neutral-300 text-neutral-700 hover:border-primary-500 hover:text-primary-700"
                  )}
                >
                  {faDigits(p)}
                </Link>
              ))}
              {page < totalPages && (
                <Link href={buildHref(page + 1, category)} rel="next" className="flex h-12 min-w-12 items-center justify-center rounded-xl border border-neutral-300 px-4 font-bold text-neutral-700 transition hover:border-primary-500 hover:text-primary-700" aria-label="صفحه بعد">
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </Link>
              )}
            </nav>
          )}
        </div>

        {/* ── Sidebar (desktop) ─────────────────────────── */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-24 space-y-6">
            {/* Categories */}
            <div className="rounded-2xl border border-primary-100 bg-white p-6 shadow-soft">
              <h2 className="flex items-center gap-2 font-extrabold text-primary-900">
                <FolderTree className="size-5 text-secondary-700" aria-hidden="true" />
                دسته‌بندی‌ها
              </h2>
              <ul className="mt-3 divide-y divide-neutral-100">
                {categoryCounts.map((c) => (
                  <li key={c.categorySlug}>
                    <Link
                      href={`/blog?category=${c.categorySlug}`}
                      className="flex min-h-11 items-center justify-between rounded-lg px-2 text-sm font-semibold text-neutral-700 transition hover:bg-primary-50 hover:text-primary-800"
                    >
                      {c.category}
                      <span className="rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-bold text-neutral-600">
                        {faDigits(c.count)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Most read */}
            <div className="rounded-2xl border border-primary-100 bg-white p-6 shadow-soft">
              <h2 className="flex items-center gap-2 font-extrabold text-primary-900">
                <Flame className="size-5 text-accent-600" aria-hidden="true" />
                پربازدیدترین مقالات
              </h2>
              <ol className="mt-3 space-y-1">
                {popular.map((p, i) => (
                  <li key={p.id}>
                    <Link href={`/blog/${p.slug}`} className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-primary-50">
                      <span className="text-xl font-extrabold text-primary-200 transition-colors group-hover:text-primary-500">
                        {faDigits(i + 1)}
                      </span>
                      <span className="text-sm font-semibold leading-7 text-neutral-800 transition-colors group-hover:text-primary-800">
                        {p.title}
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>

            {/* CTA box */}
            <div className="overflow-hidden rounded-2xl bg-gradient-to-br from-primary-800 to-primary-600 p-6 text-white shadow-lift">
              <PhoneCall className="size-8 text-accent-500" strokeWidth={1.6} aria-hidden="true" />
              <p className="mt-3 text-lg font-extrabold leading-8">کالایتان در گمرک مانده؟</p>
              <p className="mt-1 text-sm leading-7 text-white/80">کارشناس ترخیص ما همین حالا پاسخگوست؛ مشاوره اولیه رایگان است.</p>
              <Link href="/contact" className="mt-4 inline-flex h-12 items-center gap-2 rounded-xl bg-accent-500 px-5 font-extrabold text-primary-900 transition hover:bg-accent-600">
                صحبت با کارشناس
                <ArrowLeft className="size-5" aria-hidden="true" />
              </Link>
              <a href={SITE.phoneHref} dir="ltr" className="mt-3 block text-center text-sm font-bold text-white/70 transition hover:text-white">
                {SITE.phoneDisplay}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </>
  );
}
