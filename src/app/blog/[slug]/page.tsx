import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  CalendarDays,
  Clock3,
  Eye,
  ChevronLeft,
  ChevronRight,
  Tag,
  PhoneCall,
  ArrowLeft,
  UserRound,
} from "lucide-react";
import ReadingProgress from "@/components/site/ReadingProgress";
import ArticleBody from "@/components/site/ArticleBody";
import ArticleTOC from "@/components/site/ArticleTOC";
import ShareButtons from "@/components/site/ShareButtons";
import PostCard from "@/components/site/PostCard";
import { LinkButton } from "@/components/site/Button";
import { db } from "@/db";
import { posts, type ArticleBlock } from "@/db/schema";
import { eq, desc, and, ne } from "drizzle-orm";
import { faDigits, persianDate } from "@/lib/format";
import { SITE } from "@/lib/site";
import { resolvePostCopy } from "@/lib/public-copy";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const [row] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
    if (!row) return { title: "مقاله یافت نشد" };
    const post = resolvePostCopy(row);
    return {
      title: post.title,
      description: post.excerpt,
      alternates: { canonical: `/blog/${post.slug}` },
      openGraph: {
        type: "article",
        title: post.title,
        description: post.excerpt,
        publishedTime: new Date(post.publishedAt).toISOString(),
        authors: [post.author],
        tags: post.tags,
        images: post.coverImage ? [{ url: post.coverImage, width: 1280, height: 720 }] : undefined,
      },
    };
  } catch {
    return { title: "مقاله" };
  }
}

function initialsOf(name: string) {
  return name.split(/\s+/).map((w) => w[0]).slice(0, 2).join(".");
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let post: (typeof posts.$inferSelect) | null = null;
  try {
    const [row] = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
    post = row ? resolvePostCopy(row) : null;
  } catch (err) {
    console.error("article query failed:", err);
  }
  if (!post) notFound();

  let related: (typeof posts.$inferSelect)[] = [];
  let popular: (typeof posts.$inferSelect)[] = [];
  try {
    related = await db
      .select()
      .from(posts)
      .where(and(eq(posts.categorySlug, post.categorySlug), ne(posts.id, post.id)))
      .orderBy(desc(posts.publishedAt))
      .limit(3)
      .then((rows) => rows.map(resolvePostCopy));
    popular = (await db.select().from(posts).orderBy(desc(posts.views)).limit(3)).map(resolvePostCopy);
  } catch (err) {
    console.error("related query failed:", err);
  }

  const blocks = post.content as ArticleBlock[];
  const toc = blocks
    .map((b, i) => ({ b, i }))
    .filter(({ b }) => b.type === "h2")
    .map(({ b, i }) => ({ id: `sec-${i}`, text: (b as { text: string }).text }));

  const splitAt = Math.max(1, Math.floor(blocks.length * 0.45));
  const firstHalf = blocks.slice(0, splitAt);
  const secondHalf = blocks.slice(splitAt);

  const articleUrl = `${SITE.url}/blog/${post.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.excerpt,
    inLanguage: "fa-IR",
    image: post.coverImage ? [`${SITE.url}${post.coverImage}`] : undefined,
    author: { "@type": "Person", name: post.author },
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      logo: { "@type": "ImageObject", url: `${SITE.url}${SITE.brandMark}` },
    },
    datePublished: new Date(post.publishedAt).toISOString(),
    dateModified: new Date(post.publishedAt).toISOString(),
    mainEntityOfPage: articleUrl,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingProgress />

      {/* ══════ Article header ══════ */}
      <div className="border-b border-neutral-100 bg-white pb-8 pt-24 md:pt-28">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 md:px-8">
          <nav aria-label="مسیر صفحه">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600 sm:text-sm">
              <li><Link href="/" className="transition hover:text-primary-700">خانه</Link></li>
              <li aria-hidden="true"><ChevronLeft className="size-4" /></li>
              <li><Link href="/blog" className="transition hover:text-primary-700">مقالات</Link></li>
              <li aria-hidden="true"><ChevronLeft className="size-4" /></li>
              <li aria-current="page" className="font-semibold text-primary-800">{post.category}</li>
            </ol>
          </nav>

          <span className="mt-6 inline-flex h-9 items-center rounded-full bg-secondary-50 px-4 text-sm font-bold text-secondary-800">
            {post.category}
          </span>
          <h1 className="mt-4 text-[1.75rem] font-extrabold leading-[1.5] text-primary-900 md:text-[2.35rem] md:leading-[1.4]">
            {post.title}
          </h1>
          <p className="mt-3 max-w-3xl text-lg leading-8 text-neutral-600">{post.excerpt}</p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-neutral-100 pt-5 text-sm text-neutral-600">
            <span className="flex items-center gap-2.5">
              <span aria-hidden="true" className="flex size-11 items-center justify-center rounded-full bg-primary-100 text-sm font-extrabold text-primary-800">
                {initialsOf(post.author)}
              </span>
              <span>
                <span className="block font-extrabold text-primary-900">{post.author}</span>
                <span className="block text-[0.72rem] text-neutral-500">{post.authorRole}</span>
              </span>
            </span>
            <span className="flex items-center gap-1.5">
              <CalendarDays className="size-4" aria-hidden="true" />
              <time dateTime={new Date(post.publishedAt).toISOString()}>{persianDate(post.publishedAt)}</time>
            </span>
            <span className="flex items-center gap-1.5">
              <Clock3 className="size-4" aria-hidden="true" />
              {faDigits(post.readingMinutes)} دقیقه مطالعه
            </span>
            <span className="flex items-center gap-1.5">
              <Eye className="size-4" aria-hidden="true" />
              {faDigits(post.views)} بازدید
            </span>
          </div>
        </div>
      </div>

      {/* ══════ Featured image ══════ */}
      {post.coverImage && (
        <div className="mx-auto max-w-5xl px-4 pt-8 sm:px-6 md:px-8">
          <Image
            src={post.coverImage}
            alt={post.title}
            width={1280}
            height={720}
            priority
            className="aspect-[16/9] w-full rounded-3xl object-cover shadow-lift"
          />
        </div>
      )}

      {/* ══════ Body + sidebar ══════ */}
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 md:px-8 lg:grid-cols-12">
        <article className="min-w-0 lg:col-span-8">
          {/* Mobile TOC */}
          {toc.length > 0 && (
            <details className="group mb-6 rounded-2xl border border-primary-100 bg-primary-50/60 lg:hidden">
              <summary className="flex min-h-14 cursor-pointer items-center justify-between px-5 font-extrabold text-primary-800">
                در این مقاله می‌خوانید
                <ChevronRight className="size-5 rotate-90 transition-transform duration-200 group-open:rotate-[270deg]" aria-hidden="true" />
              </summary>
              <ul className="space-y-1 border-t border-primary-100 p-4">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a href={`#${item.id}`} className="block rounded-lg px-3 py-2 text-sm leading-7 text-neutral-700 transition hover:bg-white hover:text-primary-800">
                      {item.text}
                    </a>
                  </li>
                ))}
              </ul>
            </details>
          )}

          <ArticleBody blocks={firstHalf} />

          {/* Mid-article CTA */}
          <aside className="my-8 flex flex-col items-start gap-4 rounded-2xl border border-primary-100 bg-primary-50 p-5 sm:flex-row sm:items-center">
            <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary-600 text-white">
              <PhoneCall className="size-7" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-extrabold leading-7 text-primary-900">کالایتان در گمرک مانده؟ همین حالا با کارشناس ترخیص صحبت کنید.</p>
              <p className="mt-1 text-xs text-neutral-600">مشاوره اولیه رایگان است؛ پاسخ در کمتر از {SITE.responseTime}.</p>
            </div>
            <Link href="/contact" className="flex h-12 shrink-0 items-center gap-2 rounded-xl bg-primary-600 px-5 font-extrabold text-white transition hover:bg-primary-700">
              تماس با کارشناس
              <ArrowLeft className="size-4" aria-hidden="true" />
            </Link>
          </aside>

          <ArticleBody blocks={secondHalf} />

          {/* Tags */}
          {post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-neutral-100 pt-6">
              <Tag className="size-5 text-neutral-500" aria-hidden="true" />
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/search?q=${encodeURIComponent(tag)}`}
                  className="inline-flex h-9 items-center rounded-full bg-neutral-100 px-4 text-sm font-semibold text-neutral-700 transition hover:bg-primary-50 hover:text-primary-800"
                >
                  {tag}
                </Link>
              ))}
            </div>
          )}

          {/* Share */}
          <div className="mt-6">
            <ShareButtons title={post.title} url={articleUrl} />
          </div>

          {/* Author box */}
          <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-neutral-200 bg-white p-6 sm:flex-row sm:items-start">
            <span aria-hidden="true" className="flex size-20 shrink-0 items-center justify-center rounded-2xl bg-primary-100 text-2xl font-extrabold text-primary-800">
              {initialsOf(post.author)}
            </span>
            <div>
              <p className="flex items-center gap-2 text-xs font-bold text-neutral-500">
                <UserRound className="size-4" aria-hidden="true" />
                نویسنده مقاله
              </p>
              <p className="mt-1 text-lg font-extrabold text-primary-900">{post.author}</p>
              <p className="text-sm text-neutral-600">{post.authorRole}</p>
              <p className="mt-3 text-sm leading-7 text-neutral-700">
                عضو تیم بازرگانی {SITE.name}؛ متخصص امور گمرکی و ارزی با بیش از یک دهه تجربه‌ی عملی در پرونده‌های واردات، صادرات و رفع تعهد ارزی.
              </p>
            </div>
          </div>

          {/* End CTA */}
          <div className="cta-gradient mt-8 rounded-2xl p-6 text-center md:p-8">
            <p className="text-xl font-extrabold text-white md:text-2xl">سوالی درباره این موضوع دارید؟</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-white/85">کارشناسان {SITE.shortName} آماده‌اند پرونده شما را رایگان بررسی کنند.</p>
            <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <LinkButton href={SITE.onlineClearanceUrl} variant="primary">
                {SITE.onlineClearanceLabel}
                <ArrowLeft className="size-5" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/contact" variant="outlineLight">تماس با ما</LinkButton>
            </div>
          </div>
        </article>

        {/* Sidebar */}
        <aside className="hidden lg:col-span-4 lg:block">
          <div className="sticky top-24 space-y-6">
            <ArticleTOC items={toc} />
            <div className="rounded-2xl border border-primary-100 bg-primary-50/60 p-6">
              <p className="font-extrabold text-primary-900">پربازدیدترین مقالات</p>
              <ol className="mt-3 space-y-2">
                {popular.map((p) => (
                  <li key={p.id}>
                    <Link href={`/blog/${p.slug}`} className="block rounded-lg px-2 py-2 text-sm font-semibold leading-7 text-neutral-700 transition hover:bg-white hover:text-primary-800">
                      {p.title}
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </aside>
      </div>

      {/* ══════ Related posts ══════ */}
      {related.length > 0 && (
        <section className="border-t border-neutral-100 bg-primary-50/40 py-12" aria-labelledby="related-heading">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 md:px-8">
            <h2 id="related-heading" className="text-2xl font-extrabold text-primary-800">مقالات مرتبط</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <PostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
