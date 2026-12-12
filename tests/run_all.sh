#!/usr/bin/env bash
# One command for every check:  npm test   (or: bash tests/run_all.sh)
#   1. unit + build checks (Node)          — always
#   2. visual comparison vs main-copy      — only with VISUAL=1, needs Python Playwright + Chrome
set -uo pipefail
cd "$(dirname "$0")/.."
fail=0

echo "▶ Unit and build checks"
if [ ! -d node_modules ]; then echo "  run 'npm install' first"; exit 1; fi
node --test tests/unit/*.test.mjs || fail=1

if [ "${VISUAL:-0}" = "1" ]; then
  echo "▶ Visual comparison against ${VISUAL_REF:-origin/main-copy}"
  if python3 -c "import playwright" 2>/dev/null; then
    bash tests/visual/compare.sh "${VISUAL_REF:-origin/main-copy}" || fail=1
  else
    echo "  skipped: Python Playwright is not installed (pip install playwright)"
  fi
else
  echo "▶ Visual comparison skipped (run with VISUAL=1 to include it)"
fi

[ $fail -eq 0 ] && echo "✔ All checks passed" || echo "✘ Some checks failed"
exit $fail
