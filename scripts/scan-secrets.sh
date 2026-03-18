#!/usr/bin/env bash
set -euo pipefail

secret_regex="sk-or-|sk-[a-z0-9]{16,}|xox[baprs]-[a-z0-9-]{10,}|ghp_[a-z0-9]{20,}|api[_-]?key\s*[:=]\s*['\"]?[a-z0-9_-]{16,}|secret\s*[:=]\s*['\"]?[a-z0-9_-]{16,}|token\s*[:=]\s*['\"]?[a-z0-9_-]{16,}"

root_dir=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)

cd "$root_dir"

echo "🔍 Escaneando posibles secretos..."

matches=$(grep -R -n -E -i "$secret_regex" . \
  --exclude-dir node_modules \
  --exclude-dir dist \
  --exclude-dir .git \
  --exclude-dir .husky \
  --exclude "scan-secrets.sh" \
  --exclude "scripts/scan-secrets.sh" \
  --exclude ".env" \
  --exclude ".env.*" \
  --exclude "backend/.env" \
  --exclude "backend/.env.*" \
  --exclude "package-lock.json" \
  --exclude "backend/package-lock.json" \
  || true)

if [ -n "$matches" ]; then
  echo "❌ Se encontraron posibles secretos:"
  echo "$matches"
  exit 1
fi

echo "✅ No se detectaron secretos."
