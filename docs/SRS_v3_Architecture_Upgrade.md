# CodeVerse (PlacementPrep) Career Readiness Platform
# Software Requirements Specification — Upgrade Specification

**Version 3.0 (Architecture & Platform Upgrade)** | **18 December 2026**  
**Intended Audience:** Product Managers, UX/UI Designers, Frontend Engineers, Backend/Database Engineers, Infrastructure/DevOps Engineers, and QA Engineers  
**Repository Baseline:** `satishpaidikondala/education` (`main` @ `cfd3ec4`) — Next.js 16.5.1 (App Router + Turbopack), React 19, TypeScript, Tailwind CSS v4, Supabase PostgreSQL + Auth, Docker Judge0 CE, Python FastAPI AI Worker  
**Authoring Role:** Principal / Senior Software Architect  

---

## 1. Purpose and specification conventions

This document shall serve as the authoritative architecture, product, and engineering specification for upgrading the **CodeVerse / PlacementPrep** placement-readiness platform from its current hybrid prototype/production state into a cohesive, production-hardened release. It defines target scope, route architecture, copy and brand reconciliation, user journeys, track capabilities, backend API contracts, data persistence, sandbox security, non-functional budgets, acceptance criteria, and delivery handoffs.

* **"Shall"** denotes a mandatory requirement verified by automated tests, static checks, or staging QA prior to production release.
* **"Should"** denotes a strongly recommended architectural or UX design choice unless explicitly overridden in an Architecture Decision Record (ADR).
* Proposed routes, SQL tables, and logical API names may map to existing implementations in `src/` and `supabase/` provided every functional, security, and state invariant defined herein is preserved.

---

## 2. Product scope and positioning

* **SCOPE-01** — The platform shall present a unified self-paced career-readiness workspace for engineering and IT graduates preparing for campus and off-campus placements through five structured tracks (**Track 01: DSA & Algorithmic Patterns**, **Track 02: Quantitative & Logical Aptitude**, **Track 03: English Communication & Corporate Readiness**, **Track 04: Core CS Fundamentals & Live Sandboxes**, **Track 05: Role-Based Specializations + Applied AI**) paired with **Verified Capstone Projects** and a **Milestone-Gated Career & Job Toolkit**.
* **SCOPE-02** — The platform shall unify its brand identity across all surfaces. Current codebase divergence between **CodeVerse** (`/` landing page via `src/components/landing/Navbar.tsx`) and **PlacementPrep** / **DSA & Placement Prep** (`/dashboard` via `src/components/student/StudentNavbar.tsx` and `/login`, `/signup` via `src/components/auth/AuthShell.tsx`) shall be resolved under one canonical brand configuration before release.
* **SCOPE-03** — All preparation workflows shall operate 100% self-paced with deterministic automated evaluation (Judge0 CE / local runtime sandboxes, TypeScript/WASM SQL + Git DAG engines, speech/transcript evaluators, and GitHub REST + HTTP deployment auditors) and server-enforced spaced repetition (`3d → 7d → 21d` / `3d → 7d → 14d` / 2-pass rule mastery).
* **SCOPE-04** — The platform shall support two strict authenticated roles (`student` and `admin`) alongside unauthenticated public visitors, plus a clean **Demo Mode** (`pp_demo_session`) exclusively when live Supabase credentials are absent.
* **SCOPE-05** — Track 01 (DSA) shall reconcile its current split architecture: the UI currently links out via `"Solve on LeetCode"` (`src/components/tracks/dsa/ProblemStudio.tsx`, `Tab1ProblemPattern.tsx`) while the backend houses full batched Judge0 CE execution (`/api/dsa/execute`, `/api/dsa/submit`, `src/lib/judge0/harness.ts`). The upgrade shall adopt an explicit **Hybrid Execution Mode**: core in-app problems execute and auto-grade via Judge0 CE (`Run` + `Submit`), while bonus external-sheet items (`Striver`, `NeetCode`, `RisingBrain`) may offer optional verified external links without false automated mastery claims.
* **SCOPE-06 — Explicit Exclusions:** Excluded from this release are payment/subscription checkout (Razorpay/Stripe), live mentor-scheduled cohorts and 1:1 booking calendars, public unauthenticated student CV/resume directories, two-sided recruiter bidding marketplaces, and full ATS pipelines. Legacy `/api/mentor/*` endpoints (`flag`, `queue`, `resolve`, `upvote`) and the unused Express app (`src/modules/dsa/app.ts`) shall be deprecated and retired cleanly rather than left as unmaintained attack surfaces.

---

## 3. Information architecture

### 3.1 Route inventory & role mapping

| Area | Target Route | Current Implementation Status | Purpose & Access Control |
| --- | --- | --- | --- |
| **Landing Page** | `/` | Active (`src/app/(public)/page.tsx`) | Public product overview, 12-week roadmap, feature preview |
| **Auth — Login** | `/login` | Active (`src/app/(public)/login/page.tsx`) | Email/password, Google OAuth, and gated Demo login |
| **Auth — Signup** | `/signup` | Active (`src/app/(public)/signup/page.tsx`) | Registration (`full_name`, `email`, `password`) + Google OAuth |
| **Auth — Reset & Update** | `/reset-password`, `/update-password` | Active (`src/app/(public)/reset-password/`, `update-password/`) | Password recovery email trigger and token update |
| **Auth — Callback** | `/auth/callback` | Active (`src/app/auth/callback/route.ts`) | PKCE OAuth exchange, email OTP verification, role redirect |
| **Student Hub** | `/dashboard` | Active (`src/app/(student)/dashboard/page.tsx`) | Daily targets, due SR queue, 12-week heatmap, Tracks 01–05 cards |
| **Student Profile** | `/profile` | Active (`src/app/(student)/profile/page.tsx`) | Editable target role, weekly hours, daily target, skill level |
| **Track 01: DSA** | `/tracks/dsa` | Active (`src/app/(student)/tracks/dsa/page.tsx`) | 12-week roadmap (240 problems), sheet filters, Studio workspace |
| **Track 02: Aptitude** | `/tracks/aptitude` | Active (`src/app/(student)/tracks/aptitude/page.tsx`) | 8-week speed bank (120 questions), 4-quadrant telemetry |
| **Track 02: Sub-views** | `/tracks/aptitude/cheat-sheets`, `/tracks/aptitude/simulator/[companySlug]` | Active | Formula/puzzle revision hub; TCS NQT, Infosys, Accenture mocks |
| **Track 03: English** | `/tracks/communication` | Active (`src/app/(student)/tracks/communication/page.tsx`) | 6-week speaking prompts (12), A1–B2 drills (15), EF SET cert |
| **Track 03: Versant Mock** | `/tracks/communication/versant/[mockId]` | Active | Timed multi-part spoken/listening Versant simulator |
| **Track 04: Core CS** | `/tracks/core-cs` | Active (`src/app/(student)/tracks/core-cs/page.tsx`) | 6-pillar CS hub (60 problems), SQL/Git/OOP sandboxes, 6-axis radar |
| **Track 05: Role Labs** | `/tracks/[roleSlug]` | Active (`src/app/(student)/tracks/[roleSlug]/page.tsx`) | 5 specializations (`05A`–`05E`), 40 weekly milestones, repo audit |
| **Capstones** | `/projects`, `/projects/[slug]` | Active (`src/app/(student)/projects/`) | Role-filtered project briefs & 5-check GitHub/Live URL audit |
| **Career & Mocks** | `/career`, `/career/mock/[mockId]` | Active (`src/app/(student)/career/`) | Resume kit, HR STAR builder, locked mocks, 75%-gated job board |
| **Admin — Overview** | `/admin/dashboard` | Active (`src/app/(admin)/admin/dashboard/page.tsx`) | Student funnel KPIs, bottleneck problems, role distribution |
| **Admin — Governance** | `/admin/users` | Active (`src/app/(admin)/admin/users/page.tsx`) | Directory search, suspend/reactivate, role promotion with self-guard |
| **Admin — CMS** | `/admin/curriculum`, `/admin/curriculum/core-cs`, `/admin/curriculum/role-tracks`, `/admin/projects`, `/admin/jobs` | Active | CRUD & JSON bulk import for DSA, Core CS, Role Tracks, Capstones, Jobs |

### 3.2 Information architecture rules

* **IA-01** — Route access control shall be enforced centrally at the edge/request layer (`src/proxy.ts` + `src/lib/auth/route-guard.ts`) and backed by database Row-Level Security (`public.is_admin()` and `auth.uid()`). Unauthenticated access to `/dashboard`, `/tracks/*`, `/projects/*`, `/career/*`, `/profile`, or `/admin/*` shall redirect to `/login?redirectTo=<safe_path>`.
* **IA-02** — Legacy `/onboarding` references shall remain permanently removed from navigation, CTAs, and copy. Any request to `/onboarding` by an authenticated user shall redirect cleanly to `/dashboard` (student) or `/admin/dashboard` (admin).
* **IA-03** — Student primary navigation (`src/components/student/StudentNavbar.tsx`) shall link to all active student routes using `prefetch={false}` to prevent background `force-dynamic` prefetch storms on `proxy.ts`. Mobile navigation shall preserve identical destinations without horizontal clipping.
* **IA-04** — Admin routes (`/admin/*`) shall enforce `app_metadata.role === 'admin'` (or verified `profiles.role === 'admin'`). Student accounts visiting `/admin/*` shall redirect to `/dashboard`, and `getSafeRedirectTarget()` shall reject open redirects (`//...`) and cross-role privilege escalations.
* **IA-05** — Unknown routes and invalid dynamic slugs (`/tracks/[roleSlug]`, `/projects/[slug]`, `/career/mock/[mockId]`) shall render clean `notFound()` responses without unhandled runtime exceptions.

---

## 4. Public landing, authentication & student hub design requirements

### 4.1 Section & workspace hierarchy

| Order | Surface / Section | Required Behavior |
| --- | --- | --- |
| **1** | **Public Navbar & Hero (`/`)** | Single canonical brand identity, light/dark `ThemeToggle`, primary CTA to `/signup` or `/login`, live-derived track metrics |
| **2** | **Roadmap & Platform Preview (`/`)** | Accurate interactive preview of Tracks 01–05, GitHub 5-check audit, and 75% job-board milestone |
| **3** | **Auth Shell (`/login`, `/signup`, `/reset-password`)** | Clear live vs. Demo Mode banner, inline validation, password strength meter, safe `redirectTo` propagation |
| **4** | **Student Navbar** | 52px sticky bar displaying streak pill, `solvedToday / dailyTarget` pill, job-board lock status, and avatar menu (`Profile & Preferences`, `Sign out`) |
| **5** | **Daily Goal Banner (`/dashboard`)** | Personalized display name (`profiles.full_name` → `user_metadata` → email prefix), daily progress bar, resume-last-problem CTA |
| **6** | **Execution & Revision Queues (`/dashboard`)** | Today's spaced-repetition due items (`next_revision_due <= NOW()`) + 12-week (`84`-day IST) activity heatmap |
| **7** | **Multi-Track Readiness Column (`/dashboard`)** | Synchronized summary cards for Track 01 Mastery, Track 02 Speed, Track 03 CEFR/GSE, Track 04 6-Axis Radar, Track 05 Role Labs, and 75% Job Milestone |

* **PAGE-01** — All landing page and workspace counters shall read from a shared catalog-metadata source or server aggregate. Current hardcoded inaccuracies—including `"180+ Curated DSA Problems"` in `src/components/landing/Hero.tsx` and `src/app/(public)/page.tsx` metadata (while actual `ALL_PROBLEMS.length` is `240`), `"4-Tab Problem Studio + Judge0"` in `src/components/landing/PlatformPreview.tsx` (while `ProblemStudio.tsx` currently shows a 1-tab `"Solve on LeetCode"` flow), and mixed `"198/240"` / `"180+ problem track"` references in `src/components/landing/SuccessStories.tsx`—shall be synchronized to match the deployed capability and exact live totals (`240` DSA problems: `120` Core + `120` Stretch).
* **PAGE-02** — All retired flow copy shall be removed from the public site: `Hero.tsx` button copy `"Start Free Diagnostic"` shall be replaced with `"Start Structured Prep"` or `"Create Free Account"` routing directly to `/signup`.
* **PAGE-03** — `StudentLayout` (`src/app/(student)/layout.tsx`) shall call only the lightweight React `cache()`-wrapped `getStudentNavbarSummary()`, never full dashboard aggregation, to eliminate duplicate execution and cross-route latency.
* **PAGE-04** — In `Demo Mode` (when `NEXT_PUBLIC_SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` is unset), `/login` and `/signup` shall render only **Demo Student** and **Demo Admin** quick-entry controls while keeping Supabase password/OAuth fieldsets disabled with clear status messaging. In Live Mode, Demo Mode cookies and `/api/auth/demo` (`POST`) shall return HTTP `403`.
* **PAGE-05** — Proof & evidence widgets on `/` (`src/components/landing/SuccessStories.tsx`, `src/components/landing/PlatformPreview.tsx`) shall either use verified, owner-approved student outcomes or explicitly label sample testimonials/metrics as illustrative previews; unverified company outcomes (`Razorpay`, `Juspay`) and decorative project counters shall not be published as factual proof without owner sign-off.
* **PAGE-06** — React list rendering across all track components and studio tabs shall guarantee deterministic, unique `key` props (zero duplicate-key console warnings across client renders).
* **PAGE-07** — When Supabase environment keys are configured *prior* to database schema migration (`PGRST205` / `42P01`), student workspaces shall degrade cleanly with an actionable non-blocking administrator warning banner rather than returning HTTP `500` blanks.

---

## 5. Track & studio module requirements

* **TRK-01 — Unified Track Workspace Architecture:** All five curriculum tracks (`dsa`, `aptitude`, `communication`, `core-cs`, `role-tracks`) shall implement a consistent **2-Zone Workspace Shell** (borderless week/pillar navigation sidebar + fluid filterable content pane) paired with a full-viewport (`fixed inset-0`) **Studio Modal** (`100vw × 100vh`) preserving keyboard navigation (`Escape` close, `<` / `>` prev/next).

| Track | Required Canonical Scope & Upgrade Behavior |
| --- | --- |
| **Track 01: DSA** (`/tracks/dsa`) | `12` weeks, `240` problems (`120` Core + `120` Stretch; `100` Top Revision), `Striver` / `NeetCode` / `RisingBrain` sheet tags, pattern trigger visualizers (`StateVisualizer.tsx`), 3-level hints, and **Hybrid Studio Upgrade**: restore in-app `Code & Test` arena (`@uiw/react-codemirror` + `/api/dsa/execute` & `/api/dsa/submit` batched Judge0 CE for C++/Java/Python/JS) alongside the external `"Solve on LeetCode"` link. |
| **Track 02: Aptitude** (`/tracks/aptitude`) | `8` weeks, `120` curated questions (`mcq`, `fub`, `di_set`, `essay`), interview puzzles, downloadable/printable cheat sheets, restricted basic calculator, canvas scratchpad, 4-quadrant classifier (`fast_accurate`, `slow_accurate`, `silly_mistake`, `concept_gap`), and sectional-locked company simulators (`TCS NQT`, `Infosys`, `Accenture`). |
| **Track 03: English Comm** (`/tracks/communication`) | `6` weeks, `12` speaking prompts + `15` `A1–B2` drills + `2` Versant mock sets + EF SET URL validation (`cert.efset.org`). **Upgrade Required:** Wire `/api/v1/comm/attempts/audio` cleanly to `workers/ai-worker` (`AI_WORKER_URL` + `X-Worker-Secret`) when configured, with deterministic fallback when offline, and expand prompt/drill bank parity via Admin CMS. |
| **Track 04: Core CS** (`/tracks/core-cs`) | `6` canonical pillars (`DBMS`, `CN`, `OS`, `Git`, `System Design`, `OOPs`), `60` problems across progression tiers (`Foundation`, `Core`, `Interview / Advanced`), Last-Minute Notes (`LMNs`), 6-axis radar (`src/lib/core-cs/radar.ts`), multi-dialect SQL verifier, Git DAG simulator, and Judge0 CE OOP executor. **Upgrade Required:** Add browser WASM SQLite/PGlite Web Worker support (`src/workers/sql-sandbox.worker.ts`) or unify dialect parity in `sql-engine.ts` for complex subqueries/window functions. |
| **Track 05: Role Labs** (`/tracks/[roleSlug]`) | `5` specialization tracks (`fullstack-ai`, `java-springboot`, `python-genai`, `cloud-devops`, `data-analytics`), `8` weeks × `8` milestones (`40` total), architecture Mermaid previews, API/schema specs, recruiter grill prompts, and automated GitHub + Live URL verification (`repo-auditor.ts`). |

* **TRK-02 — Server-Side Problem Delivery:** Track 01 `/api/problems` and `/api/problems/[id]` shall query `dsa_problems` (`is_active = TRUE`) via `getDsaCatalogProblems()` with hidden test cases (`isHidden: true`) stripped prior to serialization. Server-side `Run` (`/api/dsa/execute`) and `Submit` (`/api/dsa/submit`) shall load hidden cases strictly server-side.
* **TRK-03 — Placement Mocks Consistency:** `/api/career/mocks/[mockId]/submit` shall resolve coding problems via `getDsaProblemById(id, { includeHidden: true })` (matching `/api/dsa/submit`) rather than reading only the static `PROBLEM_MAP`.
* **TRK-04 — Track 03 Storage & Prompt Resolution:** `/api/v1/comm/attempts/audio` shall resolve prompts from Supabase `comm_prompts` with static `COMM_PROMPT_MAP` fallback so CMS-added prompts persist `user_comm_attempts` reliably.

---

## 6. Milestones, gating & progression rules

* **GATE-01 — 4-State Mastery & Spaced Repetition (Tracks 01 & 04):**
  * Track 01: Passing all hidden tests with `hints_used = 0` immediately graduates a problem to `solved_independently` (permanent; subsequent re-practice shall not downgrade mastery). Passing with `hints_used > 0` schedules `solved_with_hint` at `3d → 7d → 21d` intervals (`src/lib/dsa/spaced-repetition.ts`).
  * Track 04: `evaluateCoreCsProgress()` schedules `passed_with_hint` / `needs_revision` across `3d → 7d → 14d` intervals until mastered independently.
* **GATE-02 — Speed Quadrant & Rule Mastery (Tracks 02 & 03):**
  * Track 02: Correct answers within `target_time_sec` (default `60s`) graduate as `fast_accurate`; slow correct answers schedule `3d → 7d → 14d` (`slow_accurate`); incorrect answers `< 25s` classify as `silly_mistake` (`+1d`), and `>= 25s` classify as `concept_gap` (`+1d`).
  * Track 03: Wrong grammar/speaking rules enter `user_comm_sr_queue` (`+3d → +7d`) and require **2 consecutive accurate passes** to graduate.
* **GATE-03 — 75% Placement Milestone & Job Board Gate (Module E):**
  * `evaluateCareerEligibility()` shall enforce an exact `>= 75%` independent DSA mastery threshold (`Math.ceil(totalProblems * 0.75)`; `180 / 240` under the 240-problem catalog) computed dynamically from active catalog totals.
  * When `unlocked === false`, `/api/career/jobs` and Server Components shall **redact `apply_url` and `company_name`** on the server so locked job links never reach the client bundle. Expired drives (`deadline < todayIstDateKey`) shall be excluded.
* **GATE-04 — Automated Capstone Verification (Module D & Track 05):**
  * Submissions transition cleanly between `in_progress`, `audit_failed` / `needs_fixes`, and `verified`. A project transitions to `verified` only when **both** automated GitHub/Live HTTP checks pass **and** all required engineering self-checklist items are completed.
* **GATE-05 — IST Consistency Streaks:** Daily active solver streaks and the `84`-day consistency heatmap shall compute day boundaries strictly in `Asia/Kolkata` (`IST`), resetting streak continuity cleanly if neither today nor yesterday has a valid solved/attempted event.

---

## 7. External integrations & worker ecosystem requirements

| Integration / Tier | Purpose | Required Runtime & Fallback Behavior |
| --- | --- | --- |
| **Supabase Auth + PostgreSQL 16** | Identity (`email`, Google OAuth), RBAC JWT claims, RLS-protected persistence across 24+ tables | Required for live multi-user production; Demo Mode (`pp_demo_session` + local JSON files) operates only when Supabase URL/Anon keys are absent. |
| **Self-Hosted Judge0 CE (`1.13.1` Docker VPS)** | Isolated sandbox execution (`isolate` cgroups v1) for C++ (`54`), Java (`62`), Python (`71`), JS (`63`) | Single batched submission per Run/Submit via `wrapBatchHarness()` + `X-Auth-Token` (`JUDGE0_AUTH_TOKEN`). Local Node/Python fallback runs JS/Python in dev when `JUDGE0_API_URL` is unset. |
| **FastAPI AI Worker (`workers/ai-worker`)** | Async speech evaluation (`/v1/speech/evaluate` via Deepgram/Azure/LLM) & Socratic hints (`/v1/mentor/socratic-hint`) | Authenticated via `X-Worker-Secret` (`AI_WORKER_SHARED_SECRET`). Falls back to deterministic TypeScript speech heuristics if `AI_WORKER_URL` is unset. |
| **Cloudflare R2 Object Storage** | Private `PUT` pre-signed URLs for Track 03 `.webm`/`.m4a` speaking clips (`/api/v1/comm/uploads/presign`) | Never generates public unauthenticated URLs; returns `demo_local` mode when R2 env keys are absent. |
| **GitHub REST API & Live URL Fetcher** | Automated checks for commit depth, `README.md` length, `.gitignore` hygiene, secret `.env` leak detection, and live HTTP `200` status | Uses `GITHUB_READ_TOKEN` when set; enforces strict SSRF protection (`parseGitHubUrl`, `isSafePublicUrl`) blocking private/loopback CIDRs. |
| **Upstash Redis REST** | Distributed sliding-window rate limiting (`checkDsaRateLimit`, `checkCapstoneAuditRateLimit`) | Falls back to bounded in-memory sliding window when Redis REST env keys are absent. |

* **ECO-01** — All external verification links (LeetCode problem links, Overleaf `.tex` templates, EF SET verification links, external job boards) shall open in a new tab with `rel="noopener noreferrer"`. Internal workspace links shall remain same-tab.
* **ECO-02** — Health endpoint `GET /api/health` shall report problem count, execution engine (`judge0-ce` vs `local-sandbox`), and when `?check=judge0` is requested, execute a bounded `4000ms` authenticated probe against `${JUDGE0_API_URL}/about`.
* **ECO-03** — External service outages (Judge0 unreachable, Redis timeout, GitHub rate limit, AI worker down) shall fail safely with structured `503`/`429` messages and never corrupt student progress records or simulate false passes.

---

## 8. Users, roles & administration

* **ROLE-01 — Strict 2-Role Access Model:** Only two application roles shall exist: `student` and `admin`. Role authority shall be read from verified JWT `app_metadata.role` and cross-checked with `public.profiles.role` (`is_active` check enforced on every server request and API call via `resolveApiSession()`).
* **ROLE-02 — Suspension Isolation:** If `profiles.is_active === false`, `proxy.ts` and `/auth/callback` shall sign out the session immediately and redirect to `/login?error=suspended`, while all API endpoints shall return HTTP `403`.
* **ROLE-03 — Admin Self-Guard:** Administrators shall be blocked (`400`) from suspending or demoting their own account (`targetUserId === actorId`) via `/api/admin/users/[userId]`.
* **ROLE-04 — Content & Curriculum Governance:** Only `admin` users (`resolveApiSession(true)`) may publish, update, bulk-import, or soft-archive DSA problems (`/api/admin/curriculum`, `/bulk`), Core CS problems (`/api/admin/curriculum/core-cs`), Role Tracks (`/api/admin/curriculum/role-tracks`), Capstone Briefs (`/api/admin/projects`), Placement Mocks, and Job Listings (`/api/admin/jobs`).
* **ROLE-05 — Immutable Audit Trail:** Every administrative user modification, role change, suspension, bulk curriculum upsert, and catalog mutation shall write an immutable record to `public.admin_audit_logs` (`actor_id`, `action`, `target_table`, `target_id`, `metadata`, `created_at`).

---

## 9. User flows

| Flow | Required Main Path | Alternate / Failure Behavior |
| --- | --- | --- |
| **UF-01 Student Signup & Login** | `/` → `/signup` or `/login` → Email/Google OAuth → `/auth/callback` → `handle_new_user()` creates `profiles` + `student_profiles` → `/dashboard` | Expired/pre-scanned email link maps to `?error=email_link_expired` (never `oauth_cancelled`); suspended user signs out → `?error=suspended`; Demo Mode activates only when Supabase keys are unset. |
| **UF-02 Profile Calibration** | Student Navbar → `/profile` → edit `target_role`, `weekly_study_hours`, `daily_problem_target`, `skill_level` → `PATCH /api/student/preferences` → `/dashboard` & Track 05 track priority update | Upserts missing `student_profiles` row safely preserving `college_name` and `graduation_year`; validates numeric bounds via Zod. |
| **UF-03 Track 01 DSA Solve & SR Loop** | `/tracks/dsa` → filter by Week / Sheet (`Striver`, `NeetCode`, `RisingBrain`) / Top 100 / Due Revision → open Studio → review Trigger/Visualizer → Run sample (`POST /api/dsa/execute`) or Submit (`POST /api/dsa/submit`) / LeetCode link → `record_dsa_submission()` updates mastery & `3d/7d/21d` queue | Missing DB tables show non-blocking setup notice; hidden tests stripped from Run/Catalog; `0` hints graduates permanently; `>0` hints triggers SR review; re-solve never downgrades `solved_independently`. |
| **UF-04 Track 02 Speed Drill & Simulator** | `/tracks/aptitude` → select Week → Timed Studio (stopwatch + scratchpad + calculator) → `POST /api/aptitude/attempt` → 4-quadrant classification + SR scheduling; or `/tracks/aptitude/simulator/[companySlug]` → sectional timed submission | Essay prompt (`Infosys`) validates 250–350 words across 3 paragraphs; FUB parser normalizes currency/units/fractions within `numeric_tolerance`. |
| **UF-05 Track 03 Speech & Drill Loop** | `/tracks/communication` → record speech (`MediaRecorder`) → `POST /api/v1/comm/uploads/presign` → upload audio → `POST /api/v1/comm/attempts/audio` → CEFR/GSE + grammar diff + SR rules; or Versant mock → `POST /api/v1/comm/mocks/versant/complete` | Without R2/AI Worker, operates safely with local transcript evaluation; EF SET URL validator accepts only verified `cert.efset.org` certificate hosts. |
| **UF-06 Track 04 Core CS Sandbox** | `/tracks/core-cs` → select Pillar (`DBMS`, `CN`, `OS`, `Git`, `System Design`, `OOPs`) → Studio Tabs 1–4 → verify SQL (`/api/v1/core-cs/sql/verify`), Git DAG (`/api/v1/core-cs/git/verify`), OOP (`/api/v1/core-cs/oops/submit`), or Drills → updates 6-axis radar | SQL verifies both sample and edge-case datasets + reports full-table-scan warnings; OOP runs Judge0 CE or Python fallback. |
| **UF-07 Capstone & Track 05 Verification** | `/projects/[slug]` or `/tracks/[roleSlug]` → submit GitHub Repo URL + Live URL → `POST /api/projects/verify` or `/api/v1/role-tracks/capstone/verify` → 5-check GitHub/HTTP audit → complete self-checklist → `verified` | Non-GitHub or private/localhost/CIDR URLs rejected (`400`) before outbound fetch; leaked `.env` file, `<8` commits, short README, or non-200 HTTP marks `audit_failed` / `needs_fixes` with itemized remediation hints. |
| **UF-08 Placement Mock & Job Unlock** | `/career` → Resume/STAR tabs (`PATCH /api/career/checklist`, `hr-drafts`) → `/career/mock/[mockId]` timed locked exam → `POST /api/career/mocks/[mockId]/submit`; reach `>= 75%` DSA mastery → `GET /api/career/jobs` unlocks `apply_url` → track status | Below `75%` mastery, server redacts `company_name` and `apply_url`; mock coding problems execute via Judge0 with hidden tests sanitized. |
| **UF-09 Admin CMS & Governance** | Admin login → `/admin/dashboard` → edit/bulk-import `/admin/curriculum*`, `/admin/projects`, `/admin/jobs` or manage `/admin/users` → Zod validation → DB upsert + `admin_audit_logs` | Non-admin requests rejected (`403`); self-suspension/self-demotion rejected (`400`); bulk import rejects invalid test suites lacking sample cases or harnesses. |
| **UF-10 Failure & Retry Handling** | API / sandbox / network failure → deterministic error payload → UI preserves code/form/notes drafts and enables safe retry | Drafts persist in `localStorage` + `PATCH /api/dsa/progress`; rate-limit responses return `429` with retry guidance; never records false completion. |

---

## 10. Form fields, validation and acknowledgements

| Field Group | Auth (`/signup`, `/login`, `/reset-password`) | Profile (`/profile`) | Track 01/04 Code & SQL Submission | Capstone & Track 05 Audit (`/projects`, `/tracks/[roleSlug]`) | Admin CMS (`/admin/*`) |
| --- | --- | --- | --- | --- | --- |
| **Identity (`full_name`, `email`)** | Required (`signup`: 2–120 chars; valid email) | Read-only display (`profiles` / `auth.users`) | Derived from server `auth.uid()` | Derived from server `auth.uid()` | Admin `actor_id` from server JWT |
| **Credentials / Secrets** | Password >= 8 chars, `>=1` uppercase, `>=1` digit (`passwordSchema`) | N/A | N/A | N/A | Admin role change requires `app_metadata` sync |
| **Calibration / Preferences** | N/A | `target_role` (2–80), `weekly_study_hours` (1–80), `daily_problem_target` (1–10), `skill_level` enum | N/A | N/A | N/A |
| **Source Code / Query / Answer** | N/A | N/A | Non-empty bounded source/SQL (`language` / `dialect` whitelist, `hints_used` 0–3) | Checklist item IDs + self-attestation flag | Bulk JSON Zod-validated schema (`dsaProblemBulkSchema`, etc.) |
| **URLs & Attachments** | `redirectTo` checked by `getSafeRedirectTarget()` | N/A | N/A | `github_repo_url` (`https://github.com/...`), `live_demo_url` (`isSafePublicUrl`); Track 03 audio `webm`/`mp4` presign; EF SET `cert.efset.org` | `apply_url` valid HTTP/HTTPS (`jobListingCmsSchema`) |

* **FORM-01** — All forms shall enforce client usability feedback (visible labels, inline validation errors, disabled submit spinners during pending requests, preserved draft inputs on error) backed by strict server-side **Zod** validation (`src/lib/validations/*`). Client-supplied `user_id`, `role`, `status`, or `eligibility` flags shall never be trusted.
* **FORM-02** — Bounded input limits shall be enforced at API boundaries (max code/notes/prompt payload sizes, integer bounds on timers/hints, strict enum whitelisting for languages, SQL dialects, difficulty tiers, and application statuses `'saved' | 'applied' | 'interviewing' | 'rejected' | 'offer'`).
* **FORM-03** — Auth forms shall accurately differentiate error states (`suspended` / `account_suspended`, `email_link_expired`, `oauth_cancelled`, `access_denied`, `missing_auth_code`, `missing_supabase_config`) without leaking internal stack traces or database schema errors.
* **FORM-04** — Rate-limited endpoints (`429`) and sandbox unavailability (`503`) shall return distinct, actionable status messages so the UI never conflates compilation errors with infrastructure timeouts.

---

## 11. UX and frontend interaction requirements

| Component | Required States & Behavior |
| --- | --- |
| **Navigation & Theme** | Desktop/mobile responsive; active route highlighting; `Escape` closes menus/modals/drawers; persistent Light/Dark `ThemeToggle`; `prefetch={false}` on dynamic student/admin nav links |
| **Track Workspaces (2-Zone)** | Collapsible left topic/week/pillar sidebar + fluid main workspace; global filter bar (`Top 100`, `Due Revision`, `Sheet`, `Difficulty`, search with `/` shortcut & `Reset` empty-state recovery) |
| **Full-Screen Studio Modal** | `100vw × 100vh` overlay; `← Back` + `< Prev` / `Next >`; crisp syntax-highlighted editor (`CodeMirror` / SQL / Git CLI); tabbed Sample Cases / Console Output / Hint Ladder |
| **Mock & Assessment Runners** | Visible countdown timer (`LockedMockRunner`, `SectionalMockRunner`, `VersantMockRunner`); Pass-2 bookmarking; disabled hints during exam mode; post-submit scorecard breakdown |
| **Audit & Verification Cards** | Granular pass/fail check rows (`repo_public`, `readme_depth`, `gitignore_hygiene`, `no_leaked_env`, `commit_depth`, `live_url_200`) with exact fix hints |
| **Progress & Evidence Widgets** | Synchronized counts across header pills, sidebar status dots, gap strips, heatmaps, and dashboard cards; zero contradicting `Due` counters |
| **Loading & Error Boundaries** | Route-level `loading.tsx` skeletons on `/dashboard`, `/projects`, `/career`, `/tracks/*`; Retry controls on network errors; optimistic updates rolled back or flagged safely on failure |

* **UX-01** — Responsive layouts shall cover `360px` mobile, `768px` tablet, and `1280px+` desktop viewports with zero horizontal overflow, zero clipped search placeholders, and readable `tabular-nums` alignment on all numeric telemetry.
* **UX-02** — Interfaces shall target **WCAG 2.2 AA** compliance: semantic `<header>`, `<nav>`, `<main>`, `<aside>` landmarks, visible `:focus-visible` outlines, accessible `aria-label` / `aria-expanded` attributes on toggles, sufficient contrast in both Light (`#F8FAFC`/`#FFFFFF`) and Dark (`#090D16`/`#0F1624`) palettes, and `prefers-reduced-motion` respect.
* **UX-03** — Problem workspaces shall eliminate client mount waterfalls by passing initial SSR curriculum/progress bundles from Server Components (`page.tsx`) into Client workspace shells—bringing Track 01 (`DsaWorkspace.tsx`) in line with `/dashboard`, `/projects`, `/career`, `/tracks/aptitude`, `/tracks/core-cs`, and `/tracks/[roleSlug]`.
* **UX-04** — All code drafts, personal notes, and lesson toggles shall preserve optimistic local fallback (`localStorage`) during transient connectivity loss without blocking UI responsiveness.

---

## 12. Backend contracts and data processing

### 12.1 Logical & implemented API contracts

| Route / Logical Contract | Method(s) | Current Status | Required Upgrade & Behavior |
| --- | --- | --- | --- |
| `/api/health` | `GET` | Active | Return problem count (`240`), engine status, and `?check=judge0` live `/about` probe. |
| `/api/curriculum`, `/api/cheatsheets/[id]` | `GET` | Active | Return 12-week metadata and cheat sheets; keep response cacheable. |
| `/api/problems`, `/api/problems/[id]` | `GET` | Active (DB-first) | Serve active `dsa_problems` (`sheet`, `difficulty`, `week`, `q` filters) with `isHidden` test cases stripped. |
| `/api/progress`, `/api/dsa/progress` | `GET/POST/PATCH` | Active (Overlapping) | **Upgrade:** Consolidate cleanly so draft/notes (`PATCH`) and status/lesson toggles (`POST`) share one validated store contract without Windows `saveDb()` `EPERM` rename races. |
| `/api/dsa/execute`, `/api/dsa/submit` | `POST` | Active (Judge0 batched) | **Upgrade:** Retire legacy `/api/execute` (`src/app/api/execute/route.ts`) or alias directly to `/api/dsa/execute` so rate limiting, DB lookup, and Judge0 CE apply uniformly. |
| `/api/aptitude/*` (`attempt`, `progress`, `simulator/*`) | `POST/PATCH` | Active | Persist 4-quadrant classification, FUB tolerance, Pass-2 flags, and sectional mock scorecards. |
| `/api/v1/comm/*` (`roadmap`, `uploads/presign`, `attempts/audio`, `drills/submit`, `mocks/versant/complete`, `benchmarks/efset-cert`) | `GET/POST` | Active | **Upgrade:** Wire `attempts/audio` to resolve `comm_prompts` from DB + call `AI_WORKER_URL` when configured + surface `attempt` read/poll reliably via `[attemptId]`. |
| `/api/v1/core-cs/*` (`roadmap`, `sql/verify`, `git/verify`, `oops/submit`, `drills/submit`) | `GET/POST` | Active | **Upgrade:** Upgrade SQL sandbox to execute full SQLite/PGlite WebAssembly (`sql-sandbox.worker.ts`) for arbitrary joins/CTEs alongside server verification. |
| `/api/v1/role-tracks/*` (`roadmap`, `milestone/complete`, `capstone/verify`) | `GET/POST` | Active | Persist milestone checklists/notes and 5-check GitHub/Live URL audit reports. |
| `/api/projects/*` (`verify`, `checklist`) | `POST/PATCH` | Active | Deterministic GitHub REST + public HTTP `200` audit + checklist completion state machine. |
| `/api/career/*` (`checklist`, `hr-drafts`, `mocks/[mockId]/submit`, `jobs`, `jobs/[jobId]/track`) | `GET/POST/PATCH` | Active | **Upgrade:** Switch `mocks/[mockId]/submit` from static `PROBLEM_MAP` to `getDsaProblemById(id, { includeHidden: true })`; ensure `jobs` uses live active catalog count (`240`). |
| `/api/student/*` (`dashboard`, `preferences`) | `GET/PATCH` | Active | Synchronized student telemetry and profile calibration upsert. |
| `/api/admin/*` (`users`, `curriculum`, `curriculum/bulk`, `curriculum/core-cs`, `curriculum/role-tracks`, `projects`, `jobs`) | `GET/POST/PATCH/DELETE` | Active | Strict admin RBAC (`resolveApiSession(true)`), Zod validation, `admin_audit_logs` write. |
| `/api/mentor/*` (`flag`, `queue`, `resolve`, `upvote`) | `GET/POST` | Legacy | **Upgrade:** Archive/deprecate per self-paced `SCOPE-06` (remove unused routes or feature-flag strictly). |

* **BE-01** — All state-mutating submissions (`POST /api/dsa/submit`, `POST /api/aptitude/attempt`, `POST /api/career/mocks/[mockId]/submit`, `POST /api/projects/verify`) shall execute Zod schema validation, verify `auth.uid()` ownership, and derive timestamps, verdicts, mastery states, and next revision due dates strictly on the server.
* **BE-02** — Submission routes that call external services (Judge0 CE, GitHub API, R2, AI Worker) shall enforce explicit timeouts (`4s–8s`), return structured errors if durability fails, and support idempotent retries so double-clicks do not inflate `attempts_count`, duplicate mock attempts, or double-count streaks.
* **BE-03** — In local/Demo file persistence (`src/modules/*/store.ts`), concurrent writes (`saveDb()`) shall serialize via per-store write locks or unique temp-file naming with Windows-safe retry/fallback (`fs.writeFileSync` fallback when atomic `renameSync` encounters transient Windows `EPERM` locks).
* **BE-04** — Rate limiting (`15 runs/min` for code execution; `10 audits/hr` for GitHub capstone/role audits) shall use Upstash Redis REST in production with bounded in-memory sliding-window fallback.
* **BE-05** — API error responses shall return standardized JSON `{ error: string, issues?: ... }` with safe user-facing messages. Database errors, raw SQL messages, Judge0 internal tokens, and `SUPABASE_SERVICE_ROLE_KEY` shall never be serialized to browsers.
* **BE-06** — All Supabase table/RPC queries triggered on student routes shall verify graceful fallback behavior when optional columns or unseeded rows exist, avoiding null-dereference HTTP `500` responses.

### 12.2 Data entities and state

| Entity / Table(s) | Minimum Canonical Fields & State Lifecycle |
| --- | --- |
| **Identity (`profiles`, `student_profiles`)** | `id` (UUID PK), `full_name`, `email`, `role` (`student` \| `admin`), `is_active`, `target_role`, `skill_level`, `weekly_study_hours`, `daily_problem_target`, `daily_streak`, `last_solved_date`, `lesson_progress` (JSONB). |
| **Track 01 (`dsa_problems`, `user_dsa_progress`)** | `id`, `week_number` (1–12), `difficulty`, `is_core_120`, `is_top_100`, `sheet_sources`, `comparator_mode`, `function_name`, `signature_meta`, `test_cases`, `is_active`; user progress `status` (`unsolved` \| `solved_with_hint` \| `solved_independently` \| `needs_revision`), `hints_used`, `revision_stage` (`0..3`), `next_revision_due`, `saved_code_json`. |
| **Track 02 (`aptitude_questions`, `interview_puzzles`, `user_aptitude_progress`, `user_aptitude_attempts`, `user_aptitude_mocks`)** | `question_code`, `week_number` (1–8), `question_format` (`mcq` \| `fub` \| `di_set` \| `essay`), `target_time_sec`, `latest_quadrant`, `marked_for_pass2`, `sectional_scores`. |
| **Track 03 (`comm_prompts`, `comm_drills`, `user_comm_attempts`, `user_cefr_benchmarks`, `user_comm_sr_queue`)** | `prompt_code`, `framework` (`PREP` \| `STAR` \| `DIRECT`), `cefr_level` (`A1..B2`), `rule_tag`, `audio_url`, `four_pillar_scores`, `estimated_gse`, `consecutive_correct` (`0..2`). |
| **Track 04 (`core_cs_sql_schemas`, `core_cs_problems`, `user_core_cs_progress`)** | `domain` (`DBMS` \| `CN` \| `OS` \| `Git` \| `System Design` \| `OOPs`), `progression_level` (`Foundation` \| `Core` \| `Interview / Advanced`), `sandbox_type`, `validation_payload`, user `status` (`unsolved` \| `passed_with_hint` \| `mastered` \| `needs_revision`). |
| **Track 05 (`role_tracks`, `role_milestones`, `user_role_milestone_progress`, `user_role_capstone_submissions`)** | `track_id`, `role_slug`, `milestone_type`, `acceptance_checklist`, `verification_status` (`pending` \| `verified` \| `needs_fixes`), `audit_report`. |
| **Capstones & Career (`capstone_briefs`, `user_capstone_submissions`, `placement_mock_tests`, `user_mock_attempts`, `user_career_readiness`, `job_listings`, `user_job_applications`)** | `slug`, `status` (`in_progress` \| `audit_failed` \| `verified`), `min_completion_pct` (`75`), `deadline`, application `status` (`saved` \| `applied` \| `interviewing` \| `rejected` \| `offer`). |
| **Governance (`admin_audit_logs`)** | `actor_id`, `action`, `target_table`, `target_id`, `metadata`, `created_at`. |

* **DATA-01** — Migrations `001` through `014` (consolidated cleanly in `supabase/setup_all_schemas.sql` + `014_track04_six_pillars.sql` included) shall be idempotently runnable and synced with `scripts/seed-all-supabase.ts` (`npm run db:seed`). Wait: ensure `supabase/setup_all_schemas.sql` is the single canonical schema bundle matching `001`–`014` (`setup_all_schemas.sql` already includes `014` columns per commit `728d6cb`; verify parity in QA).
* **DATA-02** — Database writes scoped to students shall enforce `auth.uid() = user_id` via PostgreSQL RLS policies, with server-only privileged operations (`SUPABASE_SERVICE_ROLE_KEY`) isolated exclusively inside `src/lib/supabase/admin.ts`.
* **DATA-03** — Backup/restore procedures, local `.json` state exclusion from git (`.gitignore`), and zero-PII server log hygiene (never logging raw code submissions, JWTs, or user emails in telemetry) shall be documented and verified.

### 12.3 Security, sandboxing, files and administration

* **SEC-01 — Hidden Test Protection:** `isHidden: true` test inputs and expected outputs shall never be returned by `GET /api/problems`, `GET /api/problems/[id]`, or `POST /api/dsa/execute`. `POST /api/dsa/submit` shall pass results through `sanitizeSubmitExecutionResult()`, revealing only the first failing case index and pass/fail count without leaking hidden input/output strings.
* **SEC-02 — Untrusted Code Isolation:** All production execution of student C++, Java, Python, and JS code shall run inside isolated Judge0 CE Docker containers (`ALLOW_ENABLE_NETWORK=false`, `CPU_TIME_LIMIT=2`, `MEMORY_LIMIT=256000`, `MAX_PROCESSES_AND_OR_THREADS=60`, `X-Auth-Token` required). Production Next.js API nodes shall disable unsafe host-level `execFile` execution when `NODE_ENV === 'production'` and `JUDGE0_API_URL` is unconfigured (`503 Sandbox Required`), preventing host compromise.
* **SEC-03 — SSRF Defense on Repo & Deployment Auditors:** `parseGitHubUrl()` and `isSafePublicUrl()` shall reject non-`https` GitHub hosts, `localhost`, `127.0.0.1`, `::1`, `0.0.0.0`, `.local`, `10.*`, `192.168.*`, `169.254.*`, and `172.16–31.*` ranges prior to any outbound `fetch()`.
* **SEC-04 — Private Media & Certificate Validation:** Track 03 audio uploads shall enforce `audio/webm` / `audio/mp4` type restrictions, private bucket object keys (`comm-student-recordings/{userId}/{attemptId}.{ext}`), short-lived pre-signed `PUT` URLs, and zero public bucket ACLs. EF SET links shall pass strict hostname validation (`cert.efset.org`).
* **SEC-05 — Secrets Hygiene:** `.env.local`, `.env`, and `infra/.env` shall remain gitignored. Service-role keys, Judge0 auth tokens, R2 secrets, and `AI_WORKER_SHARED_SECRET` shall never carry `NEXT_PUBLIC_` prefixes.
* **SEC-06 — Rate Limiting & Admin Audit Integrity:** Execution endpoints (`/api/dsa/execute`, `/api/dsa/submit`, `/api/v1/core-cs/oops/submit`, `/api/career/mocks/[mockId]/submit`) and outbound audit endpoints (`/api/projects/verify`, `/api/v1/role-tracks/capstone/verify`) shall enforce per-user rate limits. Admin CMS writes shall require verified `admin` session claims and emit `admin_audit_logs`.

---

## 13. SEO, brand unification, migration & analytics

* **SEO-01** — Public routes (`/`, `/login`, `/signup`) shall export unified metadata (resolving brand name, accurate `240` DSA problem counts, OpenGraph/Twitter previews, canonical URLs, and `sitemap.xml` / `robots.txt`), while all authenticated `/dashboard`, `/tracks/*`, `/projects/*`, `/career/*`, `/profile`, and `/admin/*` routes shall set `robots: { index: false, follow: false }` so private student/admin workspaces are never indexed.
* **SEO-02** — Retired routes (`/onboarding`, `/api/onboarding/complete`) shall return clean redirects/404s without broken internal links on `/` or auth pages.
* **SEO-03** — Privacy-safe product analytics (when enabled) shall emit structured non-PII events only:

| Event | Safe Trigger / Allowed Properties |
| --- | --- |
| `track_problem_opened` | `track_id` (`01`..`05`), `week_number`, `difficulty`, `pattern_or_pillar` |
| `submission_evaluated` | `track_id`, `mode` (`run` \| `submit`), `language_or_dialect`, `verdict`, `hints_used` |
| `spaced_rep_completed` | `track_id`, `revision_stage`, `graduated` (boolean) |
| `capstone_audit_run` | `target_role`, `checks_passed_count`, `final_status` |
| `milestone_job_unlocked` | `mastery_pct`, `unlocked` (boolean) |
| `mock_submitted` | `mock_kind` (`placement` \| `aptitude` \| `versant`), `score_pct` |

* **ANA-01** — Analytics and server logs shall never capture `email`, `full_name`, source code, SQL queries, GitHub repo URLs, HR STAR drafts, or audio transcripts.

---

## 14. Performance and operations

* **NFR-01 — Core Web Vitals & Route Latency:** Public and student workspaces shall target **LCP <= 2.5s**, **INP <= 200ms**, and **CLS <= 0.1** at the 75th percentile in production (`next build` + `next start` / Vercel). Track 01 `/tracks/dsa` shall migrate initial curriculum & progress loading to Server Component props (matching Tracks 02–05) so first meaningful render does not wait on 3 sequential client API fetches.
* **NFR-02 — Build & Dev Velocity:** All imports across `src/lib/` and `src/modules/` shall remain extensionless for native Next.js 16 **Turbopack** compatibility (`npm run dev` and `npm run build` without `--webpack`), and shared layout/dashboard server loaders shall retain React `cache()` deduplication.
* **NFR-03 — Browser & Device QA Matrix:** QA shall verify current Chrome, Safari, Firefox, and Edge across `360px` mobile, tablet, and desktop widths in both Light and Dark themes, including keyboard-only Studio navigation, CodeMirror editing, SVG/Canvas interactions, and media recording permission flows.
* **NFR-04 — Production Sandbox Isolation & Monitoring:** Deployment shall separate staging and production Supabase projects, enforce `JUDGE0_AUTH_TOKEN` + HTTPS on the Ubuntu Judge0 CE VPS (`systemd.unified_cgroup_hierarchy=0`), and expose `/api/health?check=judge0` for uptime monitoring.
* **NFR-05 — Deterministic Automated Test Suite:** `npm run typecheck`, `npm test` (`100%` pass rate, `0` skipped, including fixing the Windows `saveDb()` `EPERM` rename race), and `npm run build` shall gate every PR merge into `main`.

---

## 15. Acceptance criteria

| ID | Pass Condition |
| --- | --- |
| **AC-01** | Brand identity (`CodeVerse` vs `PlacementPrep`) and catalog metrics (`240` DSA problems, `120` Aptitude, `27` Comm items, `60` Core CS across 6 pillars, `5` Role Tracks / `40` milestones) match consistently across `/`, `/login`, `/signup`, `/dashboard`, and `/career`. |
| **AC-02** | Zero references to retired onboarding/diagnostic flows remain in public CTAs, auth redirects, or active routes; `/onboarding` redirects cleanly to `/dashboard` (student) or `/admin/dashboard` (admin). |
| **AC-03** | Unauthenticated requests to all protected student/admin routes redirect to `/login?redirectTo=<safe_path>`; open redirects (`//evil.com`) and student-to-admin redirects are blocked. |
| **AC-04** | Supabase Auth signup, login, password reset, Google OAuth, expired-link handling (`email_link_expired`), and `profiles` + `student_profiles` auto-creation trigger operate end-to-end against live PostgreSQL. |
| **AC-05** | `setup_all_schemas.sql` + `npm run db:seed` populate all Supabase tables idempotently with zero schema cache `404` errors on `/api/progress`, `/tracks/*`, `/projects`, `/career`, or `/admin/*`. |
| **AC-06** | Track 01 `/tracks/dsa` hydrates from SSR + `dsa_problems`, exposes `Striver` / `NeetCode` / `RisingBrain` filters, runs in-app code via batched Judge0 CE (`C++`, `Java`, `Python`, `JS`), and preserves LeetCode practice links. |
| **AC-07** | Hidden DSA test cases (`isHidden: true`) are stripped from `GET /api/problems*` and `POST /api/dsa/execute`, and `POST /api/dsa/submit` sanitizes hidden payloads via `sanitizeSubmitExecutionResult()`. |
| **AC-08** | Spaced repetition engines trigger `3d → 7d → 21d` (Track 01), `3d → 7d → 14d` (Track 02/04), and 2-consecutive-pass `3d → 7d` (Track 03) transitions accurately, and permanent independent mastery never downgrades. |
| **AC-09** | Track 02 sectional simulators (`TCS NQT`, `Infosys`, `Accenture`) enforce timers, FUB numeric tolerances, and Infosys 250–350 word essay rubrics. |
| **AC-10** | Track 03 audio evaluation integrates cleanly with `AI_WORKER_URL` (`X-Worker-Secret`) and R2 presigned uploads when configured, and degrades cleanly without crashing when offline. |
| **AC-11** | Track 04 covers all 6 canonical pillars (`DBMS`, `CN`, `OS`, `Git`, `System Design`, `OOPs`), renders the 6-axis radar accurately, and executes SQL, Git DAG, and OOP verification against edge cases. |
| **AC-12** | Track 05 role tracks (`05A`–`05E`) and `/projects` GitHub + Live URL auditors block localhost/private-CIDR SSRF, leaked `.env` secrets, `<8` commits, short READMEs, and non-200 live URLs. |
| **AC-13** | `/api/career/jobs` strictly computes `Math.ceil(totalProblems * 0.75)` against live catalog size (`180 / 240`), redacting `company_name` and `apply_url` below 75% and excluding expired drives. |
| **AC-14** | Placement mocks (`/career/mock/[mockId]`) resolve DB problems cleanly via `getDsaProblemById(..., { includeHidden: true })` and persist attempt scorecards. |
| **AC-15** | `/admin/*` blocks non-admins (`403`), prevents admin self-suspension/self-demotion (`400`), validates bulk CMS schemas, and records every mutation in `admin_audit_logs`. |
| **AC-16** | Legacy `/api/execute` and `/api/mentor/*` routes are retired or consolidated cleanly with zero unguarded local `execFile` execution in production. |
| **AC-17** | `StudentLayout` and `AdminSidebar` keep `prefetch={false}`, React `cache()` deduplicates dashboard queries, and `/tracks/dsa` avoids redundant mount fetch waterfalls. |
| **AC-18** | All local JSON store writes (`saveDb()`) pass reliably on Windows without `EPERM` rename errors under sequential or rapid test runs. |
| **AC-19** | `npm run typecheck` (`0` errors), `npm test` (`100%` pass, `0` skipped), and `npm run build` (Turbopack, all routes clean) succeed after final changes. |
| **AC-20** | Responsive 360px/tablet/desktop QA, Light/Dark contrast, keyboard accessibility, and live `/api/health?check=judge0` staging smoke checks pass before launch. |

---

## 16. Work packages and required handoffs

| Work Package | Owner Role | Concrete Output & Dependency |
| --- | --- | --- |
| **WP-01 Database Activation & Seed Parity** | Backend / DB Lead | Execute `supabase/setup_all_schemas.sql` on target Supabase instance, verify `014_track04_six_pillars.sql` parity, and run `npm run db:seed`. |
| **WP-02 Brand, Copy & Metrics Unification** | Product / Frontend | Reconcile `CodeVerse` vs `PlacementPrep`, replace stale `"180+"` & `"Start Free Diagnostic"` copy, and unify dynamic total counts across `/` and `/career`. |
| **WP-03 Track 01 Hybrid Studio Restoration** | Frontend / Backend | Restore tabbed `Code & Test` (`CodeMirror`, `/api/dsa/execute`, `/api/dsa/submit`) inside `ProblemStudio.tsx` while keeping `Solve on LeetCode` and converting `/tracks/dsa` to SSR props. |
| **WP-04 Judge0 CE VPS & Prod Sandbox Guard** | DevOps / Backend | Provision Ubuntu VPS via `infra/setup-judge0-vps.sh`, configure `JUDGE0_API_URL` + `JUDGE0_AUTH_TOKEN`, enforce production sandbox guard (no host `execFile` in prod), retire `/api/execute`. |
| **WP-05 API Consolidation & Concurrency Hardening** | Backend | Consolidate `/api/progress` + `/api/dsa/progress`, retire/flag `/api/mentor/*`, migrate `career/mocks/[mockId]/submit` to `getDsaProblemById()`, and fix Windows `saveDb()` `EPERM` lock/fallback. |
| **WP-06 Track 03 AI Worker & Track 04 WASM SQL** | Full-Stack / AI | Wire `/api/v1/comm/attempts/audio` to `workers/ai-worker` + DB prompt lookup; wire browser `sql-sandbox.worker.ts` (PGlite/sql.js) into Track 04 `Tab3SqlArena.tsx`. |
| **WP-07 Security, Rate Limits & SEO Hardening** | Security / Backend | Connect Upstash Redis rate limiting across execution/audit routes, configure private R2 CORS, verify SSRF & hidden-test isolation, add `noindex` to authenticated groups + `robots.txt`/`sitemap.xml`. |
| **WP-08 QA & Release Readiness** | QA / Engineering | Fix `tests/dsa-planner.test.mjs` reliability, add E2E smoke tests for Auth + Tracks 01–05 + Capstones + Admin, verify mobile 360px/WCAG 2.2 AA, and sign off staging checks. |

---

## 17. Preimplementation inputs, blockers & publication approvals

Before moving this Upgrade Specification into full production rollout, the following explicit operational dependencies and sign-offs shall be resolved (none shall be masked by placeholder claims):

1. **Unapplied Live Database Schema & `setup_all_schemas.sql` Syntax Defect (Active Blocker):** `.env.local` points to live Supabase (`uttowechmdzlepmvemnv.supabase.co`), where `2` confirmed auth users exist, **but core tables (`profiles`, `dsa_problems`, `user_dsa_progress`, etc.) currently return `404`** because the schema and `npm run db:seed` have not been executed against the remote project yet. Furthermore, `supabase/setup_all_schemas.sql` line `14` currently contains a malformed PostgreSQL dollar-quote (`DO $ ... END $;` instead of `DO $$ ... END $$;`) which must be fixed before running in Supabase SQL Editor.
2. **External Worker Infrastructure Not Yet Provisioned:** `JUDGE0_API_URL`, `JUDGE0_AUTH_TOKEN`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `AI_WORKER_URL`, `AI_WORKER_SHARED_SECRET`, `R2_*`, and `GITHUB_READ_TOKEN` are currently unset in `.env.local` (and local Docker daemon is stopped).
3. **Existing Test Suite Defect Identified:** Running `npm test` on Windows currently reports `41/42` passing (`tests/dsa-planner.test.mjs:179` failed with `EPERM: operation not permitted, rename ... data\db.json.tmp -> data\db.json` inside `src/modules/dsa/store.ts`), which must be fixed in **WP-05**.
4. **Product Decisions Required Prior to WP-02 / WP-03:**
   * Confirm single canonical product name (`CodeVerse` vs `PlacementPrep`) and primary domain (`canonical`, `robots.txt`, `sitemap.xml`).
   * Confirm Track 01 target UX: **Hybrid In-App Judge0 IDE + LeetCode Link** vs **Pattern & External LeetCode Tracker only** (determines whether legacy execution routes are wired back into `ProblemStudio.tsx` or retired).
   * Confirm whether `/api/mentor/*` cohort endpoints should be permanently deleted (`SCOPE-06`) or kept behind an admin/v2 flag.
