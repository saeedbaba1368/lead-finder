import type { MetadataRoute } from "next";
import { db } from "@/db";
import { posts } from "@/db/schema";
import { SERVICES } from "@/lib/services";
import { SITE } from "@/lib/site";
import { listContentPages } from "@/lib/contentPages";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPaths = [
    "",
    "/about",
    "/services",
    "/tarkhis-kala/",
    ...SERVICES.filter((s) => s.slug !== "customs-clearance").map((s) => s.href),
    "/blog",
    "/faq",
    "/contact",
    "/terms",
    "/privacy",
  ];

  const staticRoutes: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${SITE.url}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : path.startsWith("/services") || path === "/tarkhis-kala/" ? 0.9 : 0.7,
  }));

  let postRoutes: MetadataRoute.Sitemap = [];
  try {
    const rows = await db
      .select({ slug: posts.slug, publishedAt: posts.publishedAt })
      .from(posts);
    postRoutes = rows.map((p) => ({
      url: `${SITE.url}/blog/${p.slug}`,
      lastModified: new Date(p.publishedAt),
      changeFrequency: "monthly",
      priority: 0.6,
    }));
  } catch (err) {
    console.error("sitemap posts query failed:", err);
  }

  let contentRoutes: MetadataRoute.Sitemap = [];
  try {
    contentRoutes = listContentPages().map((page) => ({
      url: page.canonical,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.8,
    }));
  } catch (err) {
    console.error("sitemap content pages failed:", err);
  }

  const allRoutes = [...staticRoutes, ...postRoutes, ...contentRoutes];
  const seen = new Set<string>();
  const deduped: MetadataRoute.Sitemap = [];
  for (const route of allRoutes) {
    if (!seen.has(route.url)) {
      seen.add(route.url);
      deduped.push(route);
    }
  }

  return deduped;
}
