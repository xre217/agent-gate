#!/usr/bin/env bash
# Fully automated free distribution helpers (no paid IH/Reddit/HN).
# Run: bash scripts/auto-dist.sh
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "== Agent Gate auto-dist =="
echo "Demo: https://agent-gate-alpha.vercel.app/dashboard"
echo "Partners: https://agent-gate-alpha.vercel.app/#partners"
echo "Repo: https://github.com/xre217/agent-gate"
echo ""

# 1) Ensure public GitHub assets
if command -v gh >/dev/null; then
  echo "-- GitHub release check --"
  gh release view v0.1.0-design-partners >/dev/null 2>&1 \
    && echo "release ok" \
    || echo "no release yet"
  echo "-- Discussion #1 --"
  echo "https://github.com/xre217/agent-gate/discussions/1"
fi

# 2) Health check production
echo "-- Prod health --"
code=$(curl -s -o /dev/null -w "%{http_code}" https://agent-gate-alpha.vercel.app/ || echo fail)
echo "home: $code"
waitlist=$(curl -s 'https://agent-gate-alpha.vercel.app/api/waitlist?count=1' || echo '{}')
echo "waitlist: $waitlist"
runtime=$(curl -s https://agent-gate-alpha.vercel.app/api/state | head -c 200 || true)
echo "state head: $runtime"

# 3) Write status stamp
mkdir -p data
date -u +"auto-dist ran %Y-%m-%dT%H:%M:%SZ" >> data/auto-dist.log
echo "logged to data/auto-dist.log"
echo "done"
