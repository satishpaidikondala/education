# Self-Hosted Judge0 CE (Docker Linux VPS) & Remaining Platform Setup

This guide covers deploying **Judge0 CE (`1.13.1`)** for isolated C++, Java, Python, and JavaScript execution, plus the remaining Supabase and optional worker setup steps.

---

## 1. Self-Hosted Judge0 CE on an Ubuntu Linux VPS

**Recommended VPS Specs:** Ubuntu 22.04/24.04 LTS, **2–4 vCPU, 4–8 GB RAM** (required for concurrent `g++`, `javac`/JVM, and Python `isolate` sandboxes).

### Step A — Enable cgroups v1 for Judge0 `isolate` (Ubuntu 22.04 / 24.04)
Judge0 `1.13.1`'s `isolate` sandbox relies on cgroups v1 memory/pids accounting. On Ubuntu 22.04+/24.04:

```bash
# 1. Add systemd.unified_cgroup_hierarchy=0 to GRUB_CMDLINE_LINUX in /etc/default/grub
sudo sed -i 's/GRUB_CMDLINE_LINUX="\(.*\)"/GRUB_CMDLINE_LINUX="\1 systemd.unified_cgroup_hierarchy=0"/' /etc/default/grub
sudo update-grub
sudo reboot
```

### Step B — Install Docker & Clone Repo `infra/`

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# Log out & back in, then navigate to infra/
cd infra
cp .env.example .env
```

Update **both** `infra/.env` and `infra/judge0.conf` with strong passwords and an auth token:
* In `infra/.env`: change `JUDGE0_POSTGRES_PASSWORD` and `JUDGE0_REDIS_PASSWORD`.
* In `infra/judge0.conf`: match `POSTGRES_PASSWORD` & `REDIS_PASSWORD`, then uncomment:
  ```ini
  AUTHN_HEADER=X-Auth-Token
  AUTHN_TOKEN=your-strong-random-judge0-secret
  ```

### Step C — Start Judge0 CE (DB + Redis first, then Server + 2 Workers)

```bash
docker compose up -d judge0-db judge0-redis
sleep 10
docker compose up -d judge0-server judge0-workers
docker compose ps
```

*(To also run the optional Track 03 Python AI worker on the same VPS: `docker compose --profile ai up -d`.)*

### Step D — Verify Judge0 CE Health & Test C++ Execution

```bash
curl -s -H "X-Auth-Token: your-strong-random-judge0-secret" http://127.0.0.1:2358/about
```

Recommended production hardening:
* Put Judge0 behind Nginx/Caddy TLS (`https://judge0.yourdomain.com`) or restrict port `2358` via `ufw` to your Next.js app server's IP.

### Step E — Connect Your Next.js App (`.env.local`)

Add these two lines to `.env.local` in your project root and restart `npm run dev` (or redeploy):

```env
JUDGE0_API_URL=https://judge0.yourdomain.com
JUDGE0_AUTH_TOKEN=your-strong-random-judge0-secret
```

Verify from your app:
* Open `/api/health` → `"execution_engine": "judge0-ce"`.
* Open any problem in `/tracks/dsa`, switch the language dropdown to **C++** or **Java**, and click **Run** / **Submit**.

---

## 2. Remaining Platform Setup Checklist

1. **Initialize Supabase Database Tables (Required for Live Persistence):**
   * Copy [setup_all_schemas.sql](../supabase/setup_all_schemas.sql) into **Supabase Dashboard → SQL Editor** and run it once (creates all tables, RLS policies, triggers, and backfills existing `auth.users`).
   * Seed all 5 tracks + Capstones + Jobs from your terminal:
     ```bash
     npm run db:seed
     ```
2. **Supabase Auth Redirect URLs (Required for Email Verification & Google OAuth):**
   * In **Supabase Dashboard → Authentication → URL Configuration**, set Site URL (`http://localhost:3000` locally or your production domain) and add `http://localhost:3000/auth/callback` (plus your production `/auth/callback` URL) to **Redirect URLs**.
3. **Optional External Integrations in `.env.local`:**
   * **Rate Limiting (Judge0 & GitHub Audits):** `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`
   * **Higher GitHub Audit Quota (Track 05 & Capstones):** `GITHUB_READ_TOKEN`
   * **Audio Uploads (Track 03):** `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`
