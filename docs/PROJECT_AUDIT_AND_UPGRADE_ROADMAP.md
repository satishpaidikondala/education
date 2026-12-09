# Track 01: DSA Curriculum & Study Planner — Project Audit & Upgrade Documentation

**Audit Date:** 2026-12-09  
**Scope:** Full codebase audit across `shared/`, `server/`, `src/`, `tests/`, and build configuration against the locked Module 2 specification and the target **4-Tier Hybrid Modular Monolith** architecture ([ARCHITECTURE_BLUEPRINT.md](file:///c:/Users/satis/Documents/GPP_Projects/education/docs/ARCHITECTURE_BLUEPRINT.md)).

---

## 1. Executive Summary & Current Baseline

The MVP delivers a working end-to-end 12-week DSA study workspace with 180 structured problems (120 Must-Do Core + 60 Stretch, exact 100 `Last Minute 100` tags), 3 downloadable revision cheat sheets, a 5-tab Problem Studio with CodeMirror, interactive visualizers, a 3/7/21-day spaced repetition queue, a mentor doubt queue, and a Python/JavaScript local execution runner.

However, a deep audit reveals **6 critical/high-priority production gaps**, **multiple UX/data completeness gaps**, and the **6 queued Phase 2 (V2) enhancements**.

### Measured Codebase Audit Snapshot

| Metric | Current Value | Target State | Source |
| --- | --- | --- | --- |
| Total Problems | 180 (15/week: 10 Core, 5 Stretch) | 180 | [server/data/problems.ts](file:///c:/Users/satis/Documents/GPP_Projects/education/server/data/problems.ts) |
| Last Minute 100 Tags | 100 | 100 | [tests/dsa-planner.test.mjs](file:///c:/Users/satis/Documents/GPP_Projects/education/tests/dsa-planner.test.mjs) |
| Problems with `< 2` Test Cases | **100 / 180** | 0 / 180 (min 3–5 tests/problem) | `problems_w*.ts` |
| Problems Missing Hidden Edge Cases | **102 / 180** | 0 / 180 (min 2 hidden tests/problem) | `problems_w*.ts` |
| Stubbed Optimal C++ Editorials | **174 / 180** | 0 / 180 | [server/data/problemBuilder.ts](file:///c:/Users/satis/Documents/GPP_Projects/education/server/data/problemBuilder.ts) |
| Stubbed Optimal Python Editorials | **146 / 180** | 0 / 180 | [server/data/problemBuilder.ts](file:///c:/Users/satis/Documents/GPP_Projects/education/server/data/problemBuilder.ts) |
| Frontend JS Bundle Size | **1,022.51 kB** (337.96 kB gzip) | `< 300 kB` initial chunk | `vite build` output |
| Automated UI / E2E Tests | **0** (4 backend/data tests only) | Unit + Integration + E2E | [tests/dsa-planner.test.mjs](file:///c:/Users/satis/Documents/GPP_Projects/education/tests/dsa-planner.test.mjs) |

---

## 2. Detailed Gap Analysis (P0 → P2)

### P0 — Critical Functional, Security & Correctness Gaps

#### 2.1 Judge0 C++ & Java Driver Missing (`server/judge0Runner.ts`)
- **Finding:** In `runViaJudge0CE` ([judge0Runner.ts#L70-L88](file:///c:/Users/satis/Documents/GPP_Projects/education/server/judge0Runner.ts#L70-L88)), `python` and `javascript` wrap `problem.function_name` and `tc.args` into a runnable script printing `__RES__:...`, whereas `cpp` and `java` send the student's `class Solution { ... }` **raw** with no `main()` driver, no stdin/JSON deserialization, and no `__RES__:` serializer.
- **Impact:** Running or submitting C++ or Java code against Judge0 CE will fail with a linker error (`undefined reference to 'main'`) or produce no parsed test results.
- **Upgrade Fix:**
  1. Build typed C++ and Java driver templates in `server/drivers/cppDriver.ts` and `server/drivers/javaDriver.ts` driven by `params` and `returnType` metadata in `CompactProblemInput`.
  2. Use Judge0 batch submissions (`POST /submissions/batch`) instead of sequential per-test HTTP calls to cut latency by 3–5x.

#### 2.2 Unsandboxed Host Execution for Python & JS (`server/judge0Runner.ts`)
- **Finding:** `runLocallyJavaScript` and `runLocallyPython` execute arbitrary user code directly via `child_process.execFile` on the host OS with only a 3000ms wall-clock timeout. There is no OS-level memory limit, filesystem isolation, network block, or restricted syscall policy.
- **Impact:** Unsafe for multi-user or cloud deployment (user code can read `server/data/db.json`, inspect `process.env`, or exhaust host RAM).
- **Upgrade Fix:**
  1. Route all production execution through self-hosted **Judge0 CE** (Docker + `isolate` cgroups sandbox).
  2. For local offline dev fallback, run inside Docker (`--network=none --memory=256m --cpus=0.5 --read-only`) or Node `isolated-vm`.

#### 2.3 Single-User Hardcoding & Missing Role Auth (`server/store.ts`, `server/app.ts`)
- **Finding:** `user_id` is hardcoded to `'stu_1042'` across `store.ts`. Any client can call `POST /api/mentor/resolve/:id` without mentor authentication.
- **Impact:** Cannot support cohorts, multiple students, or separate student vs. mentor permissions.
- **Upgrade Fix:** Add JWT/session auth (`student`, `mentor`, `admin` roles), scope all `user_problem_progress` and `mentor_doubts` queries by authenticated `req.user.id`, and protect `/api/mentor/resolve/:id` with `requireRole('mentor')`.

#### 2.4 Synchronous Flat-File JSON Persistence (`server/store.ts`)
- **Finding:** `loadDb()` and `saveDb()` read and write the entire `server/data/db.json` synchronously on every API request with no file lock or concurrency control.
- **Impact:** Concurrent requests can overwrite each other's updates (lost progress or lost mentor doubts), and file size degrades as user count grows.
- **Upgrade Fix:** Migrate persistence to **PostgreSQL** (or SQLite via `better-sqlite3` / Drizzle ORM for single-node) with indexed tables for `users`, `problems`, `user_problem_progress`, `submission_history`, and `mentor_doubts`.

---

### P1 — Content, Grading & Algorithm Logic Gaps

#### 2.5 Incomplete Multi-Language Editorials (Stubs via `fallbackApproachCode`)
- **Finding:** `problemBuilder.ts` generates placeholder stubs (`// Core optimal implementation` / `pass`) whenever `cpp`, `java`, or `python` code is omitted. Currently **174/180** C++ optimal solutions and **146/180** Python optimal solutions are stubs, and `video_walkthrough_url` defaults to YouTube search links (`youtube.com/results?search_query=...`).
- **Impact:** Opening the *Walkthrough* tab on most problems shows stub code instead of runnable Brute/Better/Optimal implementations.
- **Upgrade Fix:** Author and verify runnable Optimal (and Brute/Better) solutions in C++, Java, and Python for all 180 problems, and verify every optimal solution passes all test cases in CI. Replace search URLs with curated direct/embeddable whiteboard video URLs.

#### 2.6 Sparse Test Suites & Strict Order Comparison
- **Finding:** **100/180** problems have only 1 test case, and **102/180** lack hidden edge-case tests (`isHidden: true`). Additionally, `deepEqual()` in `judge0Runner.ts` enforces strict array order even on order-agnostic problems (`3Sum`, `Group Anagrams`, `Top K Frequent Elements`, `Critical Connections`), and Linked List / Tree problems accept flattened arrays rather than `ListNode` / `TreeNode` objects.
- **Impact:** Brute-force or order-differing valid solutions may either pass trivially or fail falsely.
- **Upgrade Fix:**
  1. Expand every problem to **>= 2 sample + >= 3 hidden edge-case tests** (empty, single-element, duplicates, negatives, max-constraint TLE check).
  2. Add `comparison_mode: 'exact' | 'unordered_array' | 'unordered_nested' | 'any_valid_judge'` to `ProblemRecord`.
  3. Add `ListNode` and `TreeNode` serializer/deserializer helpers in execution wrappers so students write authentic pointer code.

#### 2.7 Spaced Repetition Escalation Edge Case (`server/store.ts`)
- **Finding:** In `upsertProgress` ([store.ts#L200-L206](file:///c:/Users/satis/Documents/GPP_Projects/education/server/store.ts#L200-L206)), every `POST /api/progress` with `solved_with_hint` or `needs_revision` unconditionally increments `revision_stage` (`1 -> 2 -> 3` for 3/7/21 days). Clicking the status dropdown twice in the same minute skips straight from 3 days to 7/21 days.
- **Upgrade Fix:** Only advance `revision_stage` when `now >= prev.next_revision_due` (completing a due review) or when transitioning out of `unsolved`. Keep `stage = 1` (3 days) if re-flagged before the current interval expires.

---

### P2 — Frontend UX, Visualizers & Build Performance Gaps

#### 2.8 Static Visualizers vs. Dynamic Input-Driven Dry-Runs (`src/components/StateVisualizer.tsx`)
- **Finding:** `StateVisualizer` renders fixed hardcoded arrays/graphs per `visualizer_type`. Furthermore, `two_pointers_array` and `tree_traversal` share a generic fallback trace (`[-2, 1, -3, 4, -1, 2, 1]`), so Week 7 Binary Trees and Week 12 Tries do not render a tree SVG yet.
- **Upgrade Fix:**
  1. Add a dedicated **Binary Tree / Trie SVG Visualizer** (`tree_traversal`) showing DFS pre/in/post and BFS queue visits.
  2. Parameterize visualizers from the active problem's `examples[0]` (and allow custom user input dry-runs).

#### 2.9 Frontend Bundle Size, Draft Auto-Save & Navigation (`src/components/ProblemStudio.tsx`, `src/App.tsx`)
- **Finding:**
  - `vite build` produces a **1,022.51 kB** main JS chunk because CodeMirror + 4 language packs load eagerly on startup.
  - Edits in the code editor are kept in React state only; navigating back to the Roadmap or refreshing the browser without hitting `Submit` loses unsaved code drafts.
  - Unlocking Hint 2/3 in `ProblemStudio` is not persisted immediately unless the user submits or bookmarks `Needs Revision`.
  - No URL routing (`react-router` or hash sync) — refreshing inside a problem returns to Week 3 Roadmap.
  - No Prev/Next problem stepper inside `ProblemStudio`.
- **Upgrade Fix:**
  1. Lazy-load `ProblemStudio` (and CodeMirror language packs dynamically by selected language) to cut initial JS bundle below **250 kB**.
  2. Persist editor drafts to `localStorage` + debounced `PATCH /api/drafts` and sync active route (`/week/3/problem/dsa-sw-01`) in URL.
  3. Add Previous/Next problem navigation within the active week or Last Minute 100 list.

#### 2.10 Testing Coverage Gaps (`tests/dsa-planner.test.mjs`)
- **Finding:** Only 4 backend/curriculum tests exist. Missing:
  - Solution-verification sweep executing optimal solutions against all 180 problems' test suites.
  - Error-path tests (TLE, Runtime Error, Syntax Error, malformed payloads).
  - Frontend React component tests (Vitest + React Testing Library) and E2E browser tests (Playwright).

---

## 3. Target Architecture & Database Upgrade Blueprint

See [ARCHITECTURE_BLUEPRINT.md](file:///c:/Users/satis/Documents/GPP_Projects/education/docs/ARCHITECTURE_BLUEPRINT.md) for the full 4-tier diagram and monorepo layout. The production PostgreSQL 16 + Drizzle ORM schema and RLS policies live in [db/schema.ts](file:///c:/Users/satis/Documents/GPP_Projects/education/db/schema.ts) and [db/migrations/0001_initial_core.sql](file:///c:/Users/satis/Documents/GPP_Projects/education/db/migrations/0001_initial_core.sql).

### Key Architectural Upgrades Required from Current MVP

1. **Tier 1 (Client):** Migrate Vite SPA -> **Next.js 16 (App Router) + React 19 + shadcn/ui**, replace CodeMirror with lazy-loaded **Monaco Editor** (`@monaco-editor/react`), adopt **Zustand** (studio timers, hint ladder, rough pad, Git DAG) + **TanStack Query**, and add **Framer Motion** to `StateVisualizer`.
2. **Tier 2 (Modular Monolith API):** Port Express handlers from [server/app.ts](file:///c:/Users/satis/Documents/GPP_Projects/education/server/app.ts) into domain-bounded Next.js Route Handlers (`onboarding`, `curriculum`, `mentorship`, `capstones`, `career`, `billing`).
3. **Tier 3 (Data, Auth, Queue & Storage):** Replace `server/data/db.json` with **Supabase PostgreSQL 16 + Drizzle ORM**, wire **Supabase Auth + RLS** (`student`, `mentor`, `admin`), add **Supabase Realtime** for doubt queue upvotes/notifications, **Upstash Redis** for job queues & rate limiting, and **Cloudflare R2** for media/cheat-sheet PDFs.
4. **Tier 4A & 4B (Isolated Workers):** Deploy [infra/docker-compose.yml](file:///c:/Users/satis/Documents/GPP_Projects/education/infra/docker-compose.yml) on Ubuntu VPS running **Judge0 CE** (with C++/Java `main()` drivers + `/submissions/batch`) and [workers/ai-worker](file:///c:/Users/satis/Documents/GPP_Projects/education/workers/ai-worker/app/main.py) (**Python 3.12 + FastAPI**).

---

## 4. Phased Upgrade Roadmap (MVP Hardening → V2 & Multi-Track Expansion)

### Phase 1.5 — 4-Tier Foundation & Track 01 Hardening
1. **Tier 4A Execution Completeness:** Deploy `infra/docker-compose.yml` (Judge0 CE), implement C++ and Java `main()` drivers + `/submissions/batch` + `ListNode`/`TreeNode` serializers + `unordered` result comparators.
2. **Tier 3 Persistence & Auth:** Apply `db/migrations/0001_initial_core.sql` to Supabase PostgreSQL, seed 180 problems, enable Supabase Auth + RLS, and wire Upstash Redis rate limiting.
3. **Content & Test Audit:** Backfill all 180 problems to >= 4 tests (including >= 2 hidden edge cases), replace stubbed optimal C++/Java/Python editorials, and add a CI test executing all 180 optimal solutions.
4. **Tier 1 Frontend Migration:** Move into Next.js 16 App Router + shadcn/ui + Zustand + TanStack Query + lazy-loaded Monaco Editor, add `tree_traversal` SVG/Framer Motion player, draft persistence, and fix `revision_stage` double-increment guard.

### Phase 2 — V2 Specification & Tracks 02–05 Expansion
1. **Target Tier Toggle (`Core Placement 100` vs. `Product Pro 180`):**
   - Header toggle persisted in `users.target_tier` filtering roadmap, mastery denominators, and pacing between Weeks 1–8 Core Placement readiness vs. full 12-week Product/FAANG depth.
2. **Timed OA & Full `stdin`/`stdout` Simulator:**
   - Bi-weekly 75-minute locked assessment mode with countdown timer, disabled hints/walkthrough tabs, and full `main()` raw `stdin`/`stdout` I/O mode via Judge0 CE.
3. **Pre-Code Reasoning Checkpoints:**
   - Optional/gated 15-second pre-submit modal verifying expected Time/Space complexity & edge case identification before unlocking `Submit` (plus optional 60-second audio uploaded to Cloudflare R2).
4. **Break & Fix Debugging Drills:**
   - Add 2 weekly buggy-code challenges (24 total) testing off-by-one binary search bounds, 32-bit integer overflow, and null-pointer edge cases.
5. **Error Root-Cause Tagging & Mentor Realtime Analytics:**
   - One-click post-failure tagger (*Wrong Pattern*, *Edge Case Missed*, *TLE*, *Syntax Bug*) stored in `submission_attempts` and aggregated via Supabase Realtime for weekend live class prep.
6. **Socratic AI Guardrail (`workers/ai-worker`):**
   - Wire `/v1/mentor/socratic-hint` in the Python FastAPI worker via Upstash Redis so failing code receives targeted guiding questions without generating full solutions.
7. **Tracks 02–05 Rollout on Shared 5-Tab Shell:**
   - Track 02 (Aptitude timer + HTML5 Canvas pad), Track 03 (WebAudio + R2 + Deepgram/Azure Speech/LLM worker), Track 04 (`sql.js`/`PGlite` Web Workers + Git DAG state machine), Track 05 (GitHub API + Actions capstones), Module 5 (Cal.com + LiveKit), Module 6 (Razorpay + Resend + WhatsApp Cloud API).

---

## 5. Verification Checklist for Future Upgrades

- [ ] `npm run typecheck` passes with 0 errors.
- [ ] All 180 optimal solutions pass their respective sample + hidden test suites in Python, JavaScript, C++, and Java.
- [ ] Initial Vite JS bundle chunk `< 300 kB` via route/editor code-splitting.
- [ ] Unit tests (Vitest) + API integration tests + Playwright E2E smoke tests (`Roadmap -> 5-Tab Studio -> Submit -> Spaced Repetition -> Mentor Queue`) pass in CI.
