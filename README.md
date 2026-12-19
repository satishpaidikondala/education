# CodeVerse — Placement-Ready Career Readiness Platform

Unified **Next.js 16 Modular Monolith** (`App Router + Turbopack`, `React 19`, `TypeScript`, `Tailwind CSS v4`, `Supabase PostgreSQL + Auth`) covering five self-paced career-readiness tracks, verified capstones, placement mocks, and an RBAC Admin Command Center:

- **Track 01 (`DSA`):** 12-week roadmap (`240` problems: `120` Core + `120` Stretch, `100` Top Revision), `Striver` / `NeetCode` / `RisingBrain` filters, Hybrid Studio (`Problem & Pattern` + live `CodeMirror` / Judge0 CE execution + LeetCode sync), and `3d -> 7d -> 21d` spaced repetition.
- **Track 02 (`Aptitude`):** 8-week speed bank (`120` questions), interview puzzles, 4-quadrant pace/accuracy classifier, and sectional-locked simulators (`TCS NQT`, `Infosys`, `Accenture`).
- **Track 03 (`English Comm`):** 6-week speaking labs, `A1–B2` grammar drills, Versant mocks, EF SET verification, and Cloudflare R2 / FastAPI AI worker integration.
- **Track 04 (`Core CS`):** 6 canonical pillars (`DBMS`, `CN`, `OS`, `Git`, `System Design`, `OOPs`), `60` problems, multi-dialect SQL Web Worker sandbox, Git DAG CLI, and Judge0 OOP execution.
- **Track 05 (`Role Labs + Applied AI`):** 5 specializations (`fullstack-ai`, `java-springboot`, `python-genai`, `cloud-devops`, `data-analytics`) across 40 milestones.
- **Capstones & Career (`/projects`, `/career`, `/admin/*`):** 5-check GitHub & live HTTP deployment auditor, ATS resume templates, STAR prep, locked placement mocks, 75%-gated job board (`180/240`), and Admin CMS with audit logging.

> **Instant Local Demo Mode (No API Keys Required):** Leaving `.env.local` unconfigured activates Demo Mode at `/login` (`Demo Student` and `Demo Admin`) using HTTP-only session cookies and atomic local JSON persistence under `data/`.

---

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.

3. **Initialize Supabase schema & seed catalogs:**
   - Execute [`supabase/setup_all_schemas.sql`](supabase/setup_all_schemas.sql) in the Supabase Dashboard **SQL Editor**.
   - Run the idempotent catalog seeder:
     ```bash
     npm run db:seed
     ```

4. **Start development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

---

## Verification Commands

- `npm run typecheck` — Typechecks Next.js App Router (`tsconfig.json`) and server modules (`tsconfig.server.json`)
- `npm test` — Runs the automated contract & engine test suite (`tests/*.test.mjs`)
- `npm run build` — Compiles server helpers and builds the production Turbopack bundle

---

## Documentation

- [SRS_v3_Architecture_Upgrade.md](docs/SRS_v3_Architecture_Upgrade.md) — Production platform & security requirements
- [ARCHITECTURE_UPGRADE_v4.md](docs/ARCHITECTURE_UPGRADE_v4.md) — Unified Studio shell, grouped navbar, and Cross-Track Command Center design
- [PROJECT_RESTRUCTURE_PM_PLAN.md](docs/PROJECT_RESTRUCTURE_PM_PLAN.md) — Repository layout governance and dead-code cleanup record
- [OPERATIONS_RUNBOOK.md](docs/OPERATIONS_RUNBOOK.md) — Supabase backup/restore, Judge0 CE VPS, Upstash Redis, R2, and AI worker deployment
