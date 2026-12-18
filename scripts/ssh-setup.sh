#!/usr/bin/env bash
# Dùng chung cho deploy.sh và server-setup.sh: ghi khóa deploy, known_hosts, tạo mảng ssh_cmd.
# Cần SSH_PORT, SSH_PRIVATE_KEY, SSH_KNOWN_HOSTS. Gọi bằng: source scripts/ssh-setup.sh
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
