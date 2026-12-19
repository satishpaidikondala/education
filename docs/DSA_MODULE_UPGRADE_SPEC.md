# Module 01: DSA & Algorithmic Patterns — Functional & UI/UX Upgrade Specification

**Document ID:** `CODEVERSE-MOD-01-DSA-v5` | **19 December 2026**  
**Module Scope:** Data Structures & Algorithms (`240` Problems across `12` Pattern Topics: `120` Core + `120` Stretch, `100` Top Revision)  
**Target Standard:** Senior PM & Senior Software Architect Track-by-Track Upgrade (aligned with [SRS_v3_Architecture_Upgrade.md](./SRS_v3_Architecture_Upgrade.md) and [ARCHITECTURE_UPGRADE_v4.md](./ARCHITECTURE_UPGRADE_v4.md))

---

## 1. Track-by-Track Upgrade Master Sequence

To maintain clean engineering velocity, visual consistency, and zero regressions, the platform UI/UX and functional overhaul proceeds strictly **one module at a time**:

| Phase | Module | Upgrade Status | Primary Focus |
| --- | --- | --- | --- |
| **Phase 1** | **DSA & Algorithmic Patterns** (`/tracks/dsa`) | **Active (This Spec)** | Clean topic naming (zero `Track`/`Week`/`W01` clutter), Solid Cobalt Blue design tokens, 3-Approach Complexity & Code Ladder, 9-pattern Interactive Dry-Run Engine |
| **Phase 2** | **Aptitude & Reasoning** (`/tracks/aptitude`) | Queued Next | Clean topic labels, Dark/Light parity across calculators/scratchpads, speed-drill visualizers |
| **Phase 3** | **English & Communication** (`/tracks/communication`) | Queued | Clean speaking framework UI, waveform & transcript diff polish |
| **Phase 4** | **Core CS & SQL** (`/tracks/core-cs`) | Queued | Solid palette consistency, SQL table visualizer & Git DAG node polish |
| **Phase 5** | **Role Specializations** (`/tracks/[roleSlug]`) | Queued | Architecture blueprint diagram polish & milestone checklist clarity |

---

## 2. Clean Naming & Solid Color Standards (Senior PM Policy)

### 2.1 Removal of Boilerplate Labels (`DSA-UI-01`)
Student-facing surfaces shall present clean algorithmic domain language instead of calendar/numbering noise:
* **Workspace Title:** `DSA & Algorithmic Patterns` (replaces `"Track 01: 12-Week DSA Mastery"`).
* **Sidebar Topics:** `Topics` listing pure topic names (`Foundations, Hashing & Bits`, `Arrays & Two Pointers`, `Sliding Window & Strings`, etc.) — removing `"12-Week Topics"` and `"W01".."W12"` badges.
* **Studio Header:** Displays `{problem.title}`, `{Core | Stretch}`, `{problem.pattern_tag}`, and `{problem.difficulty}` — removing `"Week 01"` badges.
* **Concept Lessons Synthesis Item:** `Core Synthesis & Interview Focus` (replaces legacy `"Weekend Mentor Session Brief"`).
* **Global Navigation (`StudentNavbar` & `Dashboard`):** Displays clean module names (`DSA & Patterns`, `Aptitude & Reasoning`, `English & Communication`, `Core CS & SQL`, `Role Specializations`) without `"Track 01:"`..`"Track 05:"` prefixes.

### 2.2 Solid Color Design System (`DSA-UI-02`)
All gradient splashes (`bg-gradient-to-br`, `bg-gradient-to-r`) and mixed indigo/blue clashes in DSA are replaced by a **strict solid corporate palette**:

| Token Role | Light Mode Surface | Dark Mode Surface | Usage |
| --- | --- | --- | --- |
| **Canvas** | `#F8FAFC` | `#090D16` | Page and workspace backdrop |
| **Primary Card** | `#FFFFFF` (`border-slate-200`) | `#0F1624` (`border-white/10`) | Topic card, Problem cards, Studio panels, Dry-Run frame |
| **Sub-Surface / Code Well** | `#F8FAFC` (`border-slate-200`) | `#0B101B` (`border-white/10`) | Examples, trace logs, inactive step cells |
| **Primary Action & Active Accent** | `#2563EB` (`bg-blue-600`, `bg-blue-50`) | `#2563EB` / `#3B82F6` (`bg-blue-600`, `bg-blue-500/15`) | Primary buttons, active filters, Dry-Run active pointers |
| **Semantic Statuses** | Emerald `#059669` / Amber `#D97706` / Rose `#E11D48` | Emerald `#10B981` / Amber `#F59E0B` / Rose `#F43F5E` | `Solved` (`solved_independently`), `Revise` (`solved_with_hint` / `needs_revision`), `Hard` difficulty |

---

## 3. Functional Upgrades: Concepts, Dry-Runs & Consistency

### 3.1 Interactive Dry-Run Engine (`StateVisualizer.tsx`) (`DSA-FUNC-01`)
All `9` algorithmic pattern visualizers (`sliding_window_array`, `two_pointers_array`, `binary_search_bounds`, `linked_list_stack`, `recursion_tree`, `tree_traversal`, `heap_priority_queue`, `graph_bfs_dfs`, `dp_table`) shall provide:
1. **Dedicated Pattern-Accurate Step Sequences:** Explicit step traces for `two_pointers_array` (converging `L`/`R` sorted target lookup) and `heap_priority_queue` (K-th largest Min-Heap root eviction) rather than generic fallbacks.
2. **Full Playback & Inspection Controls:** `Reset`, `Previous Step`, `Play / Pause`, `Next Step`, clickable step indicator pills (`1..N`), and playback speed toggle (`1x` = `1400ms`, `1.5x` = `850ms`).
3. **Live Invariant & Pointer State Bar:** Displays active pointer indices, auxiliary structure state (`Queue`, `Stack`, `Min-Heap`, `Window Map`), and the exact decision rule executed on each step.
4. **Full Dual-Theme Parity:** Both Light and Dark themes render high-contrast SVG nodes/edges, array cells, grid frontiers, and DP cells cleanly.

### 3.2 Enhanced Concept Studio (`Tab1ProblemPattern.tsx`) (`DSA-FUNC-02`)
`Problem & Pattern` upgrades from a single intuition box into a complete structured concept workspace:
1. **Pattern Recognition Trigger Card:** Solid Blue-accented header highlighting `{problem.pattern_tag}` and `{problem.pattern_trigger}`.
2. **Problem Brief, Key Invariant & Worked Examples:** Clear input/output formatting with explanations and complexity constraints.
3. **Brute → Better → Optimal Approach Ladder:** Renders `problem.approaches` (`brute`, `better`, `optimal`) with explicit **Time Complexity**, **Space Complexity**, intuition summary, and tabbed **`Python` / `C++` / `Java`** reference code blocks.
4. **Interview Twists & Company Context:** Surfaces `problem.interview_followup`, `problem.interview_variations`, and `problem.company_tags`.
5. **Hybrid Action Bar:** Primary `"Open Code & Test Arena"` transition button paired cleanly with `"Solve on LeetCode"`, `"Mark Solved"`, and `"Revise Later"`.

---

## 4. Acceptance Criteria

| ID | Verification Condition |
| --- | --- |
| **DSA-AC-01** | Zero `"Track 01"`, `"Week 01"`, `"W01".."W12"`, or `"Weekend Mentor"` labels appear in student-facing DSA workspace, sidebar, Studio header, or StudentNavbar. |
| **DSA-AC-02** | Zero `bg-gradient-*` or `indigo-*` classes remain across `DsaWorkspace`, `RoadmapView`, `ProblemStudio`, `Tab1ProblemPattern`, `Tab2CodeTestArena`, and `StateVisualizer`. |
| **DSA-AC-03** | All 9 `VisualizerType` modes render multi-step interactive dry-runs (including dedicated `two_pointers_array` and `heap_priority_queue` sequences) with `1x / 1.5x` playback speed and full Light/Dark contrast. |
| **DSA-AC-04** | `Tab1ProblemPattern` renders the `Brute → Better → Optimal` complexity & language comparison ladder (`Python` / `C++` / `Java`), `interview_followup`, and `Open Code & Test Arena` CTA. |
| **DSA-AC-05** | `npm run typecheck`, `npm test`, and `npm run build` succeed with `0` errors and `100%` test pass rate after all upgrades. |
