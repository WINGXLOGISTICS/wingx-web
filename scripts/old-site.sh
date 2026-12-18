#!/usr/bin/env bash
# Gỡ web cũ wing-xpress.vn (chuyển 301 về wingx-logistics.vn) hoặc trả lại như cũ. Không xóa file nào.
# Dùng: scripts/old-site.sh off|restore (chạy trong workflow old-site).
set -euo pipefail
mode="${1:?off hoặc restore}"
case "$mode" in off|restore) ;; *) echo "Sai chế độ: $mode" >&2; exit 1 ;; esac
: "${SSH_HOST:?}" "${SSH_USER:?}"
# shellcheck source=scripts/ssh-setup.sh
source "$(dirname "$0")/ssh-setup.sh"

"${ssh_cmd[@]}" "$SSH_USER@$SSH_HOST" bash -s -- "$mode" < <(
  printf 'NEW_HTACCESS=%q\n' "$(cat "$(dirname "$0")/../hosting/wing-xpress.htaccess")"
  cat <<'REMOTE'
set -euo pipefail
mode="$1"
# Thư mục web của wing-xpress.vn lấy từ cPanel, không đoán.
root=$(uapi --output=json DomainInfo single_domain_data domain=wing-xpress.vn \
  | php -r '$r=json_decode(stream_get_contents(STDIN),true); echo $r["result"]["data"]["documentroot"] ?? "";')
[ -n "$root" ] && [ -d "$root" ] || { echo "Không tìm thấy thư mục web của wing-xpress.vn" >&2; exit 1; }
echo "Thư mục web wing-xpress.vn: $root"
# Tên miền phụ/addon có thư mục web nằm trong thư mục này thì dừng (file .htaccess sẽ ảnh hưởng tới nó).
# Tên miền alias (parked) của wing-xpress.vn dùng chung thư mục nên cũng chuyển hướng theo.
others=$(uapi --output=json DomainInfo domains_data \
  | php -r '$r=json_decode(stream_get_contents(STDIN),true)["result"]["data"]; $all=array_merge($r["addon_domains"]??[],$r["sub_domains"]??[]); foreach($all as $d){ if(is_array($d)) echo $d["domain"]," ",$d["documentroot"],"\n"; }' \
  | awk -v r="$root/" 'index($2"/", r)==1 {print $1}')
if [ -n "$others" ]; then echo "Có tên miền khác dùng thư mục con của $root: $others" >&2; exit 1; fi

ht="$root/.htaccess"; keep="$root/.htaccess.before-off"
if [ "$mode" = off ]; then
  if [ -f "$ht" ] && grep -q "Web cũ wing-xpress.vn đã gỡ" "$ht"; then echo "Đã gỡ từ trước."; exit 0; fi
  if [ -f "$ht" ]; then cp -p "$ht" "$keep"; else : > "$keep"; fi
  printf '%s\n' "$NEW_HTACCESS" > "$ht"
  echo "Đã đặt .htaccess chuyển hướng (bản cũ: $keep)"
else
  [ -f "$keep" ] || { echo "Không có $keep, không có gì để trả lại." >&2; exit 1; }
  if [ -s "$keep" ]; then cp -p "$keep" "$ht"; else rm -f "$ht"; fi
  echo "Đã trả lại .htaccess cũ."
fi
REMOTE
)
rm -f ~/.ssh/deploy_key ~/.ssh/deploy_key.pub

# Kiểm tra từ bên ngoài.
check() { curl -s -o /dev/null -w '%{http_code} %{redirect_url}' "$1"; }
fail=0
if [ "$mode" = off ]; then
  for p in / /kho /bao-gia?warehouse=x /tin-tuc/abc; do
    got=$(check "https://wing-xpress.vn$p"); echo "$p -> $got"
    [ "$got" = "301 https://wingx-logistics.vn/" ] || fail=1
  done
  got=$(check "https://wingx-logistics.vn/"); echo "wingx-logistics.vn -> $got"; [ "${got%% *}" = 200 ] || fail=1
  if [ "$fail" = 1 ]; then echo "Kiểm tra sai: trả lại web cũ." >&2; "$0" restore; exit 1; fi
else
  got=$(check "https://wing-xpress.vn/"); echo "/ -> $got"
fi
