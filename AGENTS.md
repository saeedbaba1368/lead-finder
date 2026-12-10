# AGENTS.md — read this first

Project contract for any AI agent (Arena Agent Mode, Codex, Claude Code, Cursor, …)
working in **`saeedbaba1368/lead-finder`**.

> Site: **sepantaholding.com** — Persian (fa-IR), RTL marketing + lead-generation site for
> Sepanta Holding (گروه بازرگانی سپنتا): imports, exports, customs clearance (ترخیص کالا)
> and currency-obligation settlement (رفع تعهد ارزی).
> Stack: **Next.js 16 (App Router) · React 19 · TypeScript strict · Tailwind CSS v4 ·
> Drizzle ORM + PostgreSQL**.

If you only read one more file, read [`docs/PROJECT.md`](docs/PROJECT.md).
Pick work from [`docs/ROADMAP.md`](docs/ROADMAP.md). Task prompts live in
[`docs/KICKOFF.md`](docs/KICKOFF.md).

---

## 1. Commands

```bash
npm install          # first run only (Node >= 22.18)
npm run dev          # http://localhost:3000
npm run verify       # typecheck → lint → unit tests → build  (the gate)
npm run typecheck
npm run lint
npm run test:unit    # 60 tests, no DB, no server needed
npm run build
npm run start        # serve the production build
npm run db:push      # push Drizzle schema to DATABASE_URL
npm run db:seed      # seed blog posts + FAQs (resets those two tables)
bash scripts/bootstrap-from-zip.sh <file.zip>   # only when the session starts from an attached ZIP
npm run pack:compare -- <file>                  # one-file context pack for Arena Compare mode
```

`npm run verify` is the definition of done. Do not report a task finished while it fails.

Local `.env` (copy `.env.example`): only `DATABASE_URL` is truly required; `ADMIN_PASSWORD`
enables `/admin`; `NEXT_PUBLIC_SITE_URL` defaults to `https://sepantaholding.com`.
`npm run verify` injects a dummy `DATABASE_URL` if none is set, so it works without Postgres.

---

## 2. Non-negotiables

1. **Persian + RTL.** All user-facing copy is Persian. `dir="rtl"` and the Vazirmatn font are
   set in `src/app/layout.tsx` / `src/app/globals.css`. Use Persian digits where the codebase
   already does (`faDigits()` from `src/lib/format.ts`). No English strings in the UI.
2. **Business facts live in one place.** Company name, phone, addresses, hours, team, stats,
   socials → `src/lib/site.ts`. Services and the customs/import page index → `src/lib/services.ts`.
   Never hardcode a phone number, address or price in a component.
3. **`content-pages/pages.config.json` is the only URL registry** for the 25 SEO landing
   pages. Adding a page means: write HTML under `content-pages/<group>/`, add one entry to the
   config, done — no code change. Never rename or delete an existing key (production URLs).
4. **Do not touch the 301 redirect** `/services/customs-clearance → /tarkhis-kala/`
   (`next.config.ts`), and never link to the old path.
5. **SEO is a feature.** Every route keeps: unique title + description, `alternates.canonical`,
   correct `h1` (exactly one, inside the hero — HTML content uses `h2`/`h3` only), sitemap
   entry, and JSON-LD where it already exists. Check `src/app/sitemap.ts` when adding routes.
6. **DB access is defensive.** Pages that query PostgreSQL are `export const dynamic =
   "force-dynamic"` and wrap queries in `try/catch` with an empty fallback, so a DB outage
   degrades instead of 500ing. Copy that pattern; do not make a page fail-hard on the DB.
7. **No secrets in the repo.** `ADMIN_PASSWORD`, `DATABASE_URL` stay in env. `.env*` is
   gitignored (`*.example` excepted).
8. **Scope discipline.** One concern per branch/PR. No drive-by refactors, no dependency
   upgrades, no framework migrations, no redesign of an existing page unless the task says so.
9. **Don't "fix" content facts** (dates, numbers, claims, testimonials) unless asked — they are
   business-approved copy. Typos and broken links are fair game.
10. **Server-only modules stay server-only.** `src/lib/contentPages.ts`, `src/lib/adminAuth.ts`
    and `src/db/*` are server code; never import them into a `"use client"` file.

---

## 3. Where things are

| Path | What |
| --- | --- |
| `src/app/page.tsx` | Homepage (dynamic; posts + FAQs from DB) |
| `src/app/tarkhis-kala/page.tsx` | Customs-clearance hub `/tarkhis-kala/` (~39 KB page) |
| `src/app/[...slug]/page.tsx` | Catch-all renderer for the 25 HTML landing pages |
| `src/app/services/`, `about/`, `blog/`, `faq/`, `contact/`, `inquiry/`, `search/` | Public routes |
| `src/app/admin/` + `src/app/api/admin/*` | Cookie-token admin inbox for inquiries |
| `src/app/api/inquiry/route.ts` | Lead intake (validation, honeypot, tracking code) |
| `src/app/sitemap.ts`, `robots.ts` | SEO endpoints (sitemap includes DB posts + content pages) |
| `src/components/site/*` | Header, Footer, Hero, cards, FAQ, forms, CTA bar |
| `src/lib/*` | `site.ts` (brand/config), `services.ts`, `contentPages.ts`, `format.ts`, `public-copy.ts` |
| `src/db/` | Drizzle client + schema (`inquiries`, `posts`, `faqs`) |
| `content-pages/` | HTML landing pages + `pages.config.json` + its Persian README |
| `tests/` | Node test runner: unit (filesystem/sanitizer/config) + HTTP (needs `npm start`) |

---

## 4. Conventions

- **TypeScript strict**, path alias `@/*` → `src/*`. No `any` without a comment; no `@ts-ignore`
  (use `@ts-expect-error` with a reason if unavoidable).
- **Server Components by default.** Add `"use client"` only for state/effects (header menu,
  accordion, forms, TOC). Keep client bundles small.
- **Styling:** Tailwind v4 utilities; brand tokens are defined in `@theme` inside
  `src/app/globals.css` (`primary-*`, `secondary-*`, `accent-*`, `neutral-*`). Use the tokens,
  not raw hex. Merge classes with `cn()` from `src/lib/cn.ts`. Mobile-first; the site must work
  at 360 px and keep the fixed mobile CTA bar (`MobileCTABar`) unobstructed.
- **Icons:** `lucide-react`. **Images:** `next/image`, local assets under `public/images/`.
- **Accessibility:** one `h1` per page, labelled form fields, visible focus, `aria-*` on
  interactive widgets, alt text in Persian.
- **Code style:** match the file you touch (quote style, semicolons, comment banners in Persian
  or English as found). Comments explain *why*, not *what*.
- **Commits:** `type(scope): summary` — e.g. `fix(seo): correct hero canonical on /about`.
  Keep the branch you were given; push only to it.

---

## 5. Definition of done

```
[ ] npm run verify passes (typecheck, lint, unit tests, build)
[ ] npm run test:http passes against a running server, if routes/HTML were touched
[ ] UI checked at 360 px and 1280 px, RTL correct, no horizontal scroll
[ ] New/changed routes: metadata, canonical, sitemap, and internal links updated
[ ] No hardcoded business facts, no secrets, no new warnings in the build log
[ ] ROADMAP.md item marked done (and docs updated if behavior changed)
```

---

## 6. How to start a session (the 60-second version)

1. `git status` + `git log --oneline -5` — know where you are before changing anything.
2. Read `docs/PROJECT.md`; skim `docs/ROADMAP.md`.
3. `npm install` (if `node_modules` is missing), then `npm run verify` to confirm a green base.
4. Pick **one** unchecked roadmap item (or the user's task). Restate it in 2–3 bullets and say
   which files you expect to touch.
5. Implement, run `npm run verify`, then summarize *what changed*, *how it was verified*, and
   *what is still open* — in plain language, with file paths.

If the user's request contradicts a non-negotiable above, say so and propose the compliant
alternative instead of silently doing it.

---

## 7. Known gaps (do not "discover" these as new bugs)

- `public/images/` is empty, but `/images/hero.jpg`, `about-team.jpg` and four
  `blog-*.jpg` are referenced → hero/OG/blog covers currently 404. Tracked as **R1** in the
  roadmap; needs real brand photography, not placeholders.
- The HTTP test suite is skipped (reported as NOT TESTED) unless `BASE_URL` points at a
  running server.
- No migrations directory: schema is applied with `drizzle-kit push`, not generated SQL.
- `sitemap.ts` uses `new Date()` for `lastModified` on static/content routes (**R2**).
