import Link from "next/link";
import Image from "next/image";
import type { InferSelectModel } from "drizzle-orm";
import {
  CalendarDays,
  Clock3,
  Ship,
  Plane,
  FileCheck2,
  HandCoins,
  Newspaper,
  Megaphone,
  Newspaper as NewsFallback,
  type LucideIcon,
} from "lucide-react";
import type { posts } from "@/db/schema";
import { faDigits, persianDate } from "@/lib/format";
import { cn } from "@/lib/cn";

export type Post = InferSelectModel<typeof posts>;

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  import: Ship,
  export: Plane,
  customs: FileCheck2,
  currency: HandCoins,
  news: Megaphone,
};

export default function PostCard({ post }: { post: Post }) {
  const CategoryIcon = CATEGORY_ICONS[post.categorySlug] ?? Newspaper ?? NewsFallback;

  return (
    <Link
      href={`/blog/${post.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-primary-100 bg-white shadow-soft transition-all duration-200 hover:-translate-y-1 hover:shadow-lift"
    >
      {/* Cover */}
      <div className="relative aspect-[16/9] w-full overflow-hidden">
        {post.coverImage ? (
          <Image
            src={post.coverImage}
            alt={post.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className={cn(
              "dot-grid flex h-full w-full items-center justify-center bg-gradient-to-br transition-transform duration-500 group-hover:scale-105",
              post.coverTone === "green"
                ? "from-secondary-800 via-secondary-700 to-secondary-500"
                : "from-primary-900 via-primary-700 to-primary-500"
            )}
          >
            <CategoryIcon className="size-16 text-white/85" strokeWidth={1.3} aria-hidden="true" />
          </div>
        )}
        <span className="absolute right-3 top-3 rounded-full bg-secondary-50/95 px-3 py-1 text-[0.72rem] font-bold text-secondary-800 backdrop-blur">
          {post.category}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-lg font-extrabold leading-8 text-primary-900 transition-colors group-hover:text-primary-700">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-7 text-neutral-600">{post.excerpt}</p>
        <div className="mt-auto flex items-center gap-4 border-t border-neutral-100 pt-4 text-xs text-neutral-600">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4" aria-hidden="true" />
            <time dateTime={new Date(post.publishedAt).toISOString()}>{persianDate(post.publishedAt)}</time>
          </span>
          <span className="flex items-center gap-1.5">
            <Clock3 className="size-4" aria-hidden="true" />
            {faDigits(post.readingMinutes)} دقیقه مطالعه
          </span>
        </div>
      </div>
    </Link>
  );
}
