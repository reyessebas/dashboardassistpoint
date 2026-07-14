#!/usr/bin/env bash
set -euo pipefail

REPO_URL="https://github.com/reyessebas/dashboardassistpoint.git"

if ! command -v git >/dev/null 2>&1; then
  echo "Git is required." >&2
  exit 1
fi

if [ ! -d .git ]; then
  git init
fi

git add .
if ! git diff --cached --quiet; then
  git commit -m "Deploy Assist Point HD bilingual website"
fi

git branch -M main
if git remote get-url origin >/dev/null 2>&1; then
  git remote set-url origin "$REPO_URL"
else
  git remote add origin "$REPO_URL"
fi

git push -u origin main

echo "Published to $REPO_URL"
