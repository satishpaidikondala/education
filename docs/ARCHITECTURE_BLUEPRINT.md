# 4-Tier Hybrid Modular Monolith — Architecture & Migration Blueprint

**Repository:** `https://github.com/satishpaidikondala/education`  
**Target Platform:** 6-Module Career-Readiness Platform (Starting with Track 01: DSA)  
**Architecture Pattern:** Hybrid Modular Monolith + Client-Side WASM Sandboxes + Isolated Compute/AI Workers

---

## 1. Monorepo Folder Structure

```text
education/
├── apps/
│   └── web/                              # Tier 1 + Tier 2: Next.js 16 (App Router, React 19, TS)
│       ├── src/
│       │   ├── app/
│       │   │   ├── (studio)/             # Shared 5-Tab Studio shell across Tracks 01–05
│       │   │   ├── (dashboard)/          # Roadmap, Pattern Mastery, Spaced Rep, Mentor Queue
│       │   │   └── api/                  # Next.js Route Handlers (Modular Monolith API)
│       │   │       ├── onboarding/       # Module 1 routes
│       │   │       ├── curriculum/       # Module 2 routes (problems, progress, execute)
│       │       │       ├── mentorship/       # Module 3 routes (doubts, upvotes, sessions)
│       │              ├── capstones/        # Module 4 routes (GitHub repo/live URL checks)
│       │              ├── career/           # Module 5 routes (ATS resume, Cal.com mocks)
│       │              └── billing/          # Module 6 routes (Razorpay webhooks, nudges)
│       │   ├── modules/                  # Strict domain boundaries (Modular Monolith)
│       │   │   ├── onboarding/
│       │   │   ├── curriculum/           # DSA, Aptitude, English, SQL/Git, Role Tracks
│       │   │   ├── mentorship/
│       │   │   ├── capstones/
│       │   │   ├── career/
│       │   │   └── billing/
│       │   ├── sandboxes/                # Client-side WASM & state engines
│       │   │   ├── sql/                  # sql.js + PGlite Web Worker (Track 04)
│       │   │   ├── git-dag/              # Client Git DAG state machine (Track 04)
│       │   │   ├── aptitude/             # XState/reducer timer + rough pad (Track 02)
│       │   │   └── visualizers/          # SVG / Framer Motion algorithm players (Track 01)
│       │   └── stores/                   # Zustand studio stores + TanStack Query hooks
├── db/
│   ├── schema.ts                         # Drizzle ORM PostgreSQL 16 schema (Modules 1–6)
│   └── migrations/
│       └── 0001_initial_core.sql         # Initial SQL migration + Supabase RLS policies
├── workers/
│   └── ai-worker/                        # Tier 4B: Python 3.12 + FastAPI + Pydantic worker
│       ├── Dockerfile
│       ├── requirements.txt
│       └── app/
│           ├── main.py                   # /health, /v1/speech/evaluate, /v1/mentor/socratic-hint
│           └── schemas.py
├── infra/
│   ├── docker-compose.yml                # Node 3 VPS: Judge0 CE + Redis + DB + FastAPI Worker
│   ├── judge0.conf                       # Judge0 CE cgroup & limits config
│   └── .env.example                      # Environment contract across Vercel / Supabase / VPS
├── shared/                               # Shared TypeScript contracts (ProblemRecord, etc.)
└── docs/
    ├── ARCHITECTURE_BLUEPRINT.md         # This blueprint
    └── PROJECT_AUDIT_AND_UPGRADE_ROADMAP.md
```

---

## 2. How the Current Track 01 MVP Maps to the Target 4-Tier Stack

| Tier | Current Prototype (Local MVP) | Target Production Stack | Migration Path |
| --- | --- | --- | --- |
| **Tier 1 (Client)** | Vite + React 19 + CodeMirror + `StateVisualizer` | Next.js 16 (App Router) + React 19 + **shadcn/ui** + **Zustand** + **TanStack Query** + **Monaco Editor** (`@monaco-editor/react`) + **Framer Motion** + WASM (`sql.js`, `PGlite`) | Port components from `src/components/` into `apps/web/src/modules/curriculum/`; swap `CodeMirror` for lazy-loaded Monaco; wrap studio state in Zustand + TanStack Query. |
| **Tier 2 (Core API)** | Express (`server/app.ts`) | Next.js Route Handlers organized by 6 domain modules (`onboarding`, `curriculum`, `mentorship`, `capstones`, `career`, `billing`) | Move `/api/curriculum`, `/api/problems`, `/api/progress`, `/api/execute`, `/api/mentor/*` handlers into `apps/web/src/app/api/` backed by Drizzle ORM. |
| **Tier 3 (Data & Realtime)** | Local `server/data/db.json` | **PostgreSQL 16 (Supabase)** + **Drizzle ORM** + **Supabase Auth/Realtime** + **Redis (Upstash)** + **Cloudflare R2** | Apply `db/migrations/0001_initial_core.sql`, seed 180 problems into `problems` table, replace `server/store.ts` with Drizzle queries + Supabase Realtime subscriptions. |
| **Tier 4A (Code Sandbox)** | Local Node/Python child processes + Judge0 stub | Dockerized **Judge0 CE** on Linux VPS (`infra/docker-compose.yml`) | Point `JUDGE0_API_URL` to Node 3 VPS (`http://<vps-ip>:2358`), add C++/Java `main()` driver wrappers + `/submissions/batch`. |
| **Tier 4B (AI Worker)** | Not yet running | **Python 3.12 + FastAPI** (`workers/ai-worker`) | Deploy alongside Judge0 in `infra/docker-compose.yml`; wire Upstash Redis job queue for Track 03 audio & Track 01 Socratic hints. |

---

## 3. Core Runtime Data Flows

1. **Track 01 & 04 Code Execution (Tier 1 → Tier 2 → Tier 4A):**
   - Student submits code in Monaco Editor → Next.js Route Handler checks Upstash Redis rate limit → submits batch to Judge0 CE (`infra/docker-compose.yml`) → Judge0 runs isolated cgroup containers → Next.js updates `user_problem_progress` in Supabase PostgreSQL (3/7/21-day spaced repetition if `hints_used >= 2`) and records `submission_attempts`.
2. **Track 04 In-Browser SQL & Git (Tier 1 WASM Only):**
   - Student runs SQL against `sql.js` / `PGlite` Web Worker or Git commands against client DAG state machine → browser checks result rows/DAG commit graph → only completion telemetry (`status`, `time_taken_sec`, `next_revision_due`) is persisted to PostgreSQL.
3. **Track 03 Spoken-English Async Evaluation (Tier 1 → Tier 3 → Tier 4B):**
   - Browser records Opus audio → uploads directly to Cloudflare R2 via pre-signed URL → Next.js pushes job to Upstash Redis → FastAPI worker runs Deepgram Nova-3 + Azure Speech + LLM Grammar Diff → saves 4-pillar scorecard (`JSONB`) to PostgreSQL and notifies client via Supabase Realtime.
4. **Module 3 Weekend Mentor Doubt Queue (Tier 1 ↔ Tier 2 ↔ Tier 3):**
   - One-click **Flag for Weekend Class** saves `JSONB` context snapshot (code, failing test, SQL table, or audio clip URL) into `mentor_doubts` → Supabase Realtime broadcasts live queue updates & student upvotes to the Mentor Dashboard.
