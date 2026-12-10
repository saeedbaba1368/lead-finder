# KICKOFF.md — how to open a new chat on this base code

The repo **is** the starting point. A new chat should never begin from an empty page or a pasted
file dump: it begins from `saeedbaba1368/lead-finder`, reads `AGENTS.md`, and continues the
roadmap. This file gives you the exact steps and the prompts to paste.

> **Only have a ZIP?** Attach it **once** to create the project, then work from the repository
> from then on. Use **Prompt F** at the bottom and the ZIP checklist that follows it. Here the
> code is already in the repo, so attaching the ZIP again only creates a second, disposable copy.
>
> **Want two models to review the code instead (Compare mode)?** See
> [`COMPARE-MODE.md`](COMPARE-MODE.md) and build the attachable file with
> `npm run pack:compare -- <file>`.

---

## The 4 steps (every time)

1. **New chat → Agent Mode (coding).**
2. **Point it at the repo and the branch** you want to continue (`main`, or the branch of the
   current work). Say the repo name explicitly so nothing is guessed.
3. **Paste one prompt** from below. All of them start with "read `AGENTS.md`", which is what makes
   the agent inherit the stack, the rules and the quality gate instead of re-deriving them.
4. **Let it verify.** Every prompt ends with `npm run verify`. If a chat ever answers without
   running it, reply: *"run `npm run verify` and paste the summary"*.

> Never paste `.env`, `DATABASE_URL`, `ADMIN_PASSWORD`, customer leads or screenshots of the admin
> panel into a chat. The agent can work from `.env.example`.

---

## Prompt A — "continue improving" (default, paste this)

```text
Repo: saeedbaba1368/lead-finder — Persian RTL site for Sepanta Holding (Next.js 16 + Drizzle).

Read AGENTS.md first, then docs/PROJECT.md and docs/ROADMAP.md.

Then:
1. Run git status, git log --oneline -5, npm install (if needed) and npm run verify to confirm a green base.
2. Pick the highest-priority unchecked item in docs/ROADMAP.md that is safe to do without new assets or credentials.
3. Reply with: the item ID, a 3-bullet plan, the files you expect to touch, and how you will verify. Wait for my go-ahead if the change is larger than S.
4. Implement it on the current branch only. Keep Persian copy, RTL, SEO metadata and the content-pages rules intact.
5. Finish with npm run verify, then summarize: what changed, how it was verified, what is still open. Mark the roadmap item done.
```

Short version if you are in a hurry:

```text
saeedbaba1368/lead-finder — read AGENTS.md + docs/ROADMAP.md, run npm run verify, then take the top safe item and implement it. Persian/RTL stays. Tell me what you changed and what you verified.
```

## Prompt B — a specific task

```text
Repo: saeedbaba1368/lead-finder. Read AGENTS.md and docs/PROJECT.md first.

Task: <one sentence, e.g. "make /blog cards show the post's reading time and category badge">
Where I noticed it: <route / file / screenshot description>
Done means: <observable outcome, e.g. "cards render at 360px with no overflow, typecheck+lint+build pass">

Work only on this task. Show me the diff summary and npm run verify output when done.
If the request conflicts with a rule in AGENTS.md, stop and tell me before coding.
```

## Prompt C — a bug

```text
Repo: saeedbaba1368/lead-finder. Read AGENTS.md first.

Bug: <what I did> → <what happened> → <what I expected>
Affected: <route, e.g. /tarkhis-kala/gomrok-chabahar/> · <browser/device>
Console/response: <paste the error text, no secrets>

Find the root cause first and explain it in 2–3 lines. Then fix it with the smallest change, add a regression test if the bug is testable, and run npm run verify. Do not refactor unrelated code.
```

## Prompt D — new SEO landing page or content

```text
Repo: saeedbaba1368/lead-finder. Read AGENTS.md, docs/PROJECT.md §5 and content-pages/README.md.

Add a landing page for: <topic> at URL /tarkhis-kala/<slug>/
Search intent: <the Persian query a customer would type>
Facts I can confirm: <services, ports, documents, timelines — anything unverified must stay generic>

Rules: HTML file in content-pages/tarkhis-kala/, h2/h3 only (no h1, no scripts), one entry in pages.config.json with unique title+description, internal links to /tarkhis-kala/ and sibling pages, UTF-8 Persian. Then check it renders, appears in sitemap.xml, and run npm run verify.
```

## Prompt E — review only (no code)

```text
Repo: saeedbaba1368/lead-finder. Read AGENTS.md and docs/PROJECT.md.

Review-only task: audit <area, e.g. "the lead flow from ContactForm to /admin"> against AGENTS.md.
Do not modify files. Report: what is correct, what is risky (file:line), and the 3 highest-value fixes with effort estimates. Add them to docs/ROADMAP.md only if I say yes.
```

## Prompt F — the chat only has an attached ZIP (no repo)

A ZIP is a snapshot: no history, no branches, no pull requests, and every new chat starts from
zero again. Use it only to **create** the project once; after that, work from the repository.
This repo already contains the code, so here the answer is simply: don't attach the ZIP again.
For a project that exists only as a ZIP, attach it and paste:

```text
Attached: <name>.zip — the full source of the Sepanta Holding site
(Next.js 16 App Router, Persian/RTL, Tailwind v4, Drizzle + PostgreSQL).
This chat has no repository yet.

1. Unpack it at the REPO ROOT, not in a nested folder. Prefer:
     bash scripts/bootstrap-from-zip.sh "<name>.zip"
   (if scripts/ is not in the archive: unzip -q "<name>.zip" -d . and remove
   node_modules/, .next/, .env and any nested .git before continuing)
2. Confirm the shape: package.json at the root, src/app/, content-pages/pages.config.json
   with 25 entries, tests/, public/. Tell me what is missing.
3. npm install && npm run verify   (injects a dummy DATABASE_URL — no database needed)
4. Read AGENTS.md; if it is absent, write AGENTS.md and docs/PROJECT.md from the code
   you just read, and a docs/ROADMAP.md with the 5 highest-value gaps.
5. Commit the extracted base on this branch before any feature work.
6. Report: verify summary, routes found, and the 3 next improvements. Wait for my go-ahead.
```

### ZIP checklist (before you attach)

- [ ] `package.json` is at the **top level** of the archive, not inside a wrapper folder
      (the script handles one wrapper, but flat is cleaner).
- [ ] No `node_modules/`, `.next/`, `dist/`, `out/`, `.turbo/`, `*.tsbuildinfo` —
      they bloat the file and are rebuildable. `public/images/` **should** be included.
- [ ] No real `.env` with `DATABASE_URL` or `ADMIN_PASSWORD`. `.env.example` only.
      Anything you attach can be read by the agent — treat it as public.
- [ ] Under ~20 MB. Big binaries/photos belong in external storage, not in git.
- [ ] You know which is newest: an archive from last month will silently roll the project back.
      After extracting, the first commit shows the diff — read it.

---

## Session card (fill once, reuse)

```text
Repo:      saeedbaba1368/lead-finder
Branch:    <current branch>
Goal:      <one sentence>
Item:      <roadmap ID or "new">
Not now:   <things the agent must not touch this session>
```

## Why this works

- `AGENTS.md` carries the stack, the non-negotiables, the definition of done and the known gaps,
  so a new chat starts at the level an experienced maintainer would.
- `docs/PROJECT.md` is the map, so the agent spends its effort on the task instead of exploring.
- `docs/ROADMAP.md` turns "improve it" into a ranked queue with acceptance criteria.
- `npm run verify` is the objective finish line — typecheck, lint, 60 unit tests, production build —
  and it works without a database.
- The prompts explicitly forbid scope creep and secret sharing, which is what usually breaks a
  long-running project across many chats.

## Keeping a chat productive

- Ask for a plan before a large change; ask for the diff summary after.
- One item per chat/PR. If the chat drifts, start a new one with Prompt A and the new state.
- When a chat discovers something durable (a new rule, a gotcha, a real gap), have it update
  `AGENTS.md` or `docs/ROADMAP.md` — that is how the base code gets better for the next chat.
