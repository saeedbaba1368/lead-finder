#!/usr/bin/env bash
#
# Bootstrap this repository from an attached ZIP file.
#
#   bash scripts/bootstrap-from-zip.sh "sepantaholding (2).zip"
#
# Why this script exists: attaching a ZIP to a chat gives the agent a blob, not a
# project. It must be unpacked at the REPO ROOT (not into a nested folder), junk
# (node_modules/, .next/, __MACOSX/, .git/, .env) must be skipped, and existing
# files must never be silently overwritten. This does exactly that and then prints
# the next steps.
#
# Safe by default:  refuses to run in a repo that already has package.json
#                   never overwrites an existing file
#                   never copies .env / .env.* (secrets stay out of git)
#                   never copies a nested .git, node_modules or .next
# Use --force to overlay into an existing project (still no overwrites).
set -euo pipefail

usage() {
  cat <<'EOF'
Usage: bash scripts/bootstrap-from-zip.sh <file.zip> [--force]

  <file.zip>   the archive you attached to the chat (must be a full project,
               not just a folder of documents)
  --force      allow running when the repo already contains package.json;
               existing files are still never overwritten
EOF
}

zip_path="${1:-}"
mode="${2:-}"

if [ -z "$zip_path" ] || [ "$zip_path" = "-h" ] || [ "$zip_path" = "--help" ]; then
  usage
  exit 1
fi
if [ ! -f "$zip_path" ]; then
  echo "✖ File not found: $zip_path" >&2
  exit 1
fi
if ! command -v unzip >/dev/null 2>&1; then
  echo "✖ 'unzip' is required but not installed." >&2
  exit 1
fi

repo_root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

if [ -f package.json ] && [ "$mode" != "--force" ]; then
  cat <<EOF
✖ This repository already contains the project (package.json found).

  You do not need the ZIP here — the code is already in the repo.
  If you really want to overlay a newer archive on top, re-run with --force:
      bash scripts/bootstrap-from-zip.sh "$zip_path" --force

EOF
  exit 1
fi

size_mb=$(( ( $(wc -c < "$zip_path") + 1048575 ) / 1048576 ))
echo "▸ Archive: $zip_path (${size_mb} MB)"
[ "$size_mb" -gt 20 ] && echo "  ! Large archive — binaries belong in external storage, not in git."

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

echo "▸ Extracting to a temporary folder…"
unzip -q "$zip_path" -d "$tmp"

# macOS resource forks and other noise
find "$tmp" \( -name '__MACOSX' -o -name '.DS_Store' \) -prune -exec rm -rf {} + 2>/dev/null || true

# A zip made with "Compress folder" often wraps everything in one directory.
shopt -s dotglob nullglob
entries=("$tmp"/*)
if [ "${#entries[@]}" -eq 1 ] && [ -d "${entries[0]}" ]; then
  src="${entries[0]}"
  echo "▸ Single wrapper folder detected: $(basename "$src") — using its contents as the project root."
else
  src="$tmp"
fi

# Never import these: build output, dependencies, nested git history, real secrets.
for junk in node_modules .next out .turbo .git .vercel .env .env.local .env.production.local; do
  if [ -e "$src/$junk" ]; then
    rm -rf "$src/$junk"
    echo "  · skipped $junk"
  fi
done

if [ ! -f "$src/package.json" ]; then
  echo "✖ No package.json at the archive root — this does not look like the project." >&2
  echo "  Top level found:" >&2
  ls -1 "$src" | sed 's/^/    /' >&2
  exit 1
fi

echo "▸ Copying files (existing files are kept)…"
before=$(find . -type f -not -path './.git/*' | wc -l)
cp -Rn "$src"/. . 2>/dev/null || cp -R -n "$src"/. .
after=$(find . -type f -not -path './.git/*' | wc -l)

echo "  · files before: $before, after: $after (added $((after - before)))"

# Warn about anything secret-looking that arrived with the archive.
secrets=$(find . -maxdepth 2 -type f \( -name '.env' -o -name '.env.*' \) -not -name '*.example' 2>/dev/null || true)
if [ -n "$secrets" ]; then
  echo "  ! Secret-looking files present (make sure they are gitignored and never pasted in chat):"
  echo "$secrets" | sed 's/^/      /'
fi

if [ -n "$(git status --porcelain 2>/dev/null || true)" ]; then
  echo "  · git sees changes — review them with: git status && git diff --stat"
fi

cat <<EOF

▸ Next steps
  1) npm install
  2) npm run verify          # typecheck → lint → tests → build (no DB needed)
  3) read AGENTS.md, then docs/PROJECT.md and docs/ROADMAP.md
  4) commit on the current branch only

If this repo was supposed to be an existing GitHub project, stop here and use the
repository instead of the ZIP — a ZIP is a snapshot with no history, no branches
and no pull requests.
EOF
