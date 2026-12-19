# DSA Module (Track 01) — Software Requirements Specification & UI/UX Upgrade Plan

**Version:** 4.0 | **Date:** 19 December 2026  
**Target Scope:** CodeVerse — DSA & Algorithmic Patterns (`/tracks/dsa`)  
**Target Audience:** UX/UI Designers, Frontend Engineers, Backend / Judge0 Engineers, Curriculum Authors, QA Engineers  
**Product Manager:** Senior Technical PM Specification (Modeled on Prewise SRS v2.1 Rigor)  
**Primary Files Governed:** `src/components/tracks/dsa/*`, `src/components/shared/UnifiedStudioShell.tsx`, `src/lib/dsa/*`, `src/modules/dsa/*`

---

## 1. Purpose and Specification Conventions

This document shall serve as the authoritative design, UX/UI, architectural, content, and verification specification for upgrading the **DSA & Algorithmic Patterns** workspace (`/tracks/dsa`). It addresses concrete structural and visual defects observed in the current v3 build (`localhost:3000/tracks/dsa`) and defines the target **Split-Pane Workbench**, **High-Density Curriculum Explorer**, **Beginner Sorting Foundations**, **Algorithm-Synced Dry-Run Visualizer**, and **Judge0 Code Arena**.

- **"Shall"** denotes a mandatory requirement verified in Acceptance Criteria (`AC-01`..`AC-16`).
- **"Should"** denotes a strongly recommended implementation/UX choice.
- **Prescriptive Scope:** Current visual defects are diagnosed factually from the existing `/tracks/dsa` runtime; all target requirements define what **shall** be designed, refactored, and tested across Work Packages `WP-01` through `WP-06`.

---

## 2. Diagnostic Audit of Current UI/UX (Baseline Assessment)

Inspection of the current `/tracks/dsa` screens (`RoadmapView`, `ProblemStudio` Tab 1 `Problem & Pattern`, and Tab 2 `Code & Test`) surfaced **12 high-friction defects** explaining why the workspace feels crowded, repetitive, and visually tiring:

| Defect ID | Screen / Component | Observed Baseline Defect | Impact on Learner Experience |
| --- | --- | --- | --- |
| **AUD-01** | Curriculum Explorer (`DsaWorkspace.tsx`, `RoadmapView.tsx`) | Global navbar (`54px`) + Track Sub-Header + full-width amber `dbWarning` banner (`Supabase database tables are not initialized yet...`) + Filter toolbar + Topic Header card + Accordion card header consume **~290px** before row #1 (`Two Sum`). | Only 5–6 problems fit above the fold on 1080p screens; page feels heavy and cramped. |
| **AUD-02** | Curriculum Row Cards (`RoadmapView.tsx`) | Every problem renders as an oversized `rounded-2xl` double-nested card with 3 separate action controls (`Code`, `Learn & Solve →`, `LeetCode ↗`) plus Pattern pill, Time pill, Difficulty pill, and 1-line trigger. | Scanning 20 rows feels noisy (60+ buttons per topic); hierarchy between primary and secondary actions collapses. |
| **AUD-03** | Beginner Progression (`curriculum.ts`, `problems_w1_w4.ts`) | Topic 1 jumps immediately into `Two Sum`, `Single Number`, and `Contains Duplicate` without a beginner **Sorting Algorithms & Foundations** sequence (`Selection`, `Bubble`, `Insertion`, `Merge`, `Quick`) with pass-by-pass visualizers. | First-time students lack foundational loop-invariant & sorting mechanics before tackling hashing/two-pointer questions. |
| **AUD-04** | Studio Header Redundancy (`ProblemStudio.tsx`, `Tab1ProblemPattern.tsx`) | Top bar displays `Problem & Pattern | Code & Test` segmented tabs **and** a separate solid-blue `</> Code & Test` button (`~150px` right). `Tab1ProblemPattern` also renders `Try in Code Arena` under Examples **and** `Open Code & Test Arena` + `Mark Solved` + `Revise Later` + `Solve on LeetCode` at bottom right. | **3x duplicated CTAs** on a single screen confuse navigation and waste vertical space. |
| **AUD-05** | Buried Teaching Content (`Tab1ProblemPattern.tsx`) | `Pattern Recognition Trigger` full-width banner + `1. Problem Statement` + `2. Worked Examples` + `Dry-Run Visualizer` + `Evolution Ladder` fill 100% of the initial viewport. **`3. Approach & Algorithm Ladder` (Mental Model, Numbered Steps, Multi-Language Code, Complexity Proof)** sits **off-screen below the fold**. | Students opening "Problem & Pattern" cannot read the Approach, Algorithm, or Complexity without excessive scrolling. |
| **AUD-06** | Broken Study-vs-Code Split (`ProblemStudio.tsx`) | `Problem & Pattern` and `Code & Test` are isolated full-screen tabs that duplicate `Problem Statement`, `Examples`, and `Constraints` inside `Tab2CodeTestArena`. | Learners cannot inspect the Algorithm Steps or Dry-Run Visualizer side-by-side while writing code in the editor. |
| **AUD-07** | Wasted Editor & Cramped Brief (`Tab2CodeTestArena.tsx`) | `3-Level Hint Ladder` and `Personal Notes & Error Tag` permanently occupy ~60% of the left column in `Code & Test`, squeezing `Examples/Constraints`, while ~45% of the right-hand `CodeMirror` editor renders as empty dark background. | Reading examples/constraints feels tight while nearly half the code pane sits idle. |
| **AUD-08** | Missing Arena Power Tools (`Tab2CodeTestArena.tsx`) | Console lacks **Custom Testcase** editing, side-by-side `Expected` vs `Actual` inline diffing, quick **"Load Optimal/Brute"** reference peek, resizable editor/console divider, and keyboard run shortcuts (`Ctrl+Enter`). | Debugging edge cases takes extra steps compared to modern coding arenas. |
| **AUD-09** | Surface & Color Fatigue (`Tab1ProblemPattern.tsx`, `RoadmapView.tsx`) | Simultaneous `bg-blue-50`, `bg-emerald-50` (`Core Intuition` inside `Problem Statement`), `bg-amber-50` (`Hint Ladder`), and `bg-slate-50` inside `rounded-2xl` cards fracture visual calm. | Pages lack clean typographic hierarchy; color ceases to signal semantic meaning cleanly. |
| **AUD-10** | Duplicated Step Strips (`Tab1ProblemPattern.tsx` vs `StateVisualizer.tsx`) | Numbered `algorithmSteps` render once in the left card and a second time inside `StateVisualizer`'s `Synchronized Algorithm Trace` box. | Redundant reading text inflates card height. |
| **AUD-11** | Visualizer Coverage Gap (`visualizer-frames.ts`) | Dynamic real-input parsers cover Hashing, XOR, Intervals, DNF/Stock/Kadane, Trees, Grids, Recursion, and DP, yet sorting passes, Stack/Queue push-pop traces, Heap sift traces, and Sliding Window shrinking remain incomplete or generic on several Core problems. | Dry-runs on non-array topics sometimes feel disconnected from the active algorithm step. |
| **AUD-12** | Reference Code & Editorial Depth Gap (`optimal-solutions.ts`, `editorials.ts`) | Only `42 / 240` problems currently include full 4-language (`Python`, `JS`, `C++`, `Java`) optimal code and `31 / 240` include full 8-section editorials (`Topic 9: Graphs` has `0` editorials). | Switching to `C++` / `Java` or opening `Optimal` still hits *"Conceptual tier — no reference code"* on the majority of problems. |

---

## 3. Product Scope and Positioning

- **SCOPE-01 — Self-Contained Mastery Workspace:** `/tracks/dsa` shall operate as a self-contained **learn -> visualize -> code -> verify -> review** platform with zero dependency on external websites to understand concepts or validate code.
- **SCOPE-02 — Clean Brand & Neutral Nomenclature:** All UI filters, problem IDs (`dsa-fnd-*`..`dsa-adv-*`), cheat sheet IDs (`foundations`, `core-patterns`, `advanced-dp-graphs`), and descriptions shall use native CodeVerse terminology (`Foundations`, `Core 120`, `Top 100 Revision`, `Stretch`, `Core Focus`). Zero third-party sheet names (`Striver`, `NeetCode`, `RisingBrain`) or week-number prefixes (`Week 1`) shall appear in student-facing UI.
- **SCOPE-03 — Preserved Reference Links:** External problem reference links (`LeetCode`) **shall remain accessible** strictly as a subtle, secondary utility link (never as the primary blue CTA, and never duplicated across both header and footer).
- **SCOPE-04 — Spaced Repetition Discipline:** Independent (`0`-hint) vs hint-assisted (`>= 1` hint) grading shall schedule `3d -> 7d -> 21d` reviews transparently without nagging overlays.
- **SCOPE-05 — Scope Exclusions:** Live classes, cohort chat, mentor escalation queues (`Ask Mentor`, `Mentor Issues`), billing/paywall gates, and mock social leaderboards are permanently excluded from `/tracks/dsa`.

---

## 4. Information Architecture & Workspace Routes

| Route / View Mode | Allowed Role | Layout Archetype | Core Responsibility |
| --- | --- | --- | --- |
| `/tracks/dsa` | `student` (`admin` previewable) | **2-Zone Explorer** (`240px` Borderless Sidebar + Fluid Curriculum List) | Browse Topics by Phase, filter globally, read Concept Primers & Reference Sheets, launch Studio. |
| `/tracks/dsa?topic=N` | `student` | **Topic Detail View** | Pre-select topic `N` (`1..12` + sub-modules) without page reload. |
| `/tracks/dsa?filter=unsolved` \| `revision` | `student` | **Global Queue View** | Cross-topic filter directly into Unsolved or Due Spaced-Repetition items. |
| `/tracks/dsa?problem=<id>&tab=<tab>` | `student` | **Unified Split-Pane Studio** (`fixed inset-0 z-50`) | Full-screen Split-Pane Workbench combining Study/Visualizer/Solutions/Notes (left) with Live Code/Test Arena (right). |

- **IA-01 — Single-Shell Deep-Linking:** Selecting a problem, switching Studio sub-tabs (`problem`, `editorial`, `solutions`, `notes`), or opening the Reference Sheet drawer **should** preserve URL/back-navigation semantics (`Escape` closes drawer first, then Studio).
- **IA-02 — Non-Blocking Environment Sync Status:** Database initialization/sync state shall be surfaced via a quiet status pill (`Local Demo` / `Synced`) with an on-click popover rather than a permanent warning banner pushing page content down.

---

## 5. Curriculum Explorer (`/tracks/dsa`) Requirements

### 5.1 Above-the-Fold Hierarchy (`PAGE-01`..`PAGE-04`)

- **PAGE-01 — Compact Workspace Header (`<= 52px`):** Replace the current redundant sub-header + amber banner with one slim bar containing: Sidebar Collapse Toggle | Workspace Title (`DSA Curriculum`) | Inline Mastery Bar (`0 / 240 • 0%`) | Sync Status Pill | `Reference Sheet` button. Row #1 of the active topic **shall** appear within `<= 190px` of the top of the viewport (`>= 10` visible rows on `1080p`).
- **PAGE-02 — Single-Row Global Command Strip:** Consolidate search and filters into one crisp row (`gap-2`, zero multi-line wrapping at `>= 1024px`):
  1. Expanded Search Input (`flex-1`, `/` keyboard focus shortcut, clear `×` button) searching title, pattern, and companies.
  2. Status Segmented Control: `All | Unsolved | Due (N)`.
  3. Level Select/Toggle: `All Levels | Easy | Medium | Hard`.
  4. Collection Toggle: `Core 120 | Top 100 | Stretch` (compact dropdown or segmented pill).
  5. Contextual `Reset` button (visible only when a filter is active).
- **PAGE-03 — Beginner & Sorting Progression in Sidebar (`CONT-01`):** Restructure the sidebar phases to guide complete beginners smoothly from fundamentals -> sorting -> linear structures -> optimization:
  1. **Phase 1 — Foundations & Sorting:**
     - Complexity, Maths & Hashing (`Foundations`)
     - Sorting Mechanics (`Selection Sort`, `Bubble Sort`, `Insertion Sort`, `Merge Sort`, `Quick Sort` — interactive Concept Primers + pass-by-pass dry runs integrated into Topic 1/2 progression)
     - Arrays & Two Pointers
     - Sliding Window & Strings
     - Binary Search Mastery
  2. **Phase 2 — Linear Structures, Recursion & Greedy:**
     - Linked Lists, Stacks & Queues
     - Recursion & Backtracking
     - Binary Trees & BSTs
     - Heaps & Greedy Algorithms
  3. **Phase 3 — Graphs, Dynamic Programming & Tries:**
     - Graphs — Traversals & Topo Sort
     - Graphs — Shortest Path & DSU
     - Dynamic Programming (1D & 2D)
     - Tries, Intervals & Mixed Revision
- **PAGE-04 — Stage Accordions (`Core Essentials` / `Stretch Mastery`):** Keep Stage Accordions collapsed/expanded cleanly with `solved / total` counts and estimated total time (`~1h 40m`), removing nested borders where redundant.

### 5.2 High-Density Problem Rows (`PAGE-05`..`PAGE-08`)

- **PAGE-05 — Table-Like Row Precision:** Inside the active Topic card, render problems as crisp hairline-divided rows (`border-b border-slate-100 hover:bg-blue-50/40`, `px-4 py-2.5`) rather than individual floating `rounded-2xl` cards inside a card.
- **PAGE-06 — Aligned Scan Columns (Desktop `>= 768px`):** Every row **shall** align visually into 5 predictable columns so eyes scan vertically without jumping horizontally:
  1. **Status Toggle (`28px`):** `Circle` (`Todo`), `RotateCcw` amber (`Revise`), `CheckCircle2` emerald (`Solved`). Clicking toggles status cleanly with optimistic rollback.
  2. **Title & Pattern Line (`flex-1 min-w-0`):** Problem Title (`font-semibold`) + Pattern Tag (`#2563EB` soft pill) + inline `Concept Primer` badge if linked, with optional subtle pattern trigger subtitle on hover/expanded state or `line-clamp-1` secondary line.
  3. **Metadata Slot (`120px` right-aligned):** Estimated minutes (`10m` / `15m` / `25m`) + Company tag summary (`+3 companies` tooltip or clean muted tag) + `Difficulty` pill (`Easy` / `Medium` / `Hard`).
  4. **Primary Action (`116px`):** Single solid-blue button **`Solve →`** (opens Unified Split Studio; shows `Re-solve →` when `needs_revision`).
  5. **Secondary Utility (`32px`):** Subtle external reference icon button (`ExternalLink` linking to LeetCode with `aria-label="Open on LeetCode"` and `rel="noopener noreferrer"`). Zero third redundant button per row.
- **PAGE-07 — Mobile Stack (`360px`):** Below `768px`, columns `3` and `4` wrap onto a compact second row under the title with `>= 44px` touch targets and zero horizontal scroll.
- **PAGE-08 — Concept Primers Drawer/Tab:** Topic `Concept Primers` tab (`0/2`, `0/3` with Sorting included) shall present `Invariants`, `Edge-Case Traps`, **Interactive Visual Primer**, runnable `Template Code`, and `1-Click Practice Bridge` linking directly into the Topic's Core #1 problem.

---

## 6. Unified Problem Studio Architecture (`STUDIO-01`..`STUDIO-08`)

Replace the split **Tab 1 vs Tab 2 modal design** with a cohesive **LeetCode / TUF-grade Split-Pane Workbench**:

### 6.1 Single Unified Header (`STUDIO-01`..`STUDIO-03`)

- **STUDIO-01 — Height & Density (`48px`):** Top bar holds strictly:
  - **Left:** `← Topics` back button | `<` `>` Prev/Next problem stepper | Problem Title | `Core`/`Stretch` subtle pill | `Pattern` pill | `Difficulty` pill.
  - **Right (Single Non-Duplicated Utility Group):** `Mark Solved` toggle | `Bookmark` toggle | `Ref Sheet` button | `LeetCode ↗` icon link.
- **STUDIO-02 — Zero Duplicated CTAs:** Remove the second `Code & Test` button in the header, remove the bottom-right `Practice & Mastery Check` card, and remove inline `Try in Code Arena` banners inside `Problem` (because the live Code Arena is **already visible side-by-side** in the Right Pane!).
- **STUDIO-03 — Single-Source Language Preference (`preferredLang`):** Selecting `Python / JavaScript / C++ / Java` in **either** `Editorial/Solutions` or the `Code Editor` synchronizes across the Studio and persists to the user's profile/draft preference.

### 6.2 Resizable Two-Pane Layout (`STUDIO-04`..`STUDIO-08`)

On desktop (`>= 1024px`), the Studio canvas splits into two independently scrollable panes (`calc(100vh - 48px)`) separated by a draggable vertical handle (default **`46%` Left Study Pane / `54%` Right Arena & Visualizer Pane**; collapses to clean top tabs on `< 1024px`):

- **STUDIO-04 — Left Pane Navigation (4 Clean Tabs, Zero Clutter):**
  1. **`Description` (Default):**
     - Concise Problem Statement (clean `#FFFFFF` / `#0F1624` surface, `14px` body `leading-relaxed`).
     - **Active Recall Trigger Strip (Collapsible Inline Chip, NOT a 90px banner):** Compact inline `"Pattern Cue (Click to reveal)"` toggle revealing `pattern_tag` + `pattern_trigger` + `Core Intuition & Invariant`.
     - **Worked Examples:** Clean numbered cards (`Example 1`, `Example 2`) with `Input`, `Output`, and `Why` explanation.
     - **Constraints & Complexity Budget:** Monospace constraints + `10^8 ops` TLE insight badge (`At N <= 10^4: Brute O(N^2) risks borderline budget -> target O(N)`).
     - **Interview Follow-Up & Evolution Ladder:** Compact expandable card at bottom showing Company tags, Follow-up variations, and `Easy -> Medium -> Hard` family chain links.
  2. **`Learn & Dry Run` (Merged Narrative + Synchronized Steps):**
     - Tier Switcher (`Brute Force | Better | Optimal`) cleanly inside one header row.
     - **Approach Mental Model** (concise prose explaining data structure split & loop invariant).
     - **Clickable Step-by-Step Algorithm (`Step 1` .. `Step N`):** Clicking any numbered step immediately jumps the **Right Pane's Dry-Run Visualizer** to that matching step (`algoStepIndex`)! No duplicate list of steps inside the visualizer footer!
     - **Complexity Proof Grid (2 Cards):** `Time Complexity` (operation-count proof) and `Space Complexity` (auxiliary memory breakdown).
     - **Concept FAQs & Counterexamples:** Expandable Q&A accordions testing edge cases (`stability`, `already sorted`, `duplicates`, `overflow`).
  3. **`Solutions` (Clean Reference Code):**
     - Tier Selector (`Brute Force | Better | Optimal`) + Language Tabs (`Python | JavaScript | C++ | Java`).
     - Syntax-highlighted read-only code block with line-by-line *"Why"* comments + **`Copy`** button + **`Load into Editor`** button (prompts confirmation if editor is dirty).
  4. **`Hints & Notes` (`Hints (0/3)` + Scratchpad):**
     - Houses the **3-Level Progressive Hint Ladder** (with clear 3d/7d/21d review indicator), **Mistake Error Tags** (`Wrong Logic`, `Edge Case`, `TLE`, `Off-by-One`, `Syntax/API`), and auto-saving **Personal Notes** textarea — completely freeing the `Description` and `Code` views from permanent hint/note clutter.

- **STUDIO-05 — Right Pane Mode Switch (`Code Arena` ↔ `Visual Dry-Run`):**
  - Default mode: **Live Code Arena** (`CodeMirror` + Test Console).
  - Switching Left Tab to `Learn & Dry Run` (or clicking **`Dry-Run Visualizer`** toggle in the Right Pane top bar) switches or splits the Right Pane to display the **Interactive `StateVisualizer`** pinned visibly beside the `Approach` and `Algorithm Steps` as the user reads!
  - Users can toggle between **`Code & Test`** and **`Dry-Run Visualizer`** at any time without losing code or step state.

---

## 7. Code & Test Arena (`ARENA-01`..`ARENA-06`)

- **ARENA-01 — Balanced Editor / Console Split:** Right pane uses flex split `~60%` Editor (`min-h-[300px]`) and `~40%` Bottom Test Deck (`min-h-[200px]`) with a toggleable `Maximize Editor` / `Maximize Console` button so neither sits as an awkward empty void.
- **ARENA-02 — Clean Language & Timer Bar:** `[Python 3 | JavaScript | C++ 17 | Java]` + `[Dry-Run Preview]` pill + Elapsed Timer (`00:14`) + Draft Sync Badge (`Saved`) + 2-Step `Reset` button.
- **ARENA-03 — Three-Tab Test Deck:** Replace the 2-tab console footer with:
  1. **`Testcases` (`Case 1`, `Case 2`, `+ Custom`):** Selectable sample cases plus an editable **Custom Input** mode that executes against `executeCode` cleanly.
  2. **`Test Result` (`Console Output`):** Shows `Accepted / Wrong Answer / Runtime Error / TLE`, engine badge (`Judge0 CE` / `Local Sandbox`), runtime (`ms`), and **side-by-side Input / Expected / Actual diff** highlighting mismatches cleanly (`red` vs `green`). Hidden cases retain pass/fail feedback with redacted values.
- **ARENA-04 — Keyboard Shortcuts:** Support `Ctrl/Cmd + Enter` -> `Run Sample` and `Ctrl/Cmd + Shift + Enter` -> `Submit`, displayed subtly in button tooltips.
- **ARENA-05 — Draft Safety:** Maintain scoped `localStorage` draft backup (`dsa_code_draft_v1:<userId>:<problemId>:<lang>`) synced debounced (`900ms`) to `/api/dsa/progress`, never overwriting dirty local edits on background revalidation.
- **ARENA-06 — Post-Submit Progression Feedback:** On `Accepted` Submit, display an unobtrusive inline banner inside `Test Result`: `"Passed all X/X cases • Next: <Next Problem in Topic>"` or `"Review scheduled in 3 days (hint used)"`.

---

## 8. Dry-Run Visualizer v3 (`VIS-01`..`VIS-05`)

- **VIS-01 — Eliminate Redundant Step Duplication:** Remove the duplicate `Synchronized Algorithm Trace` list inside `StateVisualizer.tsx` whenever `Tab1`/`Learn & Dry Run` displays clickable steps alongside the visualizer; keep a compact single active step indicator badge (`Step 2/6 — Matching Algorithm Step #3`) inside the visualizer frame instead.
- **VIS-02 — Sorting & Partition Visual Semantics:** Add dedicated real-input dry runs in `visualizer-frames.ts` for core sorting mechanics (`Selection Sort`, `Bubble Sort`, `Insertion Sort`, `Merge Sort` split/merge, `Quick Sort` Lomuto partition) rendering:
  - Distinct region colors (`sorted_prefix` teal, `pivot` amber, `active` blue, `window` sky, `match` emerald, `muted` dimmed).
  - Pixel-aligned **Swap / Comparison Arc** (`comparisonArc`) below cells (`swap(0, 4)` in amber; `compare(i, min)` in blue dashed).
- **VIS-03 — Complete Pattern Coverage Across All 12 Topics:** Every `visualizer_type` (`two_pointers_array`, `sliding_window`, `binary_search`, `hashing_map`, `bit_xor`, `stack_queue`, `linked_list`, `tree_traversal`, `heap_priority_queue`, `intervals_sweep`, `graph_bfs_dfs`, `recursion_tree`, `dp_table`) **shall** parse `examples[0]` cleanly (falling back gracefully to a labeled `Pattern Model Trace` only when input structure cannot be parsed).
- **VIS-04 — Controls & Playback:** Support `Prev`, `Play / Pause` (`1.4s` interval with speed toggle `0.75x | 1x | 1.5x`), `Next`, `Reset`, and scrubbing by clicking any step dot or Algorithm Step row.
- **VIS-05 — Compact Legend & Variable Watch:** Keep legend (`4` swatches max) and scalar watch chips (`low=0`, `mid=2`, `high=5`, `best=6`) single-row and crisp.

---

## 9. User Flows (`UF-01`..`UF-06`)

| Flow ID | Journey Name | Required Main Path | Alternate / Error Behavior |
| --- | --- | --- | --- |
| **UF-01** | **Browse & Filter Curriculum** | `/tracks/dsa` -> Select Phase Topic (or enter Search / Toggle `Unsolved`, `Due`, `Difficulty`, `Core 120`, `Top 100`) -> Scannable list updates instantaneously -> Click `Solve →`. | Zero matches shows empty-state card with 1-click `Reset Filters`; switching topics clears global search cleanly. |
| **UF-02** | **Learn Before Coding** | Open Studio -> Read `Description` + `Worked Examples` -> Optionally click `Reveal Pattern Cue` -> Switch to `Learn & Dry Run` -> Click `Step 1..N` while stepping `StateVisualizer` -> Read `Complexity` & `FAQs`. | Unsolved problems default `Pattern Cue` and `Reference Code` to hidden (Active Recall); solved problems default them open. |
| **UF-03** | **Code, Test & Submit** | Write code in Right Pane (`CodeMirror`) -> `Run Sample` (`Ctrl+Enter`) -> Inspect `Test Result` `Input / Expected / Actual` -> Fix edge cases -> `Submit` (`Ctrl+Shift+Enter`) -> `Accepted` updates mastery + streak + spaced repetition. | Compile error or hidden test failure highlights exact line/case without losing editor code; rate-limit (`429`) surfaces retry countdown cleanly. |
| **UF-04** | **Hint-Assisted Solve -> Revision** | Stuck learner opens `Hints & Notes` tab -> Unlocks Hint 1 (`-> 2 -> 3`) -> Passes `Submit` -> Engine grades `solved_with_hint`, sets `next_revision_due = +3d` (`-> +7d -> +21d`), increments `Due` badge. | Later independent pass (`hints_used = 0` on re-attempt or manual review toggle) graduates problem to `solved_independently`. |
| **UF-05** | **Status Toggle & Persistence** | Click row status circle or Studio `Mark Solved` / `Bookmark` -> Optimistic UI update immediately -> `POST /api/progress` persists to Supabase or local demo store. | Failed API call rolls back optimistic state safely, shows concise toast/inline notice, and **never** throws an unhandled promise rejection. |
| **UF-06** | **Concept Primer -> Practice Bridge** | Open Topic `Concept Primers` tab -> Read Invariants & Edge Traps -> Mark `Concept Understood` -> Click `Open Practice Problem →` -> Launches Studio directly on linked problem. | Works seamlessly in both local demo and Supabase-authenticated modes with `localStorage` fallback. |

---

## 10. Component States, Responsive & Accessibility Requirements (`UX-01`..`UX-05`)

| Component | Required Interactive & Edge States |
| --- | --- |
| **Curriculum Row** | `unsolved` / `solved_independently` / `solved_with_hint` / `needs_revision` / `hover` / `saving` / `optimistic-rollback` |
| **Studio Split Pane** | `desktop-split` (`46/54` resizable) / `visualizer-pinned` / `mobile-stacked-tabs` (`Description \| Learn \| Solutions \| Code \| Hints`) |
| **Code Editor & Runner** | `idle` / `dirty-unsaved` / `saving-draft` / `draft-saved` / `running-sample` / `submitting` / `accepted` / `wrong-answer` / `compile-error` / `tle` / `rate-limited` |
| **Solutions Viewer** | `code-hidden-guard` / `code-revealed` / `copied` / `missing-tier-conceptual-note` |
| **Sync Status Indicator** | `cloud-synced` / `local-demo` / `tables-uninitialized-tooltip` / `save-error-retry` |

- **UX-01 — Responsive Breakpoints:** Full parity across `360px` mobile (single-column, stacked Studio tabs, horizontal-scroll tables), `768px` tablet (collapsible topic drawer), and `1280px–1560px` desktop (split workbench). Zero horizontal overflow.
- **UX-02 — WCAG 2.2 AA Contrast & Focus:** All text, badges, borders, and focus rings (`focus-visible:ring-2 focus-visible:ring-blue-500`) shall pass `>= 4.5:1` contrast in both Light (`#F8FAFC` / `#FFFFFF`) and Dark (`#090D16` / `#0F1624`) themes.
- **UX-03 — Semantic Color Budget (Solid-Blue Standard):**
  - **Canvas:** `#F8FAFC` (light) / `#090D16` (dark)
  - **Surface:** `#FFFFFF` (light) / `#0F1624` (dark)
  - **Primary Accent:** `#2563EB` solid blue — reserved for active navigation, **one** primary CTA per row/screen, and interactive visualizer focus.
  - **Semantic Status Only:** Emerald (`#059669`) strictly for `Solved` / `Easy` / `Passed`; Amber (`#D97706`) strictly for `Revise` / `Medium` / `Swap`; Rose (`#E11D48`) strictly for `Hard` / `Failed` / `Error`. Remove decorative green intuition boxes inside neutral prose cards.
- **UX-04 — Keyboard Ergonomics:** `/` focuses search; `Esc` closes Cheat Sheet Drawer then Studio; `Left`/`Right` arrow steps visualizer when focused; `Ctrl/Cmd+Enter` runs sample tests.
- **UX-05 — Reduced Motion:** Respect `prefers-reduced-motion: reduce` for visualizer playback transitions and accordion animations.

---

## 11. Backend, Persistence & Execution Contracts (`BE-01`..`BE-05`, `DATA-01`..`DATA-03`)

- **BE-01 — Zero Unhandled Rejections (`dsa-client.ts`, `DsaWorkspace.tsx`):** Every API helper (`updateProblemProgress`, `patchDsaDraft`, `updateLessonProgress`, `executeCode`) shall parse structured JSON `{ error }` payloads, and every UI handler shall wrap mutations in `try / catch` with deterministic rollback and inline feedback.
- **BE-02 — Schema-Resilient Supabase Persistence (`supabaseStore.ts`):** `selfHealForeignKeyDependencies()` shall inspect `.error` on every `profiles` / `dsa_problems` upsert, repair missing foreign keys silently on first write, and fall back gracefully to local persistence when tables are uninitialized—without hijacking top-of-page UI.
- **BE-03 — Batch Judge0 CE Execution (`/api/dsa/execute`, `/api/dsa/submit`):**
  - Sample runs evaluate non-hidden `test_cases` (plus optional Custom Input); Submits evaluate sample + hidden `test_cases` (`includeHidden: true`).
  - Support self-hosted `JUDGE0_URL` + `X-Auth-Token` and RapidAPI fallback, with Upstash Redis per-user rate limiting and Node-sandbox Python/JS execution fallback in local/test environments.
- **BE-04 — Security & Redaction:** Hidden test case inputs and expected outputs **shall never** be leaked in client payloads or `/api/dsa/submit` responses (`first_failed_case_index` + generic hint only).
- **DATA-01 — Semantic Catalog Invariants:** Maintain exact `240` catalog problems (`12` topics × `20` = `120` Core + `120` Stretch, `100` Top 100 Revision), semantic IDs (`dsa-fnd-*`..`dsa-adv-*`), and deterministic SQL seed parity (`npm run db:seed-sql` -> `003_seed_catalog.sql` + `005_semantic_dsa_ids.sql`).
- **DATA-02 — Clean Missing-Table Handling:** API `GET /api/progress` and `GET /api/curriculum` shall return clean `{ source: 'demo-local' | 'supabase-uninitialized', ... }` metadata so the UI renders a quiet status pill instead of throwing `500` or displaying a persistent yellow alert bar.
- **DATA-03 — Automated Schema Parity Check:** `scripts/generate-seed-sql.ts` and `tests/dsa-upgrade.test.mjs` shall guarantee all `optimal-solutions.ts` and `editorials.ts` enrichments flow into generated SQL seeds and fallback payloads identically.

---

## 12. Content, Sorting Foundations & Editorial Quality Bar (`CONT-01`..`CONT-04`)

- **CONT-01 — Beginner Sorting & Foundations Upgrade:** Topic 1 (`Complexity & Foundations`) & Topic 2 (`Arrays & Two Pointers`) **shall** include explicit educational Primers + Visualizers for **Selection Sort**, **Bubble Sort**, **Insertion Sort**, **Merge Sort**, and **Quick Sort** (explaining sorted prefix vs unsorted suffix, stability with duplicate keys, adaptivity, and `(n-1)+...+1 = n(n-1)/2` bounds), bridging cleanly into Hashing & Two Pointers.
- **CONT-02 — 8-Section Editorial Completeness (`editorials.ts`):** Every problem in `Core 120` + `Top 100` shall carry problem-specific `approachProse`, `algorithmSteps` (4–6 numbered boundary-accurate steps), `timeReason`, `spaceReason`, and `faqs` (1–3 counterexamples/edge questions). Priority gap to close next: **Topic 9 (`Graphs — Traversals & Topo Sort`, currently `0/20`)**, Topics 5, 6, 8 (`1/20`), and Topics 3, 11, 12 (`2/20`).
- **CONT-03 — Verified 4-Language Solution Coverage (`optimal-solutions.ts`):** Expand test-verified (`executeProblemCode` passing 100% sample + hidden cases in Python & JS, plus compilable C++17 & Java) optimal implementations from the current `42 / 240` baseline to **`120 / 240` (100% of `Core 120`)** and **`100 / 100` of `Top 100 Revision`**.
- **CONT-04 — Zero Synthetic Stubs:** Every `optimal`, `better`, and `brute` tab without authored code shall display concise algorithmic guidance pointing directly to the live editor—never placeholder comments masquerading as solutions.

---

## 13. Performance and Reliability Targets (`NFR-01`..`NFR-03`)

- **NFR-01 — Render & Interaction Responsiveness:** Topic switching and global search filtering across all `240` problems **shall** complete in `< 16ms` client-side (zero API round-trips on filter clicks).
- **NFR-02 — Web Vitals Targets:** Target `LCP <= 2.0s`, `INP <= 150ms`, and `CLS <= 0.05` on `/tracks/dsa` by avoiding layout shifts from late-mounting banners and heavy editor imports (lazy-load `CodeMirror` inside Studio only).
- **NFR-03 — Zero Console / Runtime Errors:** Zero React hydration mismatches, zero variable-length `useEffect` dependency errors, and zero unhandled promise rejections under offline or uninitialized-DB runs.

---

## 14. Testable Acceptance Criteria (`AC-01`..`AC-16`)

| AC ID | Requirement Covered | Pass Condition |
| --- | --- | --- |
| **AC-01** | `PAGE-01`, `DATA-02` | On `1440×900` desktop, row #1 (`Two Sum`) begins within `<= 190px` of top viewport, and no full-width yellow DB warning banner appears on initial load. |
| **AC-02** | `PAGE-02`, `SCOPE-02` | Filter toolbar renders on a single row (`>= 1024px`) with zero competitor sheet names (`Striver`/`NeetCode`/`RisingBrain`) or `Week` labels anywhere in rendered DOM. |
| **AC-03** | `PAGE-05`, `PAGE-06` | Curriculum rows render hairline-divided list items with aligned Title, Pattern, Estimate, Difficulty, **one** primary `Solve →` button, and **one** secondary `LeetCode ↗` icon link. |
| **AC-04** | `CONT-01`, `PAGE-03` | Beginner Sorting Fundamentals (`Selection`, `Bubble`, `Insertion`, `Merge`, `Quick`) appear in Foundations primers with step-synced pass dry runs. |
| **AC-05** | `STUDIO-01`, `STUDIO-02` | Studio top bar contains **zero** duplicated `Code & Test` / `Mark Solved` / `Bookmark` / `LeetCode` buttons anywhere else in the modal body. |
| **AC-06** | `STUDIO-04`, `STUDIO-05` | Studio displays resizable Split-Pane (`Description \| Learn & Dry Run \| Solutions \| Hints & Notes` left, `Code Arena / Visualizer` right) on `>= 1024px`, and clean tabs on `360px`. |
| **AC-07** | `STUDIO-04`, `VIS-01` | Clicking any numbered step in `Learn & Dry Run` updates `StateVisualizer` to the matching frame without duplicating the full step list inside the visualizer card. |
| **AC-08** | `ARENA-01`, `ARENA-03` | `Hints` and `Personal Notes` move into the `Hints & Notes` tab; Editor + Test Console support Custom Input runs and `Expected` vs `Actual` diff rendering. |
| **AC-09** | `ARENA-04` | Pressing `Ctrl+Enter` (or `Cmd+Enter`) executes Sample tests; `Esc` closes Cheat Sheet Drawer before closing Studio. |
| **AC-10** | `STUDIO-03` | Switching language in `Solutions` updates `Code Editor` language (and vice versa) immediately while preserving per-language drafts. |
| **AC-11** | `VIS-02`, `VIS-03` | `StateVisualizer` renders real `examples[0]` parses for Array/Sort (with Swap Arcs), Window, Binary Search, Hashing, Stack/Queue, Trees, Graphs, Recursion, and DP. |
| **AC-12** | `BE-01`, `UF-05` | Simulating HTTP `401` or `500` on `POST /api/progress` rolls back row status cleanly and produces zero unhandled rejections in console. |
| **AC-13** | `BE-04`, `UF-03` | Submitting failing code against hidden tests never leaks hidden inputs/expected outputs in network JSON or UI. |
| **AC-14** | `CONT-02`, `CONT-03` | Every Python & JavaScript implementation in `optimal-solutions.ts` passes 100% sample + hidden `test_cases` in `npm test`, and Topic 9 (`dsa-grp-*`) + Core 120 editorial coverage targets are met. |
| **AC-15** | `UX-01`, `UX-02` | `360px` mobile, `768px` tablet, and `1440px` desktop layouts exhibit zero horizontal scrollbars and pass keyboard tab-navigation + WCAG 2.2 AA contrast checks. |
| **AC-16** | `DATA-01`, `DATA-03` | `npm run db:seed-sql`, `npm run typecheck`, `npm test`, and `npm run build` all pass with exit code `0` after every Work Package merge. |

---

## 15. Phased Work Packages & Handoffs (`WP-01`..`WP-06`)

| Work Package | Owner Role | Target Files & Deliverables | Dependencies & Done Gate |
| --- | --- | --- | --- |
| **WP-01: Explorer De-Clutter & Compact Header** | Frontend / UI | `DsaWorkspace.tsx`, `RoadmapView.tsx` — slim `<= 52px` header, quiet `SyncStatusPill` replacing amber banner, single-row filters, hairline table rows with single primary `Solve →` + subtle LC icon. | None. Verified via `AC-01`..`AC-03`, `AC-15`. |
| **WP-02: Unified Split-Pane Studio Shell** | Frontend / UX | `ProblemStudio.tsx`, `UnifiedStudioShell.tsx`, `Tab1ProblemPattern.tsx` — convert modal into `46% / 54%` resizable Split-Pane (`Description \| Learn & Dry Run \| Solutions \| Hints & Notes` left + `Code / Visualizer` right), delete all duplicate header/footer buttons. | `WP-01`. Verified via `AC-05`, `AC-06`, `AC-10`. |
| **WP-03: Code Arena Ergonomics & Custom Cases** | Frontend / Execution | `Tab2CodeTestArena.tsx`, `/api/dsa/execute` — move Hints/Notes out of split, add `Custom Input` tab, `Expected vs Actual` diff panel, `Ctrl+Enter` shortcuts, `Load into Editor` flow. | `WP-02`. Verified via `AC-08`, `AC-09`, `AC-13`. |
| **WP-04: Beginner Sorting & Visualizer v3** | Curriculum / UI | `lessons.ts`, `visualizer-frames.ts`, `StateVisualizer.tsx` — add Sorting Foundations primers + pass visualizers (`Selection`, `Bubble`, `Insertion`, `Merge`, `Quick`), remove duplicate trace list, add clickable step-to-frame sync & playback speeds. | `WP-02`. Verified via `AC-04`, `AC-07`, `AC-11`. |
| **WP-05: Core 120 & Top 100 Editorial Completion** | Curriculum / Backend | `optimal-solutions.ts`, `editorials.ts`, `tests/dsa-upgrade.test.mjs` — fill Topic 9 (`dsa-grp-*`) + remaining `Core 120` / `Top 100` 4-language code & 8-section editorials in testable topic batches. | Independent. Verified via `AC-14`, `AC-16`. |
| **WP-06: QA, Persistence & Production Polish** | QA / Full-Stack | Cross-browser `360px` / Dark Mode / Keyboard / offline-fallback testing, `npm run db:seed-sql`, `typecheck`, `test`, `build`. | `WP-01`..`WP-05`. Sign-off on `AC-01`..`AC-16`. |
