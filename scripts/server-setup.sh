#!/usr/bin/env bash
# Tạo database MySQL, user và file wingx-config.php trên hosting cho 1 môi trường, rồi chạy migration.
# Chỉ chạy trong GitHub Actions (workflow server-setup). Mật khẩu và mã bí mật sinh ngay trên server,
# ghi thẳng vào file cấu hình (quyền 600), không in ra log. Đã có file cấu hình thì không tạo lại.
# Tham số 2 (không bắt buộc): địa chỉ web app Apps Script, ghi vào apps_script_url của file cấu hình.
set -euo pipefail
target="${1:?staging hoặc production}"
apps_url="${2:-}"
if [ -n "$apps_url" ] && ! [[ "$apps_url" =~ ^https://script\.google\.com/macros/s/[A-Za-z0-9_-]+/exec$ ]]; then
  echo "Địa chỉ Apps Script phải có dạng https://script.google.com/macros/s/<id>/exec" >&2
  exit 1
fi
case "$target" in
  staging) domain=staging.wingx-logistics.vn; suffix=wxstg ;;
  production) domain=wingx-logistics.vn; suffix=wxprod ;;
  *) echo "Sai môi trường: $target" >&2; exit 1 ;;
esac
: "${SSH_HOST:?}" "${SSH_USER:?}"
# shellcheck source=scripts/ssh-setup.sh
source "$(dirname "$0")/ssh-setup.sh"

"${ssh_cmd[@]}" "$SSH_USER@$SSH_HOST" bash -s -- "$SSH_USER" "$domain" "$target" "$suffix" "$apps_url" <<'REMOTE'
set -euo pipefail
user="$1"; domain="$2"; env="$3"; db="${1}_$4"; apps_url="${5:-}" # ssh bỏ mất tham số rỗng
base="/home/$user/$domain"
cfg="$base/wingx-config.php"
if [ -f "$cfg" ]; then
  if [ -n "$apps_url" ]; then
    # Chỉ thay dòng apps_script_url, giữ nguyên mọi giá trị khác (không in ra).
    if [ "$(grep -c "^ *'apps_script_url' => '[^']*',\$" "$cfg")" != 1 ]; then
      echo "Không tìm thấy đúng 1 dòng apps_script_url trong $cfg" >&2
      exit 1
    fi
    sed -i "s|^\( *'apps_script_url' => \)'[^']*',\$|\1'$apps_url',|" "$cfg"
    php -l "$cfg" >/dev/null
    echo "Đã ghi apps_script_url vào $cfg"
  fi
  # R5b: ô mật khẩu SMTP của info@ (để trống, Nhi tự dán bằng cPanel File Manager).
  if ! grep -q "^ *'smtp_pass' =>" "$cfg"; then
    if [ "$(grep -c '^];$' "$cfg")" != 1 ]; then
      echo "Không tìm thấy dòng kết thúc ]; trong $cfg" >&2
      exit 1
    fi
    sed -i "s|^];\$|    'smtp_pass' => '', // mật khẩu hộp thư info@, Nhi tự dán\n];|" "$cfg"
    php -l "$cfg" >/dev/null
    echo "Đã thêm ô smtp_pass (trống) vào $cfg"
  fi
  echo "Đã có $cfg: xong."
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
    'apps_script_url' => '$apps_url',
    'apps_script_secret' => '$secret',
    'smtp_pass' => '', // mật khẩu hộp thư info@, Nhi tự dán
    'turnstile_secret' => '', // khóa bí mật Cloudflare Turnstile, Nhi tự dán (RUNBOOK, mục Turnstile)
];
PHP
chmod 600 "$cfg"
echo "Đã ghi $cfg (quyền 600)"

WINGX_CONFIG="$cfg" php "$base/current/api/migrate.php"
REMOTE
rm -f ~/.ssh/deploy_key ~/.ssh/deploy_key.pub
