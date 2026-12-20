#!/usr/bin/env bash
# Tải thư mục release/ lên hosting rồi đổi symlink current. Chỉ chạy trong GitHub Actions.
# Cấu trúc trên server: ~/<tên miền>/releases/<thời điểm>-<commit>/ và ~/<tên miền>/current -> releases/...
set -euo pipefail
target="${1:?staging hoặc production}"
case "$target" in
  staging) domain=staging.wingx-logistics.vn ;;
  production) domain=wingx-logistics.vn ;;
  *) echo "Sai môi trường: $target" >&2; exit 1 ;;
esac
: "${SSH_HOST:?}" "${SSH_PORT:?}" "${SSH_USER:?}" "${SSH_PRIVATE_KEY:?}" "${SSH_KNOWN_HOSTS:?}"

keep=5
release="$(date -u +%Y%m%d-%H%M%S)-$(git rev-parse --short HEAD)"
base="/home/$SSH_USER/$domain"

# shellcheck source=scripts/ssh-setup.sh
source "$(dirname "$0")/ssh-setup.sh"

"${ssh_cmd[@]}" "$SSH_USER@$SSH_HOST" "mkdir -p '$base/releases'"
rsync -a --delete -e "${ssh_cmd[*]}" release/ "$SSH_USER@$SSH_HOST:$base/releases/$release/"

"${ssh_cmd[@]}" "$SSH_USER@$SSH_HOST" bash -s -- "$base" "$release" "$keep" <<'REMOTE'
set -euo pipefail
base="$1"; release="$2"; keep="$3"
cd "$base"
# Lần đầu: current là thư mục thật do cPanel tạo. Đổi tên để giữ lại, không xóa.
if [ -d current ] && [ ! -L current ]; then mv current "cpanel-original-$(date +%s)"; fi
# Thư mục CV ứng viên (R15): cạnh file cấu hình, ngoài public_html, chỉ chủ tài khoản đọc được.
mkdir -p "$base/cv" && chmod 700 "$base/cv"
# Cấu trúc MySQL: chạy migration mới trước khi đổi bản (chỉ khi đã có file cấu hình).
if [ -f "$base/wingx-config.php" ]; then
  WINGX_CONFIG="$base/wingx-config.php" php "releases/$release/api/migrate.php"
else
  echo "Chưa có $base/wingx-config.php: bỏ qua migration, form báo giá chưa chạy."
fi
ln -sfn "releases/$release" current.new && mv -Tf current.new current
# Xóa dữ liệu quá hạn mỗi ngày 03:00 (SPEC R8 Đợt 3, mục 3). Ghi lại dòng cron của môi trường này,
# không đụng dòng khác. Không có file cấu hình thì chưa có dữ liệu để xóa.
if [ -f "$base/wingx-config.php" ]; then
  tag="# wingx-purge $base"
  line="0 3 * * * WINGX_CONFIG=$base/wingx-config.php $(command -v php) $base/current/api/purge.php >> $base/purge.log 2>&1 $tag"
  if { crontab -l 2>/dev/null | grep -vF "$tag"; echo "$line"; } | crontab -; then
    echo "Cron xóa dữ liệu quá hạn: $(crontab -l | grep -cF "$tag") dòng"
    # Chạy 1 lần ngay để biết lệnh chạy được trên server (chỉ xóa thứ đã quá hạn).
    WINGX_CONFIG="$base/wingx-config.php" php "$base/current/api/purge.php" \
      || echo "::warning::purge.php lỗi, xem log trên"
  else
    echo "::warning::Không ghi được crontab: xóa dữ liệu quá hạn chưa chạy tự động"
  fi
fi
ls -1dt releases/*/ | tail -n +$((keep + 1)) | xargs -r rm -rf
echo "current -> $(readlink current)"
REMOTE
rm -f ~/.ssh/deploy_key ~/.ssh/deploy_key.pub
