# CodeVerse Repository Restructuring & Governance Plan

**Document Type:** Senior Project Manager — Technical File & Folder Restructuring Plan  
**Date:** 18 December 2026  
**Repository:** `satishpaidikondala/education` (`Next.js 16.5.1` App Router + Turbopack, `TypeScript`, `Supabase`, `Judge0 CE`)  
**Companion Architecture Specs:** [SRS_v3_Architecture_Upgrade.md](./SRS_v3_Architecture_Upgrade.md) · [ARCHITECTURE_UPGRADE_v4.md](./ARCHITECTURE_UPGRADE_v4.md)

---

## 1. Executive Summary & Audit Findings

A complete file-by-file inventory across `src/`, `tests/`, `scripts/`, `supabase/`, `infra/`, `workers/`, and root configuration files revealed a mostly clean modular layout (`app/`, `components/`, `lib/`, `modules/`, `shared/`, `workers/`), alongside **four structural drift anomalies** accumulated across earlier rapid milestones:

| ID | Anomaly Observed in Audit | Root Cause | Remediation |
| --- | --- | --- | --- |
| **STR-01** | **Split Client Hooks Folders** (`src/hooks/useAudioRecorder.ts` vs `src/lib/hooks/useStudioKeyboard.ts`) | `useStudioKeyboard` was added under `src/lib/hooks/` instead of the existing `src/hooks/` directory. | Consolidate all React hooks into `src/hooks/` and remove `src/lib/hooks/`. |
| **STR-02** | **Asymmetric Track Studio Directories** (`src/components/studio/{core-cs,role-tracks}` vs `src/components/tracks/{dsa,aptitude,comm}/studio-tabs`) | Tracks 01–03 nested `StudioModal` + `studio-tabs/` inside `components/tracks/<track>/`, while Tracks 04–05 split Workspace shells (`components/tracks/`) from Studio tabs (`components/studio/`). | Relocate Track 04 (`core-cs`) and Track 05 (`role-tracks`) studio modals and tabs into `src/components/tracks/<track>/studio-tabs/`, eliminating `src/components/studio/`. |
| **STR-03** | **Legacy Filename Drift** (`src/lib/validations/auth-onboarding.ts`) | Filename still carries retired `onboarding` suffix even though only `SignupForm.tsx` and `ResetPasswordForm.tsx` consume `signupSchema` / `passwordSchema`. | Rename to `src/lib/validations/auth.ts` and update auth form imports. |
| **STR-04** | **Orphan Root Config** (`drizzle.config.ts`) | Leftover Drizzle config referencing non-existent `./db/schema.ts` and uninstalled `drizzle-kit`; active DB layer uses `supabase/setup_all_schemas.sql`. | Remove `drizzle.config.ts` cleanly. |
| **STR-05** | **Unused Vite / Express Dependencies** (`package.json`) | Legacy `express`, `cors`, `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, and `concurrently` remained after completing Next.js 16 + `src/modules/dsa/app.ts` retirement. | Remove unused packages from `package.json` (`0` imports verified across `src/`, `tests/`, `scripts/`). |
| **STR-06** | **Dead Mentor Doubt Code** (`store.ts`, `supabaseStore.ts`, `shared/types.ts`) | Unused `MentorDoubtSnapshot`, `getMentorQueue`, `addMentorDoubt`, `resolveMentorDoubt`, `upvoteMentorDoubt`, and Supabase doubt helpers remained unreferenced after `/api/mentor/*` retirement. | Strip `~300` lines of unreachable mentor queue code and `flagged_doubts_count`. |
| **STR-07** | **Superseded Docs & Temp Leftovers** (`docs/`, `data/db.json.tmp`) | Dec 9 prototype docs (`ARCHITECTURE_BLUEPRINT.md`, `PROJECT_AUDIT_AND_UPGRADE_ROADMAP.md`) conflicted with v3/v4 specs, and `README.md` referenced old 180-problem / Vite setup. | Delete superseded Dec 9 docs + `data/db.json.tmp`; refresh `README.md` to v4 architecture. |
| **STR-08** | **Unused Auth Constants** (`src/lib/validations/auth.ts`) | Exported `SKILL_LEVELS`, `TARGET_ROLES`, and `GRADUATION_YEARS` had zero callers after onboarding retirement. | Keep only active `passwordSchema` and `signupSchema` inside `auth.ts`. |
| **STR-09** | **Obsolete `db/` Schema & Migration Folder** (`db/schema.ts`, `db/migrations/0001_initial_core.sql`) | Leftover Drizzle mirror + initial 6-module prototype SQL (`cohorts`, `curriculum_problems`) superseded by `supabase/migrations/001`–`014` and `supabase/setup_all_schemas.sql`. | Delete `db/` directory cleanly. |

---

## 2. Full File-by-File Architectural Map

Every active directory carries strict layer ownership and one-way dependency rules (`app` → `components` → `hooks` / `lib` → `modules` → `shared`):

| Layer Directory | Owner Scope | Allowed Imports | Key Verified Files |
| --- | --- | --- | --- |
| `src/app/(public)/` | Unauthenticated landing, auth forms, metadata | `components/landing`, `components/auth`, `lib/supabase` | `page.tsx`, `login/page.tsx`, `signup/page.tsx`, `reset-password/page.tsx`, `update-password/page.tsx` |
| `src/app/(student)/` | Authenticated Student Hub & Tracks 01–05 | `components/student`, `components/tracks/*`, `lib/queries/*` | `dashboard/page.tsx`, `tracks/{dsa,aptitude,communication,core-cs,[roleSlug]}/page.tsx`, `projects/`, `career/`, `profile/` |
| `src/app/(admin)/admin/` | Strict RBAC Admin Command Center & CMS | `components/admin`, `lib/admin/*` | `dashboard/`, `users/`, `curriculum/`, `curriculum/{core-cs,role-tracks}/`, `projects/`, `jobs/` |
| `src/app/api/` | Zod-validated Route Handlers (REST) | `lib/*`, `modules/*`, `shared/*` | `health/`, `curriculum/`, `problems/`, `progress/`, `dsa/{execute,submit,progress}/`, `aptitude/`, `v1/{comm,core-cs,role-tracks}/`, `projects/`, `career/`, `student/`, `admin/` |
| `src/components/shared/` | Cross-track domain-agnostic UI shells | `hooks/*`, `lucide-react` | `UnifiedStudioShell.tsx` |
| `src/components/tracks/` | Consistent 5-track workspaces & 4-tab studios (`dsa`, `aptitude`, `comm`, `core-cs`, `role-tracks`) | `components/shared`, `hooks/*`, `lib/*`, `modules/*/types`, `workers/*` | `<track>/*Workspace*.tsx`, `<track>/*Studio*.tsx`, `<track>/studio-tabs/*` |
| `src/components/{admin,auth,career,landing,projects,student,theme}/` | Feature-vertical UI modules | `hooks/*`, `lib/*`, `shared/*` | `StudentNavbar.tsx`, `SpacedRepetitionQueueCard.tsx`, `MultiTrackReadinessGrid.tsx`, `AdminSidebar.tsx`, etc. |
| `src/hooks/` | Unified React client hooks | React stdlib | `useAudioRecorder.ts`, `useStudioKeyboard.ts` |
| `src/lib/` | Pure domain engines, SSR queries, auth guards, validators, infra adapters | `modules/*/data`, `modules/*/store`, `shared/*` | `analytics/events.ts`, `auth/{demo-*,route-guard}.ts`, `fs/atomic-json.ts`, `queries/*`, `validations/{auth,admin-cms}.ts`, `judge0/*`, `github/*` |
| `src/modules/` | Static curriculum catalogs (`240` DSA, `120` Apt, `27` Comm, `60` Core CS, `40` Role milestones), state machines, local/Supabase stores | `lib/fs/atomic-json`, `shared/*` | `{dsa,aptitude,comm,core-cs,role-tracks,career,placement}/` |
| `src/workers/` & `workers/ai-worker/` | Browser Web Workers + external FastAPI speech service | `lib/core-cs/sql-engine` | `src/workers/sql-sandbox.worker.ts`, `workers/ai-worker/app/{main,schemas}.py` |
| `supabase/` & `scripts/` | Schema migrations (`001`–`014`, `setup_all_schemas.sql`) & idempotent seeders | `modules/*/data` | `setup_all_schemas.sql`, `seed-all-supabase.ts`, `seed-track02..05*.ts` |
| `tests/` | Automated Node `--test` contract & integration suite | `dist-server/*` | `13` test suites (`51` test cases) |

---

## 3. Exact File Restructuring Manifest (Before → After)

| Action | Previous Path | Target Path | Downstream Consumers Updated |
| --- | --- | --- | --- |
| **Move** | `src/lib/hooks/useStudioKeyboard.ts` | `src/hooks/useStudioKeyboard.ts` | `UnifiedStudioShell.tsx`, `DsaWorkspace.tsx` |
| **Move** | `src/components/studio/core-cs/CoreCsStudioModal.tsx` | `src/components/tracks/core-cs/CoreCsStudioModal.tsx` | `CoreCsWorkspaceShell.tsx` + relative `./studio-tabs/*` imports |
| **Move** | `src/components/studio/core-cs/CoreCsMarkdown.tsx` | `src/components/tracks/core-cs/studio-tabs/CoreCsMarkdown.tsx` | `CoreCsWorkspaceShell.tsx` |
| **Move** | `src/components/studio/core-cs/Tab1ConceptLmnCard.tsx` | `src/components/tracks/core-cs/studio-tabs/Tab1ConceptLmnCard.tsx` | `CoreCsStudioModal.tsx` |
| **Move** | `src/components/studio/core-cs/Tab2WalkthroughDiff.tsx` | `src/components/tracks/core-cs/studio-tabs/Tab2WalkthroughDiff.tsx` | `CoreCsStudioModal.tsx` |
| **Move** | `src/components/studio/core-cs/Tab3GitDagSandbox.tsx` | `src/components/tracks/core-cs/studio-tabs/Tab3GitDagSandbox.tsx` | `CoreCsStudioModal.tsx` |
| **Move** | `src/components/studio/core-cs/Tab3OopsEditor.tsx` | `src/components/tracks/core-cs/studio-tabs/Tab3OopsEditor.tsx` | `CoreCsStudioModal.tsx` |
| **Move** | `src/components/studio/core-cs/Tab3ScenarioDrill.tsx` | `src/components/tracks/core-cs/studio-tabs/Tab3ScenarioDrill.tsx` | `CoreCsStudioModal.tsx` |
| **Move** | `src/components/studio/core-cs/Tab3SqlArena.tsx` | `src/components/tracks/core-cs/studio-tabs/Tab3SqlArena.tsx` | `CoreCsStudioModal.tsx` + worker path `../../../../workers/sql-sandbox.worker.ts` |
| **Move** | `src/components/studio/core-cs/Tab4InterviewContext.tsx` | `src/components/tracks/core-cs/studio-tabs/Tab4InterviewContext.tsx` | `CoreCsStudioModal.tsx` |
| **Move** | `src/components/studio/role-tracks/RoleStudioModal.tsx` | `src/components/tracks/role-tracks/RoleStudioModal.tsx` | `RoleTrackWorkspaceShell.tsx` + relative `./studio-tabs/*` imports |
| **Move** | `src/components/studio/role-tracks/Tab1ArchitectureBlueprint.tsx` | `src/components/tracks/role-tracks/studio-tabs/Tab1ArchitectureBlueprint.tsx` | `RoleStudioModal.tsx` |
| **Move** | `src/components/studio/role-tracks/Tab2ProductionWalkthrough.tsx` | `src/components/tracks/role-tracks/studio-tabs/Tab2ProductionWalkthrough.tsx` | `RoleStudioModal.tsx` |
| **Move** | `src/components/studio/role-tracks/Tab3MilestoneAndRepoAuditor.tsx` | `src/components/tracks/role-tracks/studio-tabs/Tab3MilestoneAndRepoAuditor.tsx` | `RoleStudioModal.tsx` |
| **Move** | `src/components/studio/role-tracks/Tab4RecruiterGrillContext.tsx` | `src/components/tracks/role-tracks/studio-tabs/Tab4RecruiterGrillContext.tsx` | `RoleStudioModal.tsx` |
| **Rename** | `src/lib/validations/auth-onboarding.ts` | `src/lib/validations/auth.ts` | `SignupForm.tsx`, `ResetPasswordForm.tsx` |
| **Remove** | `drizzle.config.ts` | *(deleted — unused orphan)* | None (`drizzle-kit` not installed) |
| **Remove** | `db/` (`db/schema.ts`, `db/migrations/0001_initial_core.sql`) | *(deleted — obsolete prototype DB/Drizzle artifacts)* | Replaced by `supabase/migrations/001`–`014` & `setup_all_schemas.sql` |
| **Remove** | `docs/ARCHITECTURE_BLUEPRINT.md`, `docs/PROJECT_AUDIT_AND_UPGRADE_ROADMAP.md` | *(deleted — superseded Dec 9 docs)* | Replaced by `SRS_v3`, `ARCHITECTURE_UPGRADE_v4`, `OPERATIONS_RUNBOOK`, and this plan |
| **Remove** | `data/db.json.tmp` | *(deleted — stale temp artifact)* | Runtime uses `writeJsonAtomicSync()` |
| **Prune** | `package.json` (`express`, `cors`, `vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `concurrently`, `@types/express`, `@types/cors`) | *(pruned unused legacy deps)* | Zero callers across `src/`, `tests/`, `scripts/` |
| **Prune** | `store.ts`, `supabaseStore.ts`, `shared/types.ts`, `auth.ts` | *(dead mentor & onboarding exports removed)* | Zero callers across app & test suites |

---

## 4. Work Breakdown Structure (WBS), Risk Register & Governance

### 4.1 Execution Phases
1. **Phase A — Inventory & Dependency Tracing:** Map every import reference (`Select-String`) including deep relative Web Worker URLs (`import.meta.url` in `Tab3SqlArena.tsx`).
2. **Phase B — File Relocation & Directory Cleanup:** Move hooks, Track 04/05 studio trees, and auth validation schema; delete empty `src/components/studio/`, `src/lib/hooks/`, and orphan `drizzle.config.ts`.
3. **Phase C — Import Rewiring & Worker Path Adjustment:** Rewrite `@/` and relative `./` / `../` paths without modifying runtime behavior.
4. **Phase D — Automated Gate Verification:** Run `npm run typecheck`, `npm test`, and `npm run build` (Turbopack) to confirm zero broken imports or missing worker bundles.

### 4.2 Risk Register & Mitigations

| Risk | Severity | Probability | Mitigation |
| --- | --- | --- | --- |
| Broken Web Worker URL (`new URL(..., import.meta.url)`) after moving `Tab3SqlArena.tsx` one folder deeper | High | High if overlooked | Update path explicitly to `'../../../../workers/sql-sandbox.worker.ts'` and verify with `npm run build` (Turbopack static worker analysis). |
| Stale `@/components/studio/*` or `@/lib/hooks/*` references | Medium | Medium | Post-move global `Select-String` sweep + strict `tsc --noEmit`. |
| Windows file locks / Fast Refresh stale paths during dev server | Low | Medium | Keep `next dev` stopped or hard-refresh browser after directory restructuring. |

### 4.3 Definition of Done (DoD)
* Zero files remain in `src/components/studio/` or `src/lib/hooks/`.
* Zero imports across `src/` or `tests/` point to legacy paths (`components/studio`, `lib/hooks`, `auth-onboarding`).
* `npm run typecheck` (`0` errors), `npm test` (`51/51` pass, `0` skipped), and `npm run build` (`47/47` pages clean) succeed after the final move.
