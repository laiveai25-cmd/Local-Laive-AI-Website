#!/usr/bin/env bash
# Pixel-compare the site at a git commit/branch against the current working copy.
#   bash tests/visual/compare.sh [git-ref]      (default: origin/main-copy)
# Builds both, screenshots both with capture.py, and lists every screen that changed.
# Differences are highlighted in magenta under tests/visual/output/diff/.
set -euo pipefail
REF="${1:-origin/main-copy}"
ROOT="$(git rev-parse --show-toplevel)"
OUT="$ROOT/tests/visual/output"
TMP="$(mktemp -d)"
trap 'git -C "$ROOT" worktree remove --force "$TMP/ref" >/dev/null 2>&1 || true; rm -rf "$TMP"' EXIT

rm -rf "$OUT"; mkdir -p "$OUT"
echo "Building $REF …"
git -C "$ROOT" worktree add --detach "$TMP/ref" "$REF" >/dev/null
ln -s "$ROOT/node_modules" "$TMP/ref/node_modules"
(cd "$TMP/ref" && node build.mjs "$TMP/site-ref" >/dev/null)
echo "Building working copy …"
(cd "$ROOT" && node build.mjs "$TMP/site-now" >/dev/null)

echo "Smoke test of the working copy …"
python3 "$ROOT/tests/visual/smoke.py" "$TMP/site-now"
echo "Capturing (about 4 minutes per build) …"
python3 "$ROOT/tests/visual/capture.py" "$TMP/site-ref" "$OUT/before"
python3 "$ROOT/tests/visual/capture.py" "$TMP/site-now" "$OUT/after"
python3 "$ROOT/tests/visual/diff.py" "$OUT/before" "$OUT/after" "$OUT/diff"
