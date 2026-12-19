# DSA Module Audit, Learning Depth & Visualization Upgrade Plan

**Target Scope:** `src/components/tracks/dsa/` (`DsaWorkspace`, `RoadmapView`, `ProblemStudio`, `StateVisualizer`, `CheatSheetDrawer`, `Tab1ProblemPattern`, `Tab2CodeTestArena`) and `src/modules/dsa/` (`problemBuilder.ts`, `problems_*.ts`, `lessons.ts`, `evolution-chains.ts`, `cheatsheets.ts`).

**Design Standard:** Self-contained, clean solid-blue (`#2563EB`) editorial & execution workspace where every problem teaches from **first principles -> invariant -> synchronized dry-run -> commented code -> complexity proof -> concept FAQs**, with zero third-party brand labels or week-numbered naming in UI.

---

## Part 1: Current Implementation Status vs. Remaining Gaps

### 1.1 What Is Already Complete & Verified
* **Semantic Problem & Sheet IDs:** All `240` problems use topic-based IDs (`dsa-fnd-*` through `dsa-adv-*`), cheat sheets use `'foundations' | 'core-patterns' | 'advanced-dp-graphs'`, and `weekend_mentor_focus` is migrated to `core_focus` with FK-safe SQL migration `005_semantic_dsa_ids.sql` and `003_seed_catalog.sql`.
* **Global Filters & Layout Hygiene (`src/lib/dsa/catalog-utils.ts`, `DsaWorkspace.tsx`, `RoadmapView.tsx`):** `unsolvedOnly` (`?filter=unsolved`), `dueRevisionOnly` (`?filter=revision`), and `company_tags` search work globally across all `240` problems; sidebar sticky offset matches `54px` navbar; `CheatSheetDrawer.tsx` renders HTML tables, copy buttons, and `role="dialog"`.
* **Zero Auto-Generated Stubs (`problemBuilder.ts`):** `fallbackApproachCode` stub generation is removed, and `Tab2CodeTestArena.tsx` includes scoped `localStorage` draft backup and two-step reset confirmation.
* **Foundation Primers & Evolution Chains (`lessons.ts`, `evolution-chains.ts`):** All `12` topics have `24` structured lessons with invariants, traps, code skeletons, and clickable `Easy -> Medium -> Hard` family chains inside `Tab1ProblemPattern.tsx`.

---

### 1.2 Verified Remaining Gaps (Why Content & Visualization Still Fall Short)

1. **Competitor Sheet Names Still Exposed in Product Filters (`RoadmapView.tsx`, `catalog-utils.ts`, `problemBuilder.ts`):**
   * `SHEET_FILTERS` in `src/lib/dsa/catalog-utils.ts` and `defaultSheets` in `src/modules/dsa/data/problemBuilder.ts` still tag and filter problems using third-party sheet names instead of native mastery collections (`Core 120`, `Top 100 Revision`, `Must-Do Fundamentals`).
   * **Fix:** Replace external sheet filter pills in UI with clean native collection filters (`All`, `Core 120`, `Top 100`) and keep internal data metadata free of competitor branding.

2. **Visualizer Weakness (`StateVisualizer.tsx` + `src/lib/dsa/visualizer-frames.ts`):**
   * **Generic hardcoded frames on `114 / 240` problems:** `tree_traversal` (`25`), `graph_bfs_dfs` (`43`), `recursion_tree` (`21`), and fallback `dp_table` (`25`) still show fixed toy diagrams (`4 -> 2, 7`, `A -> B, C -> D`, Coin Change `[1,2,5]`) instead of building nodes, edges, recursion levels, and DP tables directly from the active problem's `examples[0]`.
   * **No Partition / Swap / Region Semantics on Arrays:** Array frames show flat equal boxes without distinguishing **Sorted Prefix vs. Unsorted Suffix**, **Current Minimum / Pivot Candidate**, or **Swap / Shift operations** (unlike a true Selection Sort or Partition dry run where each pass fixes one boundary).
   * **Disconnected from Algorithm Steps:** Clicking `Next Step` changes array indices and a one-line sentence, but does **not** highlight the corresponding line/step of the problem's **Algorithm** alongside variable state (`boundary`, `minIndex`, `cur`).

3. **Thin Problem Editorial Content vs. Deep Conceptual Benchmark (`Tab1ProblemPattern.tsx` + `problems_*.ts`):**
   * Compare what `ProblemRecord` currently surfaces per problem (`description` + 1-line `concept_summary` + 1-line `approach.summary` + raw `O(...)` strings) against a complete conceptual study article:
     * **Missing Example Reasoning Coverage:** Not every example includes a concrete step-by-step `explanation` explaining *why* the first transformation happens.
     * **Missing Prose `approach` Explanation:** A single 1-sentence `summary` does not explain the data-structure split or loop invariant intuitively before showing code.
     * **Missing Numbered `algorithm_steps: string[]`:** Students jump straight from a 1-line summary to code without numbered, plain-English step walkthroughs (`Step 1` .. `Step N`) showing loop bounds and tie/self-swap guards.
     * **Missing `complexity_analysis` Reasoning:** Showing only `Time: O(N^2)` and `Space: O(1)` skips *why* (e.g., `(n-1) + (n-2) + ... + 1 = n(n-1)/2` comparisons, in-place mutation using constant index variables).
     * **Missing Concept `faqs: Array<{ question: string; answer: string }>`:** Crucial interview follow-up questions (stability with duplicate counterexamples like `[4a, 2, 4b, 1]`, adaptivity on sorted inputs, memory-write trade-offs, overflow/negative-input limits) are absent.

4. **Incomplete Multi-Language Solution Coverage (`ALL_PROBLEMS` Measured Counts):**
   * Current authored code across the `240` catalog problems:
     * **Optimal:** Python `106 / 240` (`134` missing), C++ `6 / 240` (`234` missing), Java `3 / 240` (`237` missing), JavaScript `0 / 240`.
     * **Brute Force:** Python `2 / 240`, C++ `2 / 240`, Java `1 / 240`.
     * **Better:** Python `2 / 240`, C++ `0 / 240`, Java `0 / 240`.
   * Result: On more than half the catalog, opening **Optimal** or switching to **C++ / Java / JS** shows *"Conceptual tier — no reference code"* instead of a well-commented educational solution explaining *why* each line exists.

---

## Part 2: Editorial & Visualizer Upgrade Blueprint (`UPG-07` through `UPG-10`)

Every problem in the studio should follow an **8-Section Mastery Structure** designed so a beginner can learn a concept from scratch, inspect a problem-accurate visual dry run, and transfer that mental model to Hard problems.

### Target 8-Section Problem Studio Flow (`Tab1ProblemPattern.tsx`)

1. **Problem Statement + Annotated Examples** (`Input`, `Output`, and step-by-step `Explanation`).
2. **Try It First Callout Bar** right below Worked Examples (`"Attempt solving this on your own before revealing the approach"` -> 1-click jump to **Code & Test Arena**).
3. **Approach (Mental Model & Regions)** — plain-English explanation of what invariant splits the problem (e.g., *sorted prefix vs. unsorted suffix*, *valid sliding window*, *monotonically shrinking search space*).
4. **Numbered Algorithm Steps (`algorithm_steps`)** — clear 4–7 step breakdown of initialization, loop boundaries (`0..n-2`, `boundary+1..n-1`), candidate updates, and guard conditions (`minIndex != boundary`).
5. **Algorithm-Synced Interactive Dry-Run Visualizer (`StateVisualizer` v2)** — split or paired with `algorithm_steps` so advancing **Step `k`** highlights the matching algorithm step AND updates visual regions, arcs, trees/graphs, or tables built from the active problem's `examples[0]`.
6. **Commented Multi-Language Solutions (`Python`, `C++`, `Java`, `JavaScript`)** — concise inline *"why"* comments above each logical loop/branch, executable inside the built-in test runner.
7. **Complexity Proof (`time_reason`, `space_reason`)** — exact operation-count derivation + auxiliary memory breakdown (`stack depth`, `in-place swaps`, `hash table size`).
8. **Concept FAQs & Counterexamples (`faqs`)** — expandable Q&A cards testing deeper understanding (stability counterexamples, already-sorted best case, negative numbers, space/write trade-offs).

---

### Phased Execution Plan

#### `UPG-07` — Clean Native Collection Filters (Scrub Third-Party Sheet Branding)
* **Files:** `src/lib/dsa/catalog-utils.ts`, `src/components/tracks/dsa/RoadmapView.tsx`, `src/components/tracks/dsa/DsaWorkspace.tsx`, `src/modules/dsa/data/problemBuilder.ts`.
* **Work:** Replace external sheet filter tabs in UI (`SHEET_FILTERS`) with native study collections (`All`, `Core 120`, `Top 100 Revision`, and Topic Pattern Focus), keeping internal schema backward-compatible while showing zero competitor labels anywhere in the UI or docs.

#### `UPG-08` — `StateVisualizer` v2: Dynamic Tree/Graph/DP Builders, Array Regions & Step Sync
* **Files:** `src/lib/dsa/visualizer-frames.ts`, `src/components/tracks/dsa/StateVisualizer.tsx`.
* **Work:**
  1. Add **Region & Action Visuals** for arrays:
     * Support `region: 'sorted_prefix' | 'unsorted' | 'window' | 'discarded'` cell states with clear visual legend chips (`Sorted`, `Scanning`, `Pivot/Min`, `Swapped`).
     * Render explicit **Swap / Comparison Arc** banner between two pointers (`swap(arr[0], arr[1])`, `compare(arr[3], min)`).
  2. Add **Algorithm-Step Synchronization (`activeAlgoStepIndex`)**: pass `algorithmSteps?: string[]` into `StateVisualizer` so every dry-run frame highlights the exact numbered step being executed alongside variable watches.
  3. Add **Real Input Parsers** for the remaining `114` problems:
     * **`tree_traversal`:** Parse BFS level-order array from `examples[0].input` (`root = [3,9,20,null,null,15,7]` or `[4,2,7,1,3,6,9]`) and dynamically compute `(x, y)` coordinates + highlight recursive call-stack trace (`dfs(3) -> dfs(9), dfs(20)`).
     * **`graph_bfs_dfs`:** Parse edge pairs `[[0,1],[1,2]]` or small 2D grid `"1","1","0"` from `examples[0].input` to render actual problem cells/nodes instead of fixed `A-B-C-D`.
     * **`recursion_tree`:** Parse candidate array `[1,2,3]` / string from `examples[0].input` to draw actual path/choice branches (`[] -> [1] -> [1,2]`).
     * **`dp_table`:** Parse array (`[1,2,3,1]` House Robber, `[2,3,1,1,4]` Jump Game) or string lengths (`"horse"`, `"ros"`) from `examples[0].input` to populate meaningful step-by-step DP states (`dp[i]` formula visible on each transition).

#### `UPG-09` — Rich Editorial Schema (`approach`, `algorithm_steps`, `complexity_analysis`, `faqs`)
* **Files:** `src/shared/types.ts`, `src/modules/dsa/data/problemBuilder.ts`, `src/components/tracks/dsa/studio-tabs/Tab1ProblemPattern.tsx`, `src/lib/queries/dsa-problems.ts`.
* **Work:**
  1. Extend `ApproachSpec` with optional `algorithmSteps?: string[]`, `timeReason?: string`, `spaceReason?: string`, and `ProblemRecord` with optional `faqs?: Array<{ question: string; answer: string }>`.
  2. Derive clean sensible defaults inside `problemBuilder.ts` only from problem-specific facts (`pattern_trigger`, `hints`, `approaches[tier]`), while authoring full rich `algorithmSteps`, `timeReason`, `spaceReason`, and `faqs` across foundational topics first (Foundations, Arrays, Sliding Window, Binary Search).
  3. Reorganize `Tab1ProblemPattern.tsx` into the **8-Section Editorial Layout** including the `"Try It Before Reading Solution"` callout card after Worked Examples, Expandable Concept FAQs, and Complexity Proof cards.

#### `UPG-10` — Multi-Language Commented Solution Coverage Expansion
* **Files:** `src/modules/dsa/data/problems_w1_w4.ts`, `problems_w5_w8.ts`, `problems_w9_w12.ts`, `tests/dsa-upgrade.test.mjs`.
* **Work:** Systematically author well-commented, test-verified `optimal` implementations in **Python, C++, Java, and JavaScript** across priority `Top 100 Revision` and `Core 120` problems (batching Topics 1–4 -> Topics 5–8 -> Topics 9–12), verifying every authored Python and JavaScript implementation directly against sample + hidden test cases via `executeProblemCode`.

---

## Part 3: Curriculum Progression, Button Hierarchy & UI/UX Redesign (`UPG-11` & `UPG-12`)

### 3.1 Verified UI/UX & Button Defects in Current Workspace

1. **Primary CTA Sends Users Off-Platform (`RoadmapView.tsx` & `ProblemStudio.tsx`):**
   * In `RoadmapView.tsx` (`lines 516–524`), the solid blue primary CTA (`Solve ↗`) opens external `leetcode.com`, relegating our own Studio to a secondary outline button (`Problem & Pattern`).
   * In `ProblemStudio.tsx` (`lines 157–165`), the primary solid blue header CTA is also `"Solve on LeetCode"`, distracting learners away from the built-in `Code & Test Arena`.
   * **Fix:** Make **`Learn & Solve →`** (opening our full-screen Studio) the **only primary solid blue CTA** on problem rows, add a direct **`Code →`** quick-launch action if desired, and demote external reference links to a subtle icon link in Studio utilities.

2. **Overcrowded Command Toolbar (`RoadmapView.tsx`, `lines 150–254`):**
   * Packing `Top 100`, `Due Revision`, `Unsolved`, `Search`, `core | stretch`, `SHEET_FILTERS`, `Easy | Medium | Hard`, and `Reset` onto one flex bar causes multi-line wrapping and pill fatigue.
   * **Fix:** Streamline into a crisp single-row bar: `Search Input` + `Status Segmented Control (All | Unsolved | Due Revision)` + `Difficulty (Easy | Med | Hard)` + `Top 100` toggle + clean contextual `Reset`.

3. **Unstructured Flat 20-Item Lists vs. Beginner-Friendly Sub-Topic Progression:**
   * Current `RoadmapView` lists 20 problems flat per topic with no **Beginner → Intermediate → Advanced** sub-grouping, no **Sorting Fundamentals** module (`Selection Sort`, `Bubble Sort`, `Insertion Sort`, `Merge Sort`, `Quick Sort`), and no estimated study time badges (`15 min`, `20 min`).
   * **Fix (`UPG-11`):**
     * Structure the sidebar into intuitive **Skill Sections** following true beginner progression:
       * **Phase 1 — Beginner & Sorting Foundations:** Basic Maths, Complexity, Recursion Basics, **Sorting Algorithms** (`Selection Sort`, `Bubble Sort`, `Insertion Sort`, `Merge Sort`, `Quick Sort`, `Recursive Bubble Sort`, `Recursive Insertion Sort`), Hashing.
       * **Phase 2 — Linear & Search Structures:** Arrays, Binary Search, Strings (Basic & Medium), Linked Lists, Bit Manipulation, Sliding Window & Two Pointers, Stacks & Queues.
       * **Phase 3 — Non-Linear & Optimization:** Greedy Algorithms, Binary Trees, Binary Search Trees, Heaps, Graphs (BFS/DFS/Topo/Shortest Path/DSU), Dynamic Programming, Tries & Advanced Intervals/Strings.
     * Group problems inside each selected topic under **accordion sub-sections** (with `solved / total` fraction + estimated time badge per item) so learners never face an intimidating 20-row wall.

4. **Cramped Studio Layout & Preferred Language Sync (`Tab1ProblemPattern.tsx` & `ProblemStudio.tsx`):**
   * Instead of squeezing 12-column miniature cards (`text-xs`), render Tab 1 as a clean **readable Study & Dry-Run Workspace** (`max-w-5xl` narrative flow + synchronized `Algorithm Steps` ↔ `Dry-Run Visualizer` grid) with unified language preference (`preferredLang`) synced across Tab 1 code preview and Tab 2 `CodeMirror` editor.

