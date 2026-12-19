# CodeVerse Platform Architecture & UI/UX Upgrade Specification

**Version 4.0 (Unified Shell, Cross-Track Command Center & Design System Refactor)** | **18 December 2026**  
**Baseline:** Next.js 16.5.1 (App Router + Turbopack), React 19, TypeScript, Tailwind CSS v4, Supabase PostgreSQL + Auth, Judge0 CE  
**Supersedes / Extends:** [SRS_v3_Architecture_Upgrade.md](./SRS_v3_Architecture_Upgrade.md)

---

## 1. Architectural Diagnosis & Motivation

Following completion of the SRS v3 hardening pass (`49/49` passing tests, clean Turbopack build, Judge0 hybrid execution, and RLS/rate-limit coverage), an architectural review of the frontend shells and server aggregators identified four structural friction points limiting SaaS polish and maintainability:

| Area | Pre-v4 Architectural Debt | v4 Target State |
| --- | --- | --- |
| **Studio Shell Duplication** | All five tracks (`ProblemStudio`, `AptitudeStudioModal`, `CommStudioModal`, `CoreCsStudioModal`, `RoleStudioModal`) duplicated separate full-screen headers, `< Prev / Next >` controls, `Back` buttons, and vertical tab strips. | Extract one composable **`UnifiedStudioShell`** (`src/components/shared/UnifiedStudioShell.tsx`) enforcing `role="dialog"`, `Escape` close, responsive left tab rail, prev/next controls, and native Dark/Light tokens across Tracks 01–05. |
| **Light-Only Studio Surface Drift** | Track 02–05 studio modals rendered Light-only `bg-[#F8FAFC] text-slate-900` containers depending on `globals.css` attribute overrides while Track 01 used explicit `dark:` classes. | Standardize explicit `bg-[#F8FAFC] dark:bg-[#090D16]` and `bg-white dark:bg-[#0F1624]` hierarchy directly inside shared UI shells and cards. |
| **Header Navigation Overload (`StudentNavbar`)** | Packed 8 horizontal links (`Dashboard`, `Track 01..05`, `Capstones`, `Career`) inside a scrollable bar alongside streak, target, theme toggle, and profile menu — crowding 1280px–1366px viewports and 360px mobile screens. | Replace with a crisp **4-group primary header**: `Dashboard`, **`Tracks ▾`** dropdown (Tracks 01–05 with descriptions), `Capstones`, `Career & Jobs`, plus a dedicated responsive mobile drawer (`< lg`). |
| **Single-Track `/dashboard` Blind Spot** | `/dashboard` previously hydrated and displayed only Track 01 (`DSA`) stats, heatmap, and 75% job milestone — hiding Track 02–05 progress and Today's Due Spaced-Repetition queue. | Extend `getStudentDashboardData()` to aggregate **Cross-Track Telemetry (Tracks 01–05)** and a unified **Today's Spaced-Repetition Due Queue** (`SpacedRepetitionQueueCard` + `MultiTrackReadinessGrid`) in parallel without extra latency. |

---

## 2. Target Clean Modular Architecture

CodeVerse v4 organizes application layers into strict dependency boundaries (`app` → `components` → `lib` → `modules` / `shared`):

```text
src/
├── app/                                # Thin Next.js App Router pages (SSR data + API route handlers)
│   ├── (public)/                       # /, /login, /signup, /reset-password, /update-password
│   ├── (student)/                      # Authenticated student shell (Dashboard, Tracks 01-05, Capstones, Career, Profile)
│   ├── (admin)/admin/                  # RBAC Admin Command Center + Content CMS
│   └── api/                            # Zod-validated REST route handlers (no UI imports)
├── components/
│   ├── shared/                         # Reusable v4 Design-System Primitives (UnifiedStudioShell)
│   ├── student/                        # StudentNavbar, DailyGoalBanner, SpacedRepetitionQueueCard, MultiTrackReadinessGrid
│   ├── tracks/ & studio/               # Domain-specific workspaces & 4-tab studio arenas plugged into UnifiedStudioShell
│   ├── landing/, auth/, admin/, career/, projects/, theme/
├── lib/
│   ├── queries/                        # React cache() SSR loaders & cross-track dashboard aggregators
│   ├── hooks/                          # Shared client hooks (useStudioKeyboard)
│   ├── analytics/, api/, aptitude/, auth/, career/, comm/, core-cs/, dsa/, fs/, github/, judge0/, role-tracks/, supabase/, validations/
├── modules/                            # Domain catalogs, pure scoring state machines & atomic JSON/Supabase stores
└── shared/                             # Canonical cross-tier TypeScript interfaces
```

### Dependency Rules
1. **`components/shared/*`** shall remain domain-agnostic (accepting React props/slots such as `navItems`, `headerBadges`, `headerActions`, and `children`) so Track 01–05 studios render consistently without circular imports.
2. **`lib/queries/student-dashboard.ts`** composes existing track aggregators (`getAptitudeWorkspaceData`, `getCommWorkspaceData`, `getCoreCsWorkspaceData`, `getRoleTracksDashboardSummary`) via `Promise.all` with `try/catch` graceful degradation so an unmigrated table or single module failure never breaks `/dashboard`.
3. **Pure Logic Extraction:** Pure cross-track aggregation helpers (`buildCrossTrackDueQueue()`, `buildMultiTrackCards()`) live as pure exported TypeScript functions so Node unit tests verify sorting, capping, and URL deep-linking deterministically without mocking Next.js cookies.

---

## 3. UI/UX Upgrade Specifications

### 3.1 `UnifiedStudioShell` (`UX4-01`)
All five curriculum track studios (`DSA`, `Aptitude`, `English Comm`, `Core CS`, `Role Labs`) shall render inside `UnifiedStudioShell`:
* **Viewport & Dialog Semantics:** `fixed inset-0 z-50 flex h-screen w-screen flex-col`, `role="dialog"`, `aria-modal="true"`, and `useStudioKeyboard({ onClose: onBack })`.
* **Consistent Header (`h-14` responsive):**
  * Left: `← Back` button, topic/week/module pill, title, and semantic status/difficulty badges.
  * Right: `< Prev` / `Next >` navigation pair plus custom track utility slots (`Reference Sheet`, `Formula Sheet`, `Pillar Handbook`, `Mark Solved`, `Solve on LeetCode`, etc.).
* **Adaptive Mode Switcher:**
  * Supports **header segmented tabs** (used cleanly by Track 01 Hybrid Studio: `Problem & Pattern` | `Code & Test`) or **vertical left tab rail** (`md:w-52` desktop rail / horizontal pill strip on `< md` mobile) used by Tracks 02–05.
* **Dual-Theme Surface Tokens:** Native `bg-[#F8FAFC] dark:bg-[#090D16]` outer frame, `bg-white dark:bg-[#0F1624]` header/rail surfaces, and `border-slate-200 dark:border-white/10`.

### 3.2 `StudentNavbar` v4 Navigation (`UX4-02`)
* **Desktop (`lg+`):** Displays 4 concise top-level controls: `Dashboard`, **`Tracks ▾`** dropdown popover listing all 5 tracks (`01 DSA`, `02 Aptitude`, `03 English`, `04 Core CS`, `05 Role Labs`) with icons and short descriptors, `Capstones`, and `Career & Jobs` (with live 75% lock badge).
* **Mobile (`< lg`):** Adds a clean Hamburger toggle button opening a slide-down mobile navigation menu containing all primary links, streak/daily target pills, and account actions — eliminating horizontal nav overflow at `360px` width.
* **Prefetch Guard:** All student navigation links retain `prefetch={false}` to avoid speculative `force-dynamic` middleware cascades.

### 3.3 Cross-Track Student Command Center `/dashboard` (`UX4-03`)
The `/dashboard` grid organizes daily execution around three high-signal tiers:
1. **Top Row:** `DailyGoalBanner` (personalized greeting, daily problem counter, streak badge, 1-click Resume CTA).
2. **Primary Analytics & Today's Action Row (3 Columns on `lg+`):**
   * `Track01MasteryCard`: Core (`120`) vs Stretch (`120`) breakdown and weakest DSA pattern CTA.
   * `SpacedRepetitionQueueCard`: Unified **Today's Due Review Queue** combining due spaced-repetition items across Track 01 (`3d/7d/21d`), Track 02 (`3d/7d/14d`), Track 03 (`+3d/+7d` rules), and Track 04 (`3d/7d/14d`), sorted oldest-due-first with direct studio deep-links (`/tracks/dsa?problemId=...`, `/tracks/aptitude?questionId=...`, etc.).
   * `PlacementMilestoneCard`: 75% (`180/240`) job board gate + verified capstone count + `ConsistencyHeatmap` (`84`-day IST grid).
3. **Bottom Row — `MultiTrackReadinessGrid`:** Dedicated 5-card overview across **Track 01 (DSA)**, **Track 02 (Aptitude)**, **Track 03 (English Comm)**, **Track 04 (Core CS)**, and **Track 05 (Role Labs)** showing live readiness %, due items, weak topic cues, and direct launch CTAs.

---

## 4. Verification & Acceptance Criteria

| ID | Verification Condition |
| --- | --- |
| **v4-AC-01** | `UnifiedStudioShell` powers all 5 Track Studios (`ProblemStudio`, `AptitudeStudioModal`, `CommStudioModal`, `CoreCsStudioModal`, `RoleStudioModal`) with working `Escape`, prev/next, and Light/Dark surface parity. |
| **v4-AC-02** | `StudentNavbar` provides desktop `Tracks ▾` dropdown + responsive `< lg` mobile menu with `prefetch={false}` and zero horizontal bar clipping at `360px` and `1280px`. |
| **v4-AC-03** | `/dashboard` renders `SpacedRepetitionQueueCard` (cross-track due queue with deep links) and `MultiTrackReadinessGrid` (all 5 Tracks) using parallel SSR aggregation with graceful null/unmigrated DB fallback. |
| **v4-AC-04** | Unit tests validate `buildCrossTrackDueQueue()` ordering/deep-links and `buildMultiTrackCards()` fallback telemetry cleanly. |
| **v4-AC-05** | `npm run typecheck`, `npm test` (`100%` pass, `0` skipped), and `npm run build` (Turbopack) pass with zero errors after final changes. |
