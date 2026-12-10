import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  jsonb,
} from "drizzle-orm/pg-core";

/* ------------------------------------------------------------------ */
/*  Leads / Inquiries (درخواست‌ها و پیام‌های تماس)                     */
/* ------------------------------------------------------------------ */
export const inquiries = pgTable("inquiries", {
  id: serial("id").primaryKey(),
  trackingCode: varchar("tracking_code", { length: 24 }).notNull().unique(),
  kind: varchar("kind", { length: 16 }).notNull().default("inquiry"), // inquiry | contact
  name: varchar("name", { length: 140 }).notNull(),
  mobile: varchar("mobile", { length: 20 }).notNull(),
  email: varchar("email", { length: 160 }),
  company: varchar("company", { length: 160 }),
  service: varchar("service", { length: 64 }),
  subject: varchar("subject", { length: 80 }),
  goodsType: varchar("goods_type", { length: 160 }),
  originCountry: varchar("origin_country", { length: 80 }),
  approxValue: varchar("approx_value", { length: 80 }),
  message: text("message"),
  status: varchar("status", { length: 24 }).notNull().default("new"), // new | contacted | in_progress | done
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/*  Blog posts (مقالات)                                                */
/* ------------------------------------------------------------------ */
export type ArticleBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "tip"; text: string }
  | { type: "warning"; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 180 }).notNull().unique(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  content: jsonb("content").$type<ArticleBlock[]>().notNull(),
  category: varchar("category", { length: 64 }).notNull(),
  categorySlug: varchar("category_slug", { length: 64 }).notNull(),
  tags: text("tags").array().notNull().default([]),
  author: varchar("author", { length: 80 }).notNull(),
  authorRole: varchar("author_role", { length: 140 }).notNull().default(""),
  readingMinutes: integer("reading_minutes").notNull().default(6),
  views: integer("views").notNull().default(0),
  coverImage: varchar("cover_image", { length: 300 }),
  coverTone: varchar("cover_tone", { length: 24 }).notNull().default("blue"), // blue | green
  featured: boolean("featured").notNull().default(false),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
});

/* ------------------------------------------------------------------ */
/*  FAQs (سوالات متداول)                                              */
/* ------------------------------------------------------------------ */
export const faqs = pgTable("faqs", {
  id: serial("id").primaryKey(),
  category: varchar("category", { length: 48 }).notNull(), // general | import | export | customs | currency | costs
  categoryLabel: varchar("category_label", { length: 48 }).notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});
