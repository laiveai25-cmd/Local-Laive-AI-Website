#!/usr/bin/env bash
# One command for every check:  npm test   (or: bash tests/run_all.sh)
#   1. unit + build checks (Node)                               always
#   2. in a real browser: behaviour, loading speed, and a       only with VISUAL=1; needs Python
#      pixel comparison against main-copy (or VISUAL_REF)       Playwright + Chrome (about 25 minutes)
set -uo pipefail
cd "$(dirname "$0")/.."
fail=0

echo "▶ Unit and build checks"
if [ ! -d node_modules ]; then echo "  run 'npm install' first"; exit 1; fi
node --test tests/unit/*.test.mjs || fail=1

if [ "${VISUAL:-0}" = "1" ]; then
  if python3 -c "import playwright" 2>/dev/null; then
    site="$(mktemp -d)"; trap 'rm -rf "$site"' EXIT
    node build.mjs "$site" >/dev/null || exit 1
    echo "▶ Behaviour"; python3 tests/visual/smoke.py "$site" || fail=1
    echo "▶ Touch and wheel"; python3 tests/visual/touch.py "$site" || fail=1
    echo "▶ Speed";     python3 tests/visual/speed.py "$site" || fail=1
    echo "▶ Pixel comparison against ${VISUAL_REF:-origin/main-copy}"
    bash tests/visual/compare.sh "${VISUAL_REF:-origin/main-copy}" || fail=1
  else
    echo "▶ Browser checks skipped: Python Playwright is not installed (pip install playwright)"
  fi
else
  echo "▶ Browser checks skipped (run with VISUAL=1 to include them)"
fi

[ $fail -eq 0 ] && echo "✔ All checks passed" || echo "✘ Some checks failed"
exit $fail
