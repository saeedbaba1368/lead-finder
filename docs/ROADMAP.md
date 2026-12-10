# ROADMAP.md — improvement backlog

The queue agents pick from. One item per pull request. Move an item to **Done** (with the PR
number) when it ships; add new items at the bottom of the relevant section with the same shape.

Severity: **P0** broken/user-visible · **P1** conversion or SEO · **P2** quality/scalability.
Size: **S** ≤ half a day · **M** 1–2 days · **L** 3+ days.

---

## P0 — fix first

### R1 · Restore the missing brand images (M)
**Problem** `public/images/` is empty, but the layout and pages reference `/images/hero.jpg`
(homepage LCP + Open Graph), `/images/about-team.jpg`, and `blog-customs.jpg`, `blog-import.jpg`,
`blog-hscode.jpg`, `blog-currency.jpg`. Every one of them 404s.
**Do** Add real photography (aerial container port, customs hall, team, cargo documents) under
`public/images/`, export as AVIF/WebP + JPEG fallback at 2× the largest rendered size, keep the
existing filenames so no code changes are needed, and add a 1200×630 OG image. If photography is
not available yet, ship an on-brand gradient SVG placeholder **and** flag it in the PR so it is
replaced before launch — do not leave broken `<img>`s.
**Accept** No 404s in the network panel on `/`, `/about`, `/blog`; `next/image` renders with
width/height and Persian `alt`; OG preview resolves on `https://sepantaholding.com/`.
**Touches** `public/images/*`, possibly `src/app/layout.tsx` (OG dimensions).

### R2 · Stop sitemap `lastModified` churn (S)
**Problem** `src/app/sitemap.ts` stamps `new Date()` on static and content-page routes, so every
request claims the whole site changed today.
**Do** Use the HTML file's `mtime` for `content-pages` entries (`fs.statSync`), the newest post
date for `/blog`, and a fixed build/commit date for static routes.
**Accept** Two consecutive requests return identical `lastModified` values; unit test covers the
content-page date; `npm run verify` green.

---

## P1 — conversion & SEO

### S1 · Notify on every new lead (M)
**Problem** Leads land silently in `/admin`; nobody is alerted, so response time (a stated
2-hour promise) depends on someone opening the panel.
**Do** After a successful insert in `POST /api/inquiry`, fire an env-gated notification — a
Telegram bot message or a Google Sheets webhook (`LEAD_WEBHOOK_URL`). Notification failure must
**never** fail the request: log it and return success (the row is already stored).
**Accept** With the env var unset, behavior is unchanged; with it set, a test lead arrives and
the API still returns `201` when the webhook is down; no secrets in logs.

### Q1 · Abuse protection on the public write endpoints (M)
**Problem** `/api/inquiry` and `/api/admin/login` are open; the honeypot is the only defense and
the admin password is a single shared secret.
**Do** Add a small in-process sliding-window limiter (per IP, e.g. 5 inquiries/hour, 10 login
attempts/15 min) plus a minimum form-fill time check. Keep it dependency-free and documented as
single-instance (note the Redis follow-up for multi-instance hosting).
**Accept** Burst > limit returns `429` with a Persian message; normal use is unaffected; limiter
is unit-tested.

### A1 · Make the admin inbox usable at 300+ leads (M)
**Problem** `/admin` loads the latest 300 rows with no search, filter or pagination, and status
updates refetch the whole table.
**Do** Add server-side filtering by status/kind/service and a date range, Persian search over
name/mobile/tracking code, pagination (25/page), and an "export CSV" of the filtered result.
**Accept** Scales to 10k rows without loading them all; filters survive reload (URL params);
CSV opens correctly in Excel (UTF-8 BOM).

### R3 · Extend structured data (S)
Add `BreadcrumbList` JSON-LD to `[...slug]` pages and `Service` JSON-LD to `/services/[slug]`,
mirroring the visible breadcrumbs. **Accept** Rich Results test passes; no duplicate `@type`s
already emitted elsewhere.

### R4 · Per-page Open Graph images (M)
Generate 1200×630 OG cards per landing page/blog post with `next/og` (title + brand mark).
**Accept** Each configured content URL and post returns a distinct image; cached; no layout shift.

---

## P2 — quality & scale

### T1 · Widen the test net (M)
`src/lib/format.ts` (mobile normalization, tracking codes, digit conversion) and
`/api/inquiry` validation have no tests; HTTP tests are manual. Add unit tests for the formatters
and a route-level test for inquiry validation with a mocked DB, then wire `npm run test:http` into
CI against a Postgres service container.
**Accept** `npm run verify` covers formatters + inquiry validation; CI runs the HTTP suite against
a seeded service database.

### D1 · Introduce real migrations (M)
`drizzle-kit push` only; there is no migration history. Generate a baseline migration matching the
current schema, commit it under `drizzle/`, and document `db:generate` / `db:migrate` (keep `push`
for local experiments). **Accept** A fresh database reaches the same schema via `db:migrate`.

### P2 · Performance pass on the flagship pages (M)
`/tarkhis-kala` is a ~39 KB component and `/` renders a lot of client components. Measure with
Lighthouse (mobile, throttled), then cut client JS (move accordions/TOC to the smallest possible
islands), preload the hero, and confirm the font only loads the used axes/subsets.
**Accept** Mobile Lighthouse performance ≥ 90 with no regressions in CLS; report before/after
numbers in the PR.

### M1 · Uptime + error visibility (S)
`/api/health` exists but nothing watches it, and server errors are only in stdout. Add a
documented external uptime probe (5 min) and structured error logging (route, digest, duration)
for the dynamic routes. **Accept** A forced DB outage appears in logs without leaking secrets or
submissions.

---

## Done

- **D0 · Repo operating system** — extracted and verified the base code; added `AGENTS.md`,
  `docs/PROJECT.md`, `docs/ROADMAP.md`, `docs/KICKOFF.md`, root `README.md`, `.gitignore`,
  `npm run verify` (`scripts/verify.mjs`), test/db npm scripts, GitHub Actions CI, and Persian
  `error.tsx` / `global-error.tsx` boundaries.
  Base state at the time: `typecheck`, `lint`, `build` and 59/60 unit tests green (1 skipped).

---

## Adding an item

Copy this shape, append to the right section, keep IDs sequential:

```md
### <ID> · <Imperative title> (<S|M|L>)
**Problem** what is wrong today, with file paths.
**Do** the smallest change that fixes it, and the constraint that must not break.
**Accept** observable, checkable outcomes (tests, screenshots, measurements).
**Touches** files/dirs you expect to edit.
```
