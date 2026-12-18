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
# PHP nhận form: chỉ file cần chạy, kèm danh sách lựa chọn dùng chung và migration.
mkdir -p "$out/api/src" "$out/api/migrations"
cp api/lead.php api/send-quote.php api/migrate.php api/bootstrap.php api/.htaccess "$out/api/"
cp api/src/*.php "$out/api/src/"
cp packages/quote/options.json "$out/api/options.json"
cp db/migrations/*.sql "$out/api/migrations/"
if [ "$target" = staging ]; then cp hosting/robots.staging.txt "$out/robots.txt"; fi
git rev-parse HEAD > "$out/version.txt" 2>/dev/null || echo unknown > "$out/version.txt"
echo "Đã gom $target vào $out/ ($(du -sh "$out" | cut -f1))"
