#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

echo "=== 1/4 Backend Unit, Integration & NFR Latency/Security Tests ==="
cd "$ROOT_DIR/backend"
chmod +x mvnw
./mvnw test

echo "=== 2/4 Frontend Unit Tests ==="
cd "$ROOT_DIR/frontend"
npm test

echo "=== 3/4 Frontend Production Build & Bundle/SEO/Header NFR Gate ==="
npm run build
npm run verify:nfr

echo "=== 4/4 Production Dependency Vulnerability Audit (High/Critical) ==="
npm audit --omit=dev --audit-level=high

echo "=== ALL NFR CHECKS PASSED ==="
