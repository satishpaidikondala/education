# CodeVerse Operations, Security & Deployment Runbook

This runbook documents the production activation, backup/restore, secrets isolation, worker provisioning, and zero-PII logging practices required by [SRS_v3_Architecture_Upgrade.md](./SRS_v3_Architecture_Upgrade.md) (`WP-01`, `WP-04`, `WP-07`, `DATA-01`, `DATA-03`).

---

## 1. Database Activation, Seed & Backups (`WP-01`, `DATA-01`, `DATA-03`)

### 1.1 Initial Schema & Seed Execution
1. Open the target Supabase project (`NEXT_PUBLIC_SUPABASE_URL`) → **SQL Editor**.
2. Paste and execute [`supabase/setup_all_schemas.sql`](../supabase/setup_all_schemas.sql) (includes `001`–`014` schema definitions, RLS policies, `admin_audit_logs`, `dsa_problems` `013` sheet/comparator metadata, `core_cs_problems` `014` six-pillar fields, and `auth.users` backfill).
3. Run the idempotent catalog seeder from your trusted workstation with `.env.local` configured:
   ```bash
   npm run db:seed
   ```
   To validate catalog totals locally without mutating Supabase, unset `SUPABASE_SERVICE_ROLE_KEY` and run `npm run db:seed` for a dry-run check.

### 1.2 Backup & Restore Procedures
* **Automated Daily Snapshots:** Enable Supabase Point-in-Time Recovery (PITR) or scheduled daily backups on the production PostgreSQL project before launch.
* **Manual Logical Backup (`pg_dump`):**
  ```bash
  pg_dump "$DATABASE_URL" --schema=public --no-owner --no-privileges -f "backup_public_$(date +%Y%m%d).sql"
  ```
* **Restore Verification:** Test schema + data restores against a separate staging Supabase project prior to promoting migrations:
  ```bash
  psql "$STAGING_DATABASE_URL" -f backup_public_YYYYMMDD.sql
  npm run db:seed
  ```

---

## 2. Secrets, `.gitignore` & Local State Hygiene (`SEC-05`, `DATA-03`)

* **Excluded Runtime & Secret Files:** [`.gitignore`](../.gitignore) blocks `.env`, `.env.local`, `infra/.env`, `*.tmp`, and local Demo Mode JSON stores (`data/db.json`, `data/capstones.json`, `data/career.json`, `data/aptitude.json`, `data/comm.json`, `data/core-cs.json`, `data/role-tracks.json`).
* **Server-Only Secrets Policy:** Never assign `NEXT_PUBLIC_` prefixes to `SUPABASE_SERVICE_ROLE_KEY`, `JUDGE0_AUTH_TOKEN`, `JUDGE0_API_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `R2_SECRET_ACCESS_KEY`, `AI_WORKER_SHARED_SECRET`, `GITHUB_READ_TOKEN`, or `LLM_API_KEY`.
* **Atomic Local Writes:** All Demo Mode JSON stores write through [`writeJsonAtomicSync()`](../src/lib/fs/atomic-json.ts) using PID/nonce-scoped `.tmp` files and Windows `EPERM` fallback handling.

---

## 3. Code Execution Sandbox (`WP-04`, `SEC-02`, `NFR-04`)

1. Provision a dedicated Linux VPS using [`infra/setup-judge0-vps.sh`](../infra/setup-judge0-vps.sh) and [`infra/JUDGE0_VPS_SETUP.md`](../infra/JUDGE0_VPS_SETUP.md) (`systemd.unified_cgroup_hierarchy=0` enabled for `isolate`).
2. Configure environment variables on the Next.js host:
   * `JUDGE0_API_URL` (HTTPS endpoint to the Judge0 CE proxy)
   * `JUDGE0_AUTH_TOKEN` (sent as `X-Auth-Token`) or `JUDGE0_API_KEY` (RapidAPI)
3. Verify connectivity from the deployed app:
   ```bash
   curl "https://<your-domain>/api/health?check=judge0"
   ```
   Confirm `"judge0_reachable": true` and `"execution_engine": "judge0-ce"`.
4. **Production Host Guard:** When `NODE_ENV=production` and `JUDGE0_API_URL` is unset, `executeProblemCode()` and `/api/v1/core-cs/oops/submit` intentionally disable host-level Python/JS execution (`503` / blocked compilation message).

---

## 4. Rate Limiting, R2 Storage & AI Worker (`WP-06`, `WP-07`, `SEC-04`, `SEC-06`)

* **Upstash Redis Rate Limits:** Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in production so `/api/dsa/execute`, `/api/dsa/submit`, `/api/v1/core-cs/oops/submit`, `/api/career/mocks/[mockId]/submit`, `/api/projects/verify`, and `/api/v1/role-tracks/capstone/verify` enforce distributed limits across serverless/container instances.
* **Cloudflare R2 Private Bucket:** Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET_NAME`. Keep public read ACLs disabled and restrict bucket CORS to authenticated `PUT` requests from the app origin for `audio/webm` and `audio/mp4` uploads under `comm-student-recordings/{userId}/{attemptId}.{ext}`.
* **FastAPI Speech & Hint Worker:** Deploy [`workers/ai-worker/`](../workers/ai-worker/Dockerfile) with `AI_WORKER_URL`, `AI_WORKER_SHARED_SECRET` (`X-Worker-Secret`), `DEEPGRAM_API_KEY`, `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION`, and `LLM_API_KEY`.
* **GitHub Capstone Auditor:** Set `GITHUB_READ_TOKEN` to raise GitHub REST API rate limits from `60/hr` to `5000/hr` for `/api/projects/verify` and `/api/v1/role-tracks/capstone/verify`.

---

## 5. Zero-PII Telemetry & Log Hygiene (`SEO-03`, `ANA-01`, `DATA-03`)

* All structured product telemetry must pass through [`sanitizeAnalyticsPayload()`](../src/lib/analytics/events.ts) so raw emails, full names, source code, SQL queries, GitHub repo URLs, HR STAR drafts, and audio transcripts are stripped.
* Never log JWTs, Supabase service-role headers, `X-Auth-Token`, or student submission payloads in server route handlers.
