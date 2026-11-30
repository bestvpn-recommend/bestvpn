#!/bin/zsh

set -euo pipefail

repo_dir="$(cd "$(dirname "$0")/.." && pwd)"
readme_path="$repo_dir/README.md"
timestamp="$(TZ=Asia/Shanghai date '+%Y-%m-%d %H:%M Asia/Shanghai')"

if ! command -v git >/dev/null 2>&1; then
  echo "git is required"
  exit 1
fi

if [[ ! -f "$readme_path" ]]; then
  echo "README.md not found: $readme_path"
  exit 1
fi

if [[ "${1:-}" == "--dry-run" ]]; then
  echo "Would update README timestamp to: $timestamp"
  exit 0
fi

cd "$repo_dir"

git pull --ff-only origin main

perl -0pi -e 's/<!-- auto-activity:start -->\n.*?\n<!-- auto-activity:end -->/"<!-- auto-activity:start -->\n自动更新时间：'"$timestamp"'\n<!-- auto-activity:end -->"/se' "$readme_path"

git add README.md

if git diff --cached --quiet; then
  echo "No changes to commit"
  exit 0
fi

git commit -m "$(cat <<'EOF'
chore: refresh repository activity timestamp
EOF
)"

git push origin HEAD
