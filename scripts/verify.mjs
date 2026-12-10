/**
 * One-command quality gate for this repo.
 *
 *   npm run verify
 *
 * Runs (in order): typecheck → lint → unit tests → production build.
 * A throwaway DATABASE_URL is injected when none is configured, so a fresh
 * clone / new chat can verify the codebase without a live PostgreSQL.
 * The build never opens a database connection; every page that touches the
 * DB is `force-dynamic` and wraps its queries in try/catch.
 */
import { spawnSync } from "node:child_process";

const env = {
  ...process.env,
  DATABASE_URL:
    process.env.DATABASE_URL ?? "postgresql://verify:verify@127.0.0.1:5432/verify",
  NEXT_TELEMETRY_DISABLED: "1",
};

const steps = [
  ["typecheck", ["npm", "run", "typecheck"]],
  ["lint", ["npm", "run", "lint"]],
  ["unit tests", ["npm", "run", "test:unit"]],
  ["build", ["npm", "run", "build"]],
];

const started = Date.now();
const results = [];

for (const [label, [cmd, ...args]] of steps) {
  process.stdout.write(`\n\u001b[1m▶ ${label}\u001b[0m\n`);
  const t0 = Date.now();
  const { status } = spawnSync(cmd, args, { stdio: "inherit", env, shell: false });
  const ok = status === 0;
  results.push({ label, ok, ms: Date.now() - t0 });
  if (!ok) {
    process.stdout.write(`\n\u001b[31m✖ ${label} failed — stopping.\u001b[0m\n`);
    break;
  }
  process.stdout.write(`\u001b[32m✔ ${label} passed\u001b[0m\n`);
}

const failed = results.filter((r) => !r.ok);
process.stdout.write("\n──────── verify summary ────────\n");
for (const r of results) {
  const mark = r.ok ? "\u001b[32m✔\u001b[0m" : "\u001b[31m✖\u001b[0m";
  process.stdout.write(`${mark} ${r.label.padEnd(12)} ${(r.ms / 1000).toFixed(1)}s\n`);
}
process.stdout.write(`total ${((Date.now() - started) / 1000).toFixed(1)}s\n`);

if (failed.length) {
  process.stdout.write(`\u001b[31m${failed.length} step(s) failed\u001b[0m\n`);
  process.exit(1);
}
process.stdout.write("\u001b[32mAll checks passed.\u001b[0m\n");
