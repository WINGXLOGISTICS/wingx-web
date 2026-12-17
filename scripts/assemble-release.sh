#!/usr/bin/env bash
# Gom web + Studio + .htaccess thành 1 thư mục để tải lên hosting.
# Dùng: scripts/assemble-release.sh staging|production  (sau npm run build)
set -euo pipefail
target="${1:?staging hoặc production}"
case "$target" in staging|production) ;; *) echo "Sai môi trường: $target" >&2; exit 1 ;; esac
if [ -n "${WINGX_FIXTURE:-}" ]; then
  echo "WINGX_FIXTURE đang bật: không đóng gói dữ liệu mẫu lên hosting." >&2
  exit 1
fi

out=release
rm -rf "$out"
mkdir -p "$out/studio"
cp -R web/out/. "$out/"
cp -R studio/dist/. "$out/studio/"
{
  cat "hosting/$target.htaccess"
  echo
  cat hosting/common.htaccess
} > "$out/.htaccess"
if [ "$target" = staging ]; then cp hosting/robots.staging.txt "$out/robots.txt"; fi
git rev-parse HEAD > "$out/version.txt" 2>/dev/null || echo unknown > "$out/version.txt"
echo "Đã gom $target vào $out/ ($(du -sh "$out" | cut -f1))"
