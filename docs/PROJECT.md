# PROJECT.md — architecture & operating manual

Deep context for anyone (human or agent) about to change this codebase.
Companion files: [`../AGENTS.md`](../AGENTS.md) (rules) · [`ROADMAP.md`](ROADMAP.md) (what next) ·
[`KICKOFF.md`](KICKOFF.md) (how to open a new chat).

---

## 1. Product in one paragraph

A Persian, right-to-left marketing and lead-generation website for **Sepanta Holding**
(گروه بازرگانی سپنتا), a Tehran-based trading group offering imports, exports, customs
clearance (ترخیص کالا) and currency-obligation settlement (رفع تعهد ارزی). Its job is to rank
for high-intent Persian search terms (customs offices, import corridors, clearance disputes),
build trust, and convert visitors into inquiries that land in a small built-in admin inbox.
There is no CMS: marketing copy lives in TypeScript modules and raw HTML files, and
blog/FAQ content lives in PostgreSQL.

Stack: **Next.js 16.2 (App Router) · React 19.2 · TypeScript 5.9 (strict) · Tailwind CSS 4.1
(@theme tokens) · Drizzle ORM 0.45 + node-postgres · sanitize-html · lucide-react ·
Vazirmatn variable font**.

---

## 2. Repository map

```
.
├── AGENTS.md                 # agent contract (read first)
├── README.md                 # human quickstart
├── docs/                     # PROJECT / ROADMAP / KICKOFF
├── src/
│   ├── app/
│   │   ├── layout.tsx        # <html lang="fa" dir="rtl">, Organization JSON-LD, Header/Footer/CTA bar
│   │   ├── page.tsx          # homepage (dynamic: posts + FAQs)
│   │   ├── tarkhis-kala/     # customs-clearance hub, the SEO flagship (~39 KB)
│   │   ├── [...slug]/        # renders the 25 HTML landing pages
│   │   ├── services/         # services index + [slug] (SSG: import/export/currency-obligations)
│   │   ├── blog/             # list, [slug], category/[category]
│   │   ├── faq/ · search/ · contact/ · inquiry/ · about/ · privacy/ · terms/
│   │   ├── admin/            # inquiry inbox + login (cookie token)
│   │   ├── api/              # inquiry intake, admin login/logout/status, health
│   │   ├── sitemap.ts · robots.ts
│   │   └── globals.css       # Tailwind v4 @theme brand tokens + gradients
│   ├── components/site/      # Header, Footer, Button, PageHero, PostCard, FAQ, TOC, SearchBox…
│   ├── components/admin/     # AdminLogin, AdminTable
│   ├── components/forms/     # ContactForm, FormSuccess
│   ├── db/                   # index.ts (pool/drizzle), schema.ts (inquiries, posts, faqs)
│   ├── lib/                  # site.ts, services.ts, contentPages.ts, format.ts, public-copy.ts, adminAuth.ts
│   └── instrumentation.ts    # warns when ADMIN_PASSWORD is missing
├── content-pages/            # 25 HTML landing pages + pages.config.json + Persian README
├── scripts/seed.mjs          # seeds blog posts + FAQs
├── tests/                    # node:test suites (unit + HTTP)
├── public/                   # icon.svg (images/ intentionally not yet present — see R1)
└── .github/workflows/ci.yml  # npm ci + npm run verify
```

---

## 3. Rendering model

| Mode | Routes | Why |
| --- | --- | --- |
| Static | `/about`, `/contact`, `/privacy`, `/terms`, `/_not-found`, `/robots.txt` | Pure copy |
| SSG (`generateStaticParams`) | `/services/import`, `/services/export`, `/services/currency-obligations` | Service copy from `src/lib/services.ts` |
| Dynamic (`force-dynamic`) | `/`, `/tarkhis-kala`, `[...slug]`, `/blog*`, `/faq`, `/inquiry`, `/search`, `/admin`, `/sitemap.xml`, all `/api/*` | Reads DB, filesystem, or cookies |

Dynamic pages that touch PostgreSQL always wrap the query in `try/catch` and render an empty
state, so the site stays up if the database is down. Keep it that way: a failed query must
never become a 500.

---

## 4. Data layer

`src/db/index.ts` creates a singleton `pg.Pool` from `DATABASE_URL` (throws at import time if
the variable is missing) and exports `db` (Drizzle). Schema (`src/db/schema.ts`):

| Table | Key columns | Notes |
| --- | --- | --- |
| `inquiries` | `tracking_code` (unique, 24 chars), `kind` (`inquiry`/`contact`), `name`, `mobile`, `service`, `message`, `status` (`new`/`contacted`/`in_progress`/`done`), `created_at` | Leads. Written by `POST /api/inquiry`, read by `/admin` and `PATCH /api/admin/inquiries/[id]` |
| `posts` | `slug` (unique), `title`, `excerpt`, `content` (`jsonb` `ArticleBlock[]`), `category`, `tags[]`, `featured`, `published_at` | Blog. Blocks: `p`, `h2`, `h3`, `ul`, `ol`, `quote`, `tip`, `warning`, `table` |
| `faqs` | `category`, `question`, `answer`, `sort_order` | FAQ page + homepage accordion |

Schema is applied with `npm run db:push` (no migration history). `npm run db:seed` resets
`posts` and `faqs` only. Copy tokens `{{brandName}}`, `{{companyName}}`, `{{clearanceLabel}}`,
`{{clearanceName}}` are resolved at render time by `src/lib/public-copy.ts` (which also
normalizes the older company name), so brand renames don't require re-seeding.

---

## 5. Content pages (the SEO engine)

`content-pages/pages.config.json` maps **25** public URLs (20 under `/tarkhis-kala/`,
5 under `/import/`) to UTF-8 HTML files. `src/lib/contentPages.ts` is the only reader:

1. Loads + validates the config (unique keys, `file`/`title`/`description` present, URL shape,
   no collision with reserved routes/prefixes: `/api/`, `/_next/`, `/admin`, `/blog/`, …).
2. Resolves the file with a hardened resolver: rejects absolute paths, Windows drives, UNC,
   `..`, control characters, non-`.html`, directories, and symlinks escaping `CONTENT_ROOT`;
   enforces a 1 MB size cap.
3. Sanitizes the HTML with `sanitize-html` against an allow-list of semantic tags/attributes
   (no `<script>`, no inline handlers), keeping RTL/`lang` attributes.
4. Returns the page plus canonical URL and `hasH1` (the route renders the `<h1>` from `title`
   unless the file already has one).

`src/app/[...slug]/page.tsx` renders it inside the site chrome with breadcrumbs
(`خانه > ترخیص کالا > …`), related-page cards, metadata and JSON-LD. `CONTENT_PAGES_DIR` can
point at a folder outside the app (used on the Windows production host).

**To publish a page:** add the HTML file (UTF-8, `h2`/`h3` only, no `<h1>`, no scripts, link
back to the hub with descriptive Persian anchor text) → add one config entry → restart/redeploy.
No code changes. `content-pages/README.md` is the detailed Persian authoring guide.

---

## 6. Leads & admin

- `POST /api/inquiry` — validates name (≥3), Iranian mobile (normalized), service for
  inquiries, message for contact; silent honeypot on `website`; issues a tracking code;
  returns Persian error messages with 400/422/500.
- `/api/admin/login` — compares `ADMIN_PASSWORD` in constant time and sets an `httpOnly`,
  `sameSite=lax`, `secure`-in-production cookie `sp_admin` containing
  `sha256("sepanta::" + password)`. No user table, no sessions, single shared password.
  Without `ADMIN_PASSWORD` the panel is disabled and `instrumentation.ts` logs a warning.
- `/admin` — server-rendered inbox (latest 300) with counts; `AdminTable` (client) updates
  status via `PATCH`. `robots: noindex, nofollow`; `/admin` and `/api` disallowed in robots.txt.

---

## 7. Design system

`src/app/globals.css` defines Tailwind v4 `@theme` tokens: `primary-900…50` (deep navy/blue),
`secondary-800…50` (green), `accent-500/600/100` (yellow, **CTAs only**), `neutral-*`,
`--color-error`, `--color-warning`, plus `--shadow-soft|lift|cta|header` and the Vazirmatn font
stack. Reusable gradients: `.hero-gradient`, `.cta-gradient`, `.soft-gradient`, `.dot-grid`,
`.on-dark`. Components compose these with `cn()` (`clsx` + `tailwind-merge`); `Button.tsx`
exposes `Button`/`LinkButton` with `variant` + `size`. Layout is mobile-first with a fixed
`MobileCTABar` under `md`.

---

## 8. SEO surface

- `layout.tsx`: `metadataBase`, title template, description, keywords, Open Graph (`fa_IR`),
  Google verification, Organization JSON-LD.
- Per-route `metadata` with `alternates.canonical`; content pages get canonical from config.
- `sitemap.ts` merges static routes + DB posts (tolerant of DB failure) + content pages, dedupes.
- `robots.ts` allows all, disallows `/admin` and `/api`, points to the sitemap.
- FAQ page/home emit `FAQPage` JSON-LD; blog posts emit article JSON-LD.
- Redirect: `/services/customs-clearance[/]` → `/tarkhis-kala/` (301, `skipTrailingSlashRedirect`).

---

## 9. Environment

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | yes (runtime) | PostgreSQL connection string for Drizzle |
| `ADMIN_PASSWORD` | to enable admin | Shared password for `/admin`; empty = disabled |
| `NEXT_PUBLIC_SITE_URL` / `SITE_URL` | no | Canonical origin; default `https://sepantaholding.com` |
| `CONTENT_PAGES_DIR` | no | Absolute path to `content-pages` when hosted outside the app |
| `BASE_URL` (tests only) | no | Target for `npm run test:http` (default `http://localhost:3000`) |

---

## 10. Run, build, deploy

```bash
cp .env.example .env      # fill DATABASE_URL + ADMIN_PASSWORD
npm install
npm run db:push           # create tables
npm run db:seed           # optional: blog + FAQ content
npm run dev
npm run verify            # before shipping
npm run build && npm run start
```

Production target is a Windows host (IIS/NSSM) per `content-pages/README.md`: Node ≥ 22.18,
`CONTENT_PAGES_DIR` set to the absolute content folder, service restart after content changes.
Any Node host works the same way (`next start` behind a reverse proxy, TLS terminated upstream).

---

## 11. Tests

- `tests/contentPages.unit.test.mts` — 60 assertions over path security, sanitization,
  canonical/config validation, breadcrumb splitting. Runs on a temp fixture root, never the real
  content folder: `npm run test:unit`.
- `tests/landing-pages.http.test.mts` — hits every configured URL on a running server
  (`BASE_URL=… npm run test:http`). Reports **SKIP / "NOT TESTED"** rather than PASS if the
  server is unreachable — don't mistake that for coverage.

---

## 12. Known gaps

Documented so they are not re-reported as discoveries; the roadmap tracks them.

1. **R1 — missing images.** `public/images/` does not exist, yet `/images/hero.jpg`,
   `/images/about-team.jpg`, `blog-customs.jpg`, `blog-import.jpg`, `blog-hscode.jpg`,
   `blog-currency.jpg` (and the OG image) are referenced. Hero and blog covers 404 in production.
2. **R2 — sitemap churn.** `lastModified: new Date()` on static/content routes changes on
   every request.
3. **No migration history** — `db:push` only; schema drift is possible between environments.
4. **Single shared admin password**, no rate limiting on `/api/admin/login`, no audit trail.
5. **No CRM integration / email notification** when a lead arrives; the inbox must be checked.
6. **HTTP tests are manual** and skipped in CI (no database service in the workflow).
