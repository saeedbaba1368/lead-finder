/**
 * Build a single self-contained context pack for Arena Compare mode.
 *
 *   npm run pack:compare -- src/app/api/inquiry/route.ts
 *   npm run pack:compare -- src/lib/format.ts src/db/schema.ts
 *
 * Compare mode cannot read the repository, so everything the models need must be
 * in one attached file: the rules (lifted from AGENTS.md), the stack versions,
 * the full source of the target file(s), and the prompt to paste on both sides.
 *
 * Output: compare-packs/<name>.md   (gitignored — regenerate any time)
 */
import fs from "node:fs";
import path from "node:path";

const MAX_BYTES = 60_000;
const root = process.cwd();
const outDir = path.join(root, "compare-packs");

function fail(message) {
  console.error(`✖ ${message}`);
  process.exit(1);
}

const targets = process.argv.slice(2).filter((a) => !a.startsWith("-"));
if (!targets.length) {
  fail("Usage: npm run pack:compare -- <file> [<file> …]");
}

/* ---------------------------- project metadata ---------------------------- */

const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const deps = { ...pkg.dependencies, ...pkg.devDependencies };
const stack = [
  `Next.js ${deps.next ?? "?"}`,
  `React ${deps.react ?? "?"}`,
  `TypeScript ${deps.typescript ?? "?"} (strict)`,
  `Tailwind CSS ${deps.tailwindcss ?? "?"} (v4 @theme tokens)`,
  `Drizzle ORM ${deps["drizzle-orm"] ?? "?"} + node-postgres`,
  "Persian (fa-IR), RTL, Vazirmatn font",
].join(" · ");

/** Pull the non-negotiables straight out of AGENTS.md so the pack never drifts. */
function rulesFromAgents() {
  const file = path.join(root, "AGENTS.md");
  if (!fs.existsSync(file)) return "_(AGENTS.md not found — read the target file carefully.)_";
  const text = fs.readFileSync(file, "utf8");
  const start = text.indexOf("## 2. Non-negotiables");
  const end = text.indexOf("## 3.", start);
  if (start === -1 || end === -1) return "_(section 2 of AGENTS.md not found)_";
  return text.slice(start, end).replace(/^## 2\. Non-negotiables\s*/, "").trim();
}

/* ------------------------------- file content ----------------------------- */

const langFor = (file) =>
  file.endsWith(".ts") || file.endsWith(".mts")
    ? "ts"
    : file.endsWith(".tsx")
      ? "tsx"
      : file.endsWith(".mjs")
        ? "js"
        : file.endsWith(".json")
          ? "json"
          : file.endsWith(".css")
            ? "css"
            : file.endsWith(".md")
              ? "md"
              : "";

const sections = [];
let totalBytes = 0;

for (const rel of targets) {
  const abs = path.resolve(root, rel);
  if (!abs.startsWith(root + path.sep)) fail(`Refusing to read outside the repo: ${rel}`);
  if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) fail(`File not found: ${rel}`);

  let body = fs.readFileSync(abs, "utf8");
  const bytes = Buffer.byteLength(body);
  if (bytes > MAX_BYTES) {
    body =
      body.slice(0, MAX_BYTES) +
      `\n\n/* … truncated at ${MAX_BYTES} characters — paste the rest yourself if it matters … */\n`;
  }
  totalBytes += bytes;
  sections.push(
    `### \`${rel}\` (${bytes.toLocaleString("en-US")} bytes)\n\n\`\`\`${langFor(rel)}\n${body.replace(/\n$/, "")}\n\`\`\``
  );
}

/* --------------------------------- output --------------------------------- */

const first = targets[0].replace(/^src\//, "").replace(/\.[^.]+$/, "");
const slug = first.replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "") || "pack";
const stamp = new Date().toISOString().slice(0, 10);

const prompt = `You are improving existing files in a Persian (fa-IR, RTL) Next.js 16 App Router project
(${stack}). The rules and the full source are in this document — follow the rules exactly,
add no dependencies, and do not invent files or APIs that are not shown.

Target: ${targets.join(", ")}
Goal: <write one sentence here, e.g. "make validation clearer and return better Persian errors">

Answer in this exact order, briefly:
1. Problems you see (file + approximate line), max 5, ordered by impact.
2. The patch as a COMPLETE replacement file (not fragments, no "..." placeholders).
3. What could break, and which existing behavior must not change.
4. How to verify (command or manual check).
5. One thing you deliberately did NOT change, and why.

Constraints: keep Persian UI copy and RTL, keep \`export const dynamic = "force-dynamic"\` and the
try/catch around database access, do not rename exports, do not reformat untouched lines.`;

const doc = `# Compare-mode context pack — ${targets.join(", ")}

Generated ${stamp} from \`saeedbaba1368/lead-finder\` by \`scripts/make-compare-pack.mjs\`.
Attach this one file to the Compare chat. Regenerate with:
\`npm run pack:compare -- ${targets.join(" ")}\`

**How to use:** paste section **D** as your message on both sides, unchanged. Compare the two
answers using: compiles as given → smallest diff → obeys section **B** → better Persian copy.
Then apply the winner (Agent Mode or by hand) and run \`npm run verify\`.

---

## A. What this project is

Sepanta Holding (گروه بازرگانی سپنتا) — Persian, RTL marketing and lead-generation site:
imports, exports, customs clearance (ترخیص کالا), currency-obligation settlement.
Stack: ${stack}. Validation gate: \`npm run verify\` = typecheck → lint → 60 unit tests → build.

## B. Rules (from AGENTS.md — non-negotiable)

${rulesFromAgents()}

## C. Source

${sections.join("\n\n")}

## D. Prompt — paste on both sides

\`\`\`text
${prompt}
\`\`\`

---

_Pack size: ${(totalBytes / 1024).toFixed(1)} KB of source, ${targets.length} file(s)._
`;

fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, `${slug}.pack.md`);
fs.writeFileSync(outFile, doc, "utf8");

console.log(`✔ ${path.relative(root, outFile)} (${(Buffer.byteLength(doc) / 1024).toFixed(1)} KB)`);
console.log("  Attach it to the Compare chat, then paste section D on both sides.");
