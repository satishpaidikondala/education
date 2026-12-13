#!/usr/bin/env bash
set -euo pipefail

# Self-Hosted Judge0 CE Bootstrap Script (Ubuntu 22.04 / 24.04 Linux VPS)
# Run from the infra/ directory: bash setup-judge0-vps.sh

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "==> Checking Docker & Compose..."
if ! command -v docker >/dev/null 2>&1; then
  echo "Docker not found. Install Docker first: curl -fsSL https://get.docker.com | sh"
  exit 1
fi

if [ -f /sys/fs/cgroup/cgroup.controllers ] && ! grep -q "systemd.unified_cgroup_hierarchy=0" /proc/cmdline; then
  echo "WARNING: cgroups v2 detected without systemd.unified_cgroup_hierarchy=0."
  echo "Judge0 1.13.1 isolate requires cgroups v1 on Ubuntu 22.04/24.04:"
  echo "  sudo sed -i 's/GRUB_CMDLINE_LINUX=\"\\(.*\\)\"/GRUB_CMDLINE_LINUX=\"\\1 systemd.unified_cgroup_hierarchy=0\"/' /etc/default/grub"
  echo "  sudo update-grub && sudo reboot"
fi

if [ ! -f .env ]; then
  cp .env.example .env
fi

PG_PASS="$(openssl rand -hex 16)"
REDIS_PASS="$(openssl rand -hex 16)"
AUTH_TOKEN="$(openssl rand -hex 24)"

# Update infra/.env secrets idempotently
sed -i "s/^JUDGE0_POSTGRES_PASSWORD=.*/JUDGE0_POSTGRES_PASSWORD=${PG_PASS}/" .env
sed -i "s/^JUDGE0_REDIS_PASSWORD=.*/JUDGE0_REDIS_PASSWORD=${REDIS_PASS}/" .env
sed -i "s/^JUDGE0_AUTH_TOKEN=.*/JUDGE0_AUTH_TOKEN=${AUTH_TOKEN}/" .env

# Sync infra/judge0.conf
sed -i "s/^POSTGRES_PASSWORD=.*/POSTGRES_PASSWORD=${PG_PASS}/" judge0.conf
sed -i "s/^REDIS_PASSWORD=.*/REDIS_PASSWORD=${REDIS_PASS}/" judge0.conf
if grep -q "^# *AUTHN_HEADER=" judge0.conf; then
  sed -i "s/^# *AUTHN_HEADER=.*/AUTHN_HEADER=X-Auth-Token/" judge0.conf
fi
if grep -q "^# *AUTHN_TOKEN=" judge0.conf; then
  sed -i "s/^# *AUTHN_TOKEN=.*/AUTHN_TOKEN=${AUTH_TOKEN}/" judge0.conf
elif grep -q "^AUTHN_TOKEN=" judge0.conf; then
  sed -i "s/^AUTHN_TOKEN=.*/AUTHN_TOKEN=${AUTH_TOKEN}/" judge0.conf
else
  printf "\nAUTHN_HEADER=X-Auth-Token\nAUTHN_TOKEN=%s\n" "${AUTH_TOKEN}" >> judge0.conf
fi

echo "==> Starting Judge0 PostgreSQL & Redis..."
docker compose up -d judge0-db judge0-redis
sleep 10

echo "==> Starting Judge0 Server & Workers..."
docker compose up -d judge0-server judge0-workers
sleep 8

echo "==> Verifying Judge0 CE /about endpoint..."
curl -fsS -H "X-Auth-Token: ${AUTH_TOKEN}" http://127.0.0.1:2358/about | head -c 300
echo ""
echo ""
echo "==> Done! Add these to your Next.js .env.local:"
echo "JUDGE0_API_URL=http://<YOUR_VPS_PUBLIC_OR_HTTPS_HOST>:2358"
echo "JUDGE0_AUTH_TOKEN=${AUTH_TOKEN}"
