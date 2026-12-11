# Career Readiness & DSA Study Platform

Unified **Next.js 16 Modular Monolith** covering **Modules A through F**:
- **Module A:** Supabase Auth, 2-Role RBAC (`proxy.ts`) & 3-Step Onboarding Diagnostic
- **Module B:** Student Home Dashboard, 12-Week IST Heatmap & Profile Preferences
- **Module C:** Track 01 (12-Week DSA Curriculum, 4-Tab Problem Studio & Judge0 CE)
- **Module D:** Role-Aligned Capstones & 5-Check GitHub/Live-URL Automated Auditor
- **Module E:** ATS Resume Kit, 75-Min Locked Placement Mocks, HR STAR Prep & Gated Job Board
- **Module F:** Admin Command Center (`/admin/*`), Telemetry, Curriculum CMS & Audit Logs

> **Instant Local Testing (No Keys Required):** Leaving `.env.local` unconfigured enables **Demo Mode** at `/login` (`Demo Student`, `Test Onboarding`, and `Demo Admin`) using HTTP-only demo session cookies and local `data/` JSON persistence.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your Supabase project credentials:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-side admin client)

3. **Run database migrations & catalog seed in Supabase SQL Editor:**
   Run in exact order:
   - `supabase/migrations/001_core_platform_schema.sql`
   - `supabase/migrations/002_track01_mentor_and_sync.sql`
   - `supabase/migrations/003_seed_catalog.sql` (seeds 180 DSA problems, 6 capstones, and 5 job listings; regenerate with `npm run db:seed-sql`)
   - `supabase/migrations/004_module_b_dashboard.sql`
   - `supabase/migrations/005_module_c_track01_dsa.sql`
   - `supabase/migrations/006_module_d_capstones.sql`
   - `supabase/migrations/007_module_e_career.sql`
   - `supabase/migrations/008_module_f_admin.sql`

4. **Start development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Verification Commands

- `npm run typecheck` — Typecheck Next.js App Router, shared types, and backend modules
- `npm run build` — Compile server modules and build production Next.js bundle
- `npm test` — Run route-guard unit tests and Track 01 curriculum/API integration tests

## Optional Code Sandbox (Judge0 CE)

Without `JUDGE0_API_URL`, Python and JavaScript solutions execute via the local sandbox (`local-sandbox`). To enable isolated C++, Java, Python, and JavaScript container execution:

```bash
docker compose -f infra/docker-compose.yml up -d
```

Then set `JUDGE0_API_URL=http://localhost:2358` in `.env.local`.
