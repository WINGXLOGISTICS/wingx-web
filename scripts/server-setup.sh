#!/usr/bin/env bash
# Tạo database MySQL, user và file wingx-config.php trên hosting cho 1 môi trường, rồi chạy migration.
# Chỉ chạy trong GitHub Actions (workflow server-setup). Mật khẩu và mã bí mật sinh ngay trên server,
# ghi thẳng vào file cấu hình (quyền 600), không in ra log. Đã có file cấu hình thì không làm gì.
set -euo pipefail
target="${1:?staging hoặc production}"
case "$target" in
  staging) domain=staging.wingx-logistics.vn; suffix=wxstg ;;
  production) domain=wingx-logistics.vn; suffix=wxprod ;;
  *) echo "Sai môi trường: $target" >&2; exit 1 ;;
esac
: "${SSH_HOST:?}" "${SSH_USER:?}"
# shellcheck source=scripts/ssh-setup.sh
source "$(dirname "$0")/ssh-setup.sh"

"${ssh_cmd[@]}" "$SSH_USER@$SSH_HOST" bash -s -- "$SSH_USER" "$domain" "$target" "$suffix" <<'REMOTE'
set -euo pipefail
user="$1"; domain="$2"; env="$3"; db="${1}_$4"
base="/home/$user/$domain"
cfg="$base/wingx-config.php"
if [ -f "$cfg" ]; then
  echo "Đã có $cfg: không đổi gì."
  exit 0
fi
command -v uapi >/dev/null || { echo "Hosting không có lệnh uapi." >&2; exit 1; }

# Gọi uapi, chỉ in lỗi (không bao giờ in tham số).
call() {
  local out
  out=$(uapi --output=json "$@")
  if ! printf '%s' "$out" | php -r '$r = json_decode(stream_get_contents(STDIN), true); $s = $r["result"] ?? []; if (empty($s["status"])) { fwrite(STDERR, "uapi lỗi: " . implode("; ", (array) ($s["errors"] ?? ["không rõ"])) . "\n"); exit(1); }'; then
    return 1
  fi
}

pass=$(openssl rand -hex 24)
salt=$(openssl rand -hex 32)
secret=$(openssl rand -hex 32)

call Mysql create_database name="$db"
echo "Đã tạo database $db"
call Mysql create_user name="$db" password="$pass"
echo "Đã tạo user $db"
call Mysql set_privileges_on_database user="$db" database="$db" privileges=ALL
echo "Đã cấp quyền"

umask 077
cat > "$cfg" <<PHP
<?php
// Sinh tự động bởi workflow server-setup. Mẫu: api/config.example.php.
// apps_script_url: Nhi dán địa chỉ web app Apps Script sau (xem RUNBOOK "Apps Script").
return [
    'env' => '$env',
    'origin' => 'https://$domain',
    'db_dsn' => 'mysql:host=localhost;dbname=$db;charset=utf8mb4',
    'db_user' => '$db',
    'db_pass' => '$pass',
    'ip_salt' => '$salt',
    'apps_script_url' => '',
    'apps_script_secret' => '$secret',
];
PHP
chmod 600 "$cfg"
echo "Đã ghi $cfg (quyền 600)"

WINGX_CONFIG="$cfg" php "$base/current/api/migrate.php"
REMOTE
rm -f ~/.ssh/deploy_key ~/.ssh/deploy_key.pub
