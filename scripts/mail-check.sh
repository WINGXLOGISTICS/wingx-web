#!/usr/bin/env bash
# Kiểm tra gửi thư từ PHP trên hosting: in cấu hình mail của PHP và gửi 2 thư thử tới info@.
# Không in bí mật. Dùng: scripts/mail-check.sh staging|production (chạy trong workflow mail-check).
set -euo pipefail
target="${1:?staging hoặc production}"
case "$target" in
  staging) domain="staging.wingx-logistics.vn" ;;
  production) domain="wingx-logistics.vn" ;;
  *) echo "Sai môi trường: $target" >&2; exit 1 ;;
esac
# shellcheck source=scripts/ssh-setup.sh
source "$(dirname "$0")/ssh-setup.sh"
"${ssh_cmd[@]}" "$SSH_USER@$SSH_HOST" bash -s -- "$domain" <<'REMOTE'
set -u
domain="$1"
echo "== PHP CLI"
php -r 'foreach (["sendmail_path","disable_functions","mail.add_x_header","mail.log"] as $k) echo "$k = ", ini_get($k), "\n";'
echo "== sendmail"
ls -l /usr/sbin/sendmail 2>&1 || true
echo "== Gửi thư thử bằng PHP CLI mail()"
php -r '$ok = mail("info@wingx-logistics.vn", "[mail-check] PHP CLI ".date("H:i:s"), "Thu thu tu mail-check.", "From: info@wingx-logistics.vn", "-finfo@wingx-logistics.vn"); var_dump($ok);'
echo "== Gửi thư thử bằng sendmail trực tiếp"
printf 'From: info@wingx-logistics.vn\nTo: info@wingx-logistics.vn\nSubject: [mail-check] sendmail %s\n\nThu thu.\n' "$(date +%T)" \
  | /usr/sbin/sendmail -t -i -finfo@wingx-logistics.vn; echo "exit $?"
echo "== error_log gần nhất có chữ mail"
for f in "$HOME/$domain/current/api/error_log" "$HOME/$domain/current/error_log"; do
  [ -f "$f" ] && { echo "-- $f"; grep -i "mail\|send-quote" "$f" | tail -5; }
done
true
REMOTE
rm -f ~/.ssh/deploy_key ~/.ssh/deploy_key.pub
