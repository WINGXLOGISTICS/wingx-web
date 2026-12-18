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

mkdir -p ~/.ssh && chmod 700 ~/.ssh
# Bỏ ký tự \r (khi dán trên Windows) và dòng trống thừa, rồi kiểm tra khóa đọc được.
printf '%s\n' "$SSH_PRIVATE_KEY" | tr -d '\r' | sed '/^[[:space:]]*$/d' > ~/.ssh/deploy_key
chmod 600 ~/.ssh/deploy_key
if ! ssh-keygen -y -f ~/.ssh/deploy_key > ~/.ssh/deploy_key.pub 2>/dev/null; then
  echo "SSH_PRIVATE_KEY không đọc được: $(wc -l < ~/.ssh/deploy_key) dòng," \
    "dòng đầu '$(head -1 ~/.ssh/deploy_key | cut -c1-35)'. Dán lại cả file khóa." >&2
  exit 1
fi
echo "Khóa deploy: $(ssh-keygen -lf ~/.ssh/deploy_key.pub)"
printf '%s\n' "$SSH_KNOWN_HOSTS" > ~/.ssh/known_hosts
ssh_cmd=(ssh -p "$SSH_PORT" -i ~/.ssh/deploy_key -o IdentitiesOnly=yes -o StrictHostKeyChecking=yes)

"${ssh_cmd[@]}" "$SSH_USER@$SSH_HOST" "mkdir -p '$base/releases'"
rsync -a --delete -e "${ssh_cmd[*]}" release/ "$SSH_USER@$SSH_HOST:$base/releases/$release/"

"${ssh_cmd[@]}" "$SSH_USER@$SSH_HOST" bash -s -- "$base" "$release" "$keep" <<'REMOTE'
set -euo pipefail
base="$1"; release="$2"; keep="$3"
cd "$base"
# Lần đầu: current là thư mục thật do cPanel tạo. Đổi tên để giữ lại, không xóa.
if [ -d current ] && [ ! -L current ]; then mv current "cpanel-original-$(date +%s)"; fi
# Cấu trúc MySQL: chạy migration mới trước khi đổi bản (chỉ khi đã có file cấu hình).
if [ -f "$base/wingx-config.php" ]; then
  WINGX_CONFIG="$base/wingx-config.php" php "releases/$release/api/migrate.php"
else
  echo "Chưa có $base/wingx-config.php: bỏ qua migration, form báo giá chưa chạy."
fi
ln -sfn "releases/$release" current.new && mv -Tf current.new current
ls -1dt releases/*/ | tail -n +$((keep + 1)) | xargs -r rm -rf
echo "current -> $(readlink current)"
REMOTE
rm -f ~/.ssh/deploy_key ~/.ssh/deploy_key.pub
