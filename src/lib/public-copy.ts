import type { ArticleBlock, posts } from "@/db/schema";
import { SITE } from "./site";

const copy = {
  companyName: SITE.name,
  brandName: SITE.shortName,
  clearanceLabel: SITE.onlineClearanceLabel,
  clearanceName: SITE.onlinePlatformName,
} as const;

/** Resolve config-backed copy in seeded content and normalize the former Persian company name in existing rows. */
export function resolvePublicCopy(text: string): string {
  return text
    .replace(/سپنتا[\s\u200c]+هلدینگ/g, () => SITE.name)
    .replace(/\{\{(companyName|brandName|clearanceLabel|clearanceName)\}\}/g, (_token, key: keyof typeof copy) => copy[key]);
}

export function resolveFaqCopy<T extends { question: string; answer: string }>(faq: T): T {
  return { ...faq, question: resolvePublicCopy(faq.question), answer: resolvePublicCopy(faq.answer) };
}

function resolveBlockCopy(block: ArticleBlock): ArticleBlock {
  if ("text" in block) return { ...block, text: resolvePublicCopy(block.text) };
  if ("items" in block) return { ...block, items: block.items.map(resolvePublicCopy) };
  return { ...block, head: block.head.map(resolvePublicCopy), rows: block.rows.map((row) => row.map(resolvePublicCopy)) };
}

type Post = typeof posts.$inferSelect;

export function resolvePostCopy(post: Post): Post {
  return {
    ...post,
    title: resolvePublicCopy(post.title),
    excerpt: resolvePublicCopy(post.excerpt),
    category: resolvePublicCopy(post.category),
    author: resolvePublicCopy(post.author),
    authorRole: resolvePublicCopy(post.authorRole),
    tags: post.tags.map(resolvePublicCopy),
    content: post.content.map(resolveBlockCopy),
  };
}
