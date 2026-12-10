# COMPARE-MODE.md — improving this code with two models side by side

**What Compare mode can do:** two models answer the same prompt; you pick the better answer.
**What it cannot do:** read the repository, run commands, edit files, or run `npm run verify`.
It only sees what you attach and paste.

So the loop is: **you attach one context file → both models propose a patch → you apply the
winner → `npm run verify`**.

> Only you can attach a file. An agent (this chat, or any coding agent) cannot add files to
> another chat's context — it can only produce the file you attach. Everything below exists
> because of that limit.

---

## 1. Build the context pack (once per task)

```bash
npm run pack:compare -- src/app/api/inquiry/route.ts
npm run pack:compare -- src/lib/contentPages.ts tests/contentPages.unit.test.mts
```

It writes `compare-packs/<name>.pack.md` (~5–20 KB) containing:

- **A** what the project is + exact stack versions,
- **B** the non-negotiables, copied live from `AGENTS.md` (never drifts),
- **C** the full source of the file(s) you listed,
- **D** the prompt to paste on both sides.

Packs are generated files (`compare-packs/` is gitignored) — delete them any time.

## 2. Open Compare mode

New chat → **Compare** → pick two *different* models (one stronger at reasoning, one faster).
Attach the `.pack.md`. Do **not** attach `.env`, `ADMIN_PASSWORD`, leads, or the whole ZIP —
models can't unzip, and a 1 MB dump wastes the context window.

## 3. Paste section D — identical on both sides

Edit only the `Goal:` line. Keep the answer format (problems → complete file → risks → verify →
what was not changed) so the two answers are comparable line by line.

## 4. Pick the winner

In this order: **does it compile as given** → **smallest diff** → **obeys section B** →
**better Persian copy**. It is normal to take the diagnosis from one and the patch from the other.

## 5. Apply it and verify

- **Agent Mode** (recommended, it can run the checks):
  *“Replace `<path>` with the file below, keep everything else, then run `npm run verify`.”*
- **By hand:** replace the file, then `npm run verify` → typecheck, lint, 60 unit tests, build.

If it fails, paste the error into the same Compare chat: *“this failed, fix only that.”*

---

## When to skip Compare mode

Use Agent Mode directly when the change touches several files, needs new routes or DB work, or
needs iteration against the test suite. Compare mode is for one file, one decision: *"is this the
best version of this function, and why?"*

## Good targets in this repo

| File | Why it's a good compare target |
| --- | --- |
| `src/app/api/inquiry/route.ts` | Validation + error copy; behavior must not change |
| `src/lib/format.ts` | Pure functions, easy to judge and test |
| `src/lib/contentPages.ts` | Security-sensitive path/sanitizer rules |
| `src/app/sitemap.ts` | SEO correctness, small surface |
| `src/components/forms/ContactForm.tsx` | UX, Persian copy, accessibility |

Poor targets: `src/app/tarkhis-kala/page.tsx` (39 KB, mostly content) and anything that needs the
database to judge.
