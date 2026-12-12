#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

if [ ! -f "dist_ui/index.html" ]; then
  if [ ! -d "node_modules" ]; then
    npm ci
  fi
  npm run build
fi

exec .venv-linux/bin/python lifeos_linux_desktop.py
