# sepantaholding.com — lead-finder

وب‌سایت گروه بازرگانی سپنتا — واردات، صادرات، ترخیص کالا و رفع تعهد ارزی.

Persian (fa-IR / RTL) marketing and lead-generation site for **Sepanta Holding**, built with
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Drizzle ORM and PostgreSQL.
It ships 25 SEO landing pages as plain HTML, a blog + FAQ backed by the database, an inquiry
(intake) API and a small password-protected admin inbox.

> **Starting a new chat / onboarding a developer or an AI agent?**
> Read [`AGENTS.md`](AGENTS.md) (rules + commands), then [`docs/PROJECT.md`](docs/PROJECT.md)
> (architecture), [`docs/ROADMAP.md`](docs/ROADMAP.md) (what to build next) and
> [`docs/KICKOFF.md`](docs/KICKOFF.md) (ready-to-paste prompts). That is the intended way to
> continue from this base code.

---

## Quickstart

Requires **Node.js ≥ 22.18** and a PostgreSQL database.

```bash
cp .env.example .env          # set DATABASE_URL (+ ADMIN_PASSWORD to use /admin)
npm install
npm run db:push               # create the tables
npm run db:seed               # optional: blog posts + FAQs
npm run dev                   # http://localhost:3000
```

Quality gate (works without a database — it injects a throwaway `DATABASE_URL`):

```bash
npm run verify                # typecheck → lint → 60 unit tests → production build
```

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm run start` | Production build / serve |
| `npm run verify` | Full gate — the definition of done |
| `npm run typecheck` · `npm run lint` | TypeScript / ESLint |
| `npm run test:unit` | Landing-page filesystem, sanitizer, config tests |
| `npm run test:http` | End-to-end checks against a running server (`BASE_URL=…`) |
| `npm run db:push` · `npm run db:seed` | Apply the Drizzle schema · seed blog + FAQs |
| `bash scripts/bootstrap-from-zip.sh <file.zip>` | Safely unpack an attached ZIP at the repo root (skips `node_modules/`, `.next/`, `.env`; never overwrites) |
| `npm run pack:compare -- <file>` | Build a one-file context pack (rules + source + prompt) to attach in Compare mode |

## Project layout

```
src/app/            routes: /, /tarkhis-kala, /[...slug], /services, /blog, /faq, /contact, /admin, /api
src/components/     site chrome, cards, forms, admin table
src/lib/            site.ts (brand + contact), services.ts, contentPages.ts, format.ts
src/db/             Drizzle client + schema (inquiries, posts, faqs)
content-pages/      25 HTML landing pages + pages.config.json (URL registry) + authoring guide
tests/              node:test suites (unit + HTTP)
docs/               PROJECT.md, ROADMAP.md, KICKOFF.md
```

Brand facts (name, phone, addresses, hours, stats, socials) live in `src/lib/site.ts`.
Landing-page URLs live only in `content-pages/pages.config.json` — add an HTML file plus one
entry to publish a page, no code change.

## Configuration

`DATABASE_URL` (required at runtime) · `ADMIN_PASSWORD` (enables `/admin`) ·
`NEXT_PUBLIC_SITE_URL` / `SITE_URL` (canonical origin, defaults to `https://sepantaholding.com`) ·
`CONTENT_PAGES_DIR` (absolute path when the content folder lives outside the app).
See [`.env.example`](.env.example) for details.

## Deploy

`npm ci && npm run build && npm run start` on any Node ≥ 22.18 host, behind a reverse proxy that
terminates TLS. The production host is Windows/IIS with NSSM; set `CONTENT_PAGES_DIR` to the
absolute content folder and restart the service after content changes. Details in
[`docs/PROJECT.md` §10](docs/PROJECT.md).

## Known gaps

Missing brand images (`public/images/` is empty), sitemap `lastModified` churn, no migration
history, no lead notifications. Each is tracked with acceptance criteria in
[`docs/ROADMAP.md`](docs/ROADMAP.md).
