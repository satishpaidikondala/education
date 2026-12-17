import type { CoreCsProblem } from '../types';

export const PROBLEMS_GIT_SD: CoreCsProblem[] = [
  // =====================================================================
  // PILLAR 5: Git Version Control & DAG Workflows (Week 5)
  // =====================================================================
  {
    problem_id: 'core-git-fnd-01',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Foundation',
    benchmark_source_style: 'Git Core Architecture Drill',
    topic: 'Git 3-Tree Architecture (Working, Staging, Repo), init/clone/status/add/commit & .gitignore',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Git separates editing (`Working Directory`), snapshot preparation (`git add -> Staging Index`), permanent local history (`git commit -> .git Repo`), and remote backup (`git push -> origin`).',
    real_world_analogy:
      'Think of shipping photos in an album: **Working Directory** = photos spread on your desk; **`git add` (Staging Area)** = placing selected photos on a tray for final review; **`git commit`** = gluing them permanently into the album with a date label; **`.gitignore`** = trash bin rule keeping blurry scraps (`node_modules/`, `.env`) off the tray!',
    concept_explanation_md: `Before branching or rebasing, understand **where your files live** inside Git's local pipeline:

1. **\`git init\` / \`git clone <url>\`:** Initializes a fresh \`.git\` database locally or downloads an existing repository + configures \`origin\`.
2. **Working Directory:** Your editable source files on disk.
3. **Staging Area (Index) — \`git add <file>\`:** Builds the *next exact commit snapshot*. You can edit 5 files, run \`git add auth.ts\` to stage just 1 cohesive change, and leave unrelated edits unstaged!
4. **Local Repository — \`git commit -m "..."\`:** Saves the immutable snapshot into \`.git/objects\` linked to parent SHA(s).
5. **\`git status\` & \`.gitignore\`:** Inspects differences across Working <-> Staging <-> HEAD; \`.gitignore\` stops Git from tracking secrets (\`.env\`), build outputs (\`dist/\`), or \`node_modules/\`.`,
    concept_diagram: `Working Directory  ---(git add)--->  Staging Index  ---(git commit)--->  Local .git Repo  ---(git push)--->  origin/main
  (Edit files)                       (Ready snapshot)                   (Committed SHA)                     (Shared GitHub)`,
    key_terms: [
      {
        term: 'Staging Area (Index)',
        definition: 'Intermediate buffer letting you craft clean, atomic commits from partial working-directory edits.',
      },
      {
        term: '.gitignore Caveat',
        definition: 'Only ignores *untracked* files—if you already committed `.env`, adding `.env` to `.gitignore` does NOT remove it until you run `git rm --cached .env`.',
      },
    ],
    worked_example_md: `You edit \`login.ts\` AND accidentally leave debug prints inside \`temp.ts\`, plus generate \`.env\`:
1. Put \`.env\` inside **\`.gitignore\`**.
2. Run \`git status\` -> only \`login.ts\` and \`temp.ts\` show as modified (\`.env\` is hidden!).
3. Run \`git add login.ts\` -> \`git commit -m "feat: oauth callback"\`. Now ONLY \`login.ts\` enters history cleanly!`,
    common_mistakes: [
      'Running `git add .` blindly without checking `git status` first (leaking `.env` secrets or build files).',
      'Assuming `.gitignore` automatically untracks a file that was already committed earlier.',
    ],
    lmn_summary_md:
      '- **Working Dir -> Staging (`git add`) -> Local Repo (`git commit`) -> Remote (`git push`)**.\n- Already-committed secret? Untrack safely with `git rm --cached .env`.',
    schema_seed_id: null,
    prompt_text:
      'You modified both `api.ts` (ready to commit) and `draft.ts` (unfinished work), and noticed an untracked `.env` file appears in `git status`. How do you commit ONLY `api.ts` while ensuring `.env` is never tracked?',
    starter_payload: {
      options: [
        'Run `git commit -a -m "api"` directly so Git skips staging completely.',
        'Add `.env` to `.gitignore`, stage selectively with `git add api.ts`, verify via `git status`, then run `git commit -m "..."`.',
        'Run `git add .` then delete `draft.ts` immediately.',
        'Run `git push origin main` first before staging `api.ts`.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: `-a` stages ALL modified tracked files (including unfinished `draft.ts`) and ignores untracked `.env` security hygiene.',
        'Correct: `.gitignore` prevents accidental `.env` tracking, while selective `git add api.ts` commits only finished code.',
        'Incorrect: `git add .` stages `draft.ts` and leaks `.env`.',
        'Incorrect: Pushing before committing fails to include local modifications.',
      ],
    },
    hints: [
      'How do you stop untracked `.env` from ever appearing in `git add`? Put it in `.gitignore`!',
      'To include `api.ts` without `draft.ts`, stage ONLY `api.ts` via `git add api.ts`.',
      'Inspect with `git status` before committing with `git commit -m "..."`.',
    ],
    approaches: {
      naive: {
        title: 'Blanket git add . Everything',
        summary: 'Bundles unfinished WIP files and potentially `.env` secrets into main.',
        code: `git add . && git commit -m "updates"`,
      },
      optimal: {
        title: '.gitignore + Selective Staging Index',
        summary: 'Keeps commits atomic and prevents secret leaks.',
        code: `echo ".env" >> .gitignore\ngit add api.ts\ngit status\ngit commit -m "feat: api validation"`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Cognizant GenC', 'Wipro'],
    interview_followup:
      'If a teammate accidentally committed `.env` earlier and then added `.env` to `.gitignore`, why does `.env` STILL keep tracking changes until you run `git rm --cached .env`?',
  },
  {
    problem_id: 'core-git-fnd-02',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Foundation',
    benchmark_source_style: 'Interactive Git CLI Foundation Lab',
    topic: 'Branch Creation & Fast-Forward Merge (CLI Lab)',
    difficulty: 'Easy',
    sandbox_type: 'git_dag_cli',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'When `main` has zero new commits since `feature` branched off, `git merge feature` performs a **Fast-Forward**—moving the `main` pointer directly forward with zero merge commit!',
    real_world_analogy:
      'Walking a straight footpath: if your friend didn’t move from checkpoint \`c1\` while you walked ahead to \`c2\`, joining you requires zero detours—they just walk straight up to \`c2\`!',
    concept_explanation_md: `Notice how Git branches work under the hood: creating a branch does **NOT** duplicate folders or files on disk—it simply creates a lightweight 41-byte pointer file pointing to a commit!

### Standard Solo Feature Workflow (4 Commands)
1. \`git checkout -b feature\` (or \`git switch -c feature\`): Creates \`feature\` pointer at \`c1\` and attaches \`HEAD\` to it.
2. \`git commit -m "feat"\`: Creates commit \`c2\` whose parent is \`c1\`, advancing ONLY \`feature\` (while \`main\` stays safely at \`c1\`).
3. \`git checkout main\`: Moves \`HEAD\` back to \`main\`.
4. \`git merge feature\`: Because \`main\` (\`c1\`) is a direct ancestor of \`feature\` (\`c2\`), Git does a **Fast-Forward**—no 2-parent merge bubble needed!`,
    concept_diagram: `Step 1-2 (commit on feature):   main(c1) <--- feature(c2)
Step 3-4 (merge into main):      c1 <--- main, feature (c2)   [Fast-Forward!]`,
    key_terms: [
      {
        term: 'Fast-Forward Merge',
        definition: 'Moving the target branch pointer directly forward when no divergent commits occurred on the target branch.',
      },
      {
        term: 'HEAD Pointer',
        definition: 'Special reference tracking which branch (or commit SHA in detached state) receives the next commit.',
      },
    ],
    worked_example_md: `Start at \`main\` (\`c1\`). Execute in order:
\`git checkout -b feature\` -> \`git commit -m "add auth"\` -> \`git checkout main\` -> \`git merge feature\`.
Result: Both \`main\` and \`feature\` point cleanly to \`c2\` in linear history!`,
    common_mistakes: [
      'Committing directly on `main` without switching to `feature` first.',
      'Forgetting to switch back (`git checkout main`) before running `git merge feature`!',
    ],
    lmn_summary_md:
      '- Commands: `git checkout -b feature`, `git commit -m "feat"`, `git checkout main`, `git merge feature`.',
    schema_seed_id: null,
    prompt_text:
      'Create a new branch named `feature` from `main` (`c1`), make 1 commit on `feature`, switch back to `main`, and fast-forward merge `feature` into `main` (stay on `main`) in <= 4 commands.',
    starter_payload: {
      gitInitial: {
        commits: {
          c1: { id: 'c1', message: 'init', parents: [] },
        },
        branches: { main: 'c1' },
        remoteBranches: { 'origin/main': 'c1' },
        head: { type: 'branch', ref: 'main' },
        nextSeq: 2,
        commandCount: 0,
      },
      gitQuickCommands: [
        'git status',
        'git checkout -b feature',
        'git commit -m "feat"',
        'git checkout main',
        'git merge feature',
        'git log',
      ],
    },
    validation_payload: {
      gitTarget: {
        requiredHeadBranch: 'main',
        requiredBranches: {
          main: { minCommitsFromRoot: 2, expectedParents: 1 },
          feature: { minCommitsFromRoot: 2 },
        },
        requireMergedBranchInto: [{ source: 'feature', target: 'main' }],
        requireLinearHistoryOn: ['main', 'feature'],
        parCommands: 4,
      },
    },
    hints: [
      'Create & switch in one command: `git checkout -b feature` (or `git switch -c feature`).',
      'Make a commit while on `feature`: `git commit -m "feat: profile"`.',
      'Switch back (`git checkout main`) and merge (`git merge feature`).',
    ],
    approaches: {
      naive: {
        title: 'Commit Directly onto Main',
        summary: 'Never isolates work on a `feature` branch for review.',
        code: `git commit -m "direct edit"`,
      },
      optimal: {
        title: 'Branch -> Commit -> Checkout Main -> Fast-Forward Merge',
        summary: 'Zero merge commits and preserves clean feature branch pointer.',
        code: `git checkout -b feature\ngit commit -m "feat: ui"\ngit checkout main\ngit merge feature`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Infosys', 'Cognizant GenC'],
    interview_followup:
      'When would a team explicitly force a merge commit with `git merge --no-ff feature` even when fast-forward is possible?',
  },
  {
    problem_id: 'core-git-fnd-03',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Foundation',
    benchmark_source_style: 'Remote Tracking Concepts',
    topic: 'git fetch vs git pull & Remote Tracking Refs (origin/main)',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      '`git fetch` safely downloads upstream commits into read-only `origin/*` tracking pointers without modifying your working branch; `git pull` runs `fetch + merge` (or `rebase`).',
    real_world_analogy:
      '**`git fetch`** is downloading your teammate’s new email into your inbox so you can inspect it safely; **`git pull`** opens the attachment AND automatically merges it straight into your open Word document!',
    concept_explanation_md: `Many students panic because they treat \`origin/main\` as a live server pointer instead of what it truly is: a **local read-only bookmark** inside your \`.git\` folder recording what GitHub looked like *the last time you contacted \`origin\`*.

1. **\`git fetch origin\`:** Downloads new commits from GitHub and advances \`origin/main\`, leaving your checked-out local \`main\` and working directory **100% untouched**! You can now run \`git diff main origin/main\` or \`git log main..origin/main\` safely before integrating.
2. **\`git pull\`:** Shortcut running \`git fetch\` followed immediately by \`git merge origin/main\` (or \`git pull --rebase\`).`,
    concept_diagram: `Teammate pushes c4 to GitHub.
  |-- git fetch: downloads c4 & moves origin/main -> c4. Your local main stays at c3! (Zero conflicts yet!)
  |-- git pull:  does fetch + merges/rebases origin/main into your current working branch immediately.`,
    key_terms: [
      {
        term: 'origin/main',
        definition: 'Local remote-tracking ref showing the last fetched state of branch `main` on remote `origin`.',
      },
      {
        term: 'git pull --rebase',
        definition: 'Fetches upstream commits and replays your unpushed local commits linearly on top instead of creating a merge commit.',
      },
    ],
    worked_example_md: `Suppose you have uncommitted edits or diverged local commits on \`main\`, and want to check what teammates pushed to GitHub *before* triggering a merge conflict in your workspace.
Run **\`git fetch origin\`** -> inspect \`git log main..origin/main\` -> merge or rebase intentionally when ready!`,
    common_mistakes: [
      'Running `git diff main origin/main` BEFORE running `git fetch`—remember `origin/main` is stale until `fetch` updates it!',
    ],
    lmn_summary_md:
      '- `git fetch` updates `origin/*` safely without touching local branches or files.\n- `git pull` = `git fetch` + `git merge` (or `git rebase` with `--rebase`).',
    schema_seed_id: null,
    prompt_text:
      'Your teammate pushed 3 hotfix commits to `origin/main` while you have unpushed local work on `main`. You want to download and inspect those upstream commits (`git log HEAD..origin/main`) BEFORE modifying your local `main` branch or working tree. Which command should you run?',
    starter_payload: {
      options: [
        'git pull --force',
        'git fetch origin',
        'git reset --hard origin/main',
        'git push -u origin main',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Pulling alters your local branch immediately via merge/rebase.',
        'Correct: `git fetch origin` downloads remote objects and moves `origin/*` tracking refs safely without altering local branches or working files.',
        'Incorrect: Hard reset wipes your unpushed local commits and dirty working files!',
        'Incorrect: Pushing rejects when local lags behind remote.',
      ],
    },
    hints: [
      'You want to download upstream `origin/main` metadata WITHOUT altering your current working branch yet.',
      'Remember `fetch` = download-only (`origin/*` updates, local stays clean); `pull` = download + merge immediately.',
      'Run `git fetch origin`, then inspect with `git log main..origin/main`.',
    ],
    approaches: {
      naive: {
        title: 'Blindly Run git reset --hard',
        summary: 'Destroys local unpushed work completely.',
        code: `git reset --hard origin/main # WIPES local commits!`,
      },
      optimal: {
        title: 'Safe Fetch -> Inspect -> Integrate',
        summary: 'Inspects upstream commits before deciding merge vs rebase.',
        code: `git fetch origin\ngit log main..origin/main`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Infosys SE', 'Wipro'],
    interview_followup:
      'Why do many engineering teams prefer `git pull --rebase` over plain `git pull` on feature branches?',
  },
  {
    problem_id: 'core-git-core-01',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Core',
    benchmark_source_style: 'Merge Conflict Resolution Workflow',
    topic: 'Fast-Forward vs 3-Way Merge & Resolving Merge Conflicts',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Conflicts occur during 3-way merge when BOTH branches modified the exact same lines differently since their Merge Base; resolve by editing markers, `git add`, then `git commit`.',
    real_world_analogy:
      'Two editors mark up the exact same sentence differently on photocopies of an original draft (**Merge Base**). Git cannot guess which phrasing you want, so it puts both drafts inside `<<<<<<< / ======= / >>>>>>>` brackets until you pick the right text and stamp it complete (`git add` -> `git commit`).',
    concept_explanation_md: `When \`main\` moved to \`c2\` AND \`feature\` moved to \`c3\` from ancestor \`c1\` (**Merge Base**), running \`git merge feature\` uses **3-Way Merge**:
- Different files/lines edited -> Git merges cleanly and creates a **2-parent merge commit** (\`c4\` with parents \`c2, c3\`).
- Same line edited differently -> Git pauses with **Conflict Markers**:
\`\`\`txt
<<<<<<< HEAD (your current branch)
const timeoutMs = 5000;
=======
const timeoutMs = 8000;
>>>>>>> feature (incoming branch)
\`\`\`
### 3-Step Conflict Resolution
1. Edit the file to keep the intended code AND **remove all \`<<<<<<<\`, \`=======\`, \`>>>>>>>\` markers**.
2. Stage the resolved file: **\`git add config.ts\`** (this tells Git conflict resolution is done!).
3. Finalize the merge commit: **\`git commit\`** (or \`git rebase --continue\` if rebasing).`,
    concept_diagram: `      c2 (main: timeout=5000)
     /                       \\
c1 (base)                     +--> CONFLICT! Edit file -> git add -> git commit
     \\                       /
      c3 (feat: timeout=8000)`,
    key_terms: [
      {
        term: 'Merge Base',
        definition: 'Most recent common ancestor commit shared by two diverged branches used by Git’s 3-way merge algorithm.',
      },
      {
        term: 'Aborting Safely',
        definition: 'If a conflict looks messy mid-merge, `git merge --abort` restores the workspace cleanly back to pre-merge state.',
      },
    ],
    worked_example_md: `During \`git merge feature\`, \`routes.ts\` fails with \`CONFLICT (content)\`.
Remember: running \`git commit\` immediately fails with *"Committing is not possible because you have unmerged files"* until you **1) fix markers in \`routes.ts\`, 2) run \`git add routes.ts\`, 3) run \`git commit\`**!`,
    common_mistakes: [
      'Leaving `=======` or `<<<<<<< HEAD` markers inside source code (syntax error!) before committing.',
      'Running `git commit` directly after editing without running `git add <resolved_file>` first.',
    ],
    lmn_summary_md:
      '- Conflict resolution = **Edit file (delete markers) -> `git add <file>` -> `git commit`** (or `git merge --abort` to bail out).',
    schema_seed_id: null,
    prompt_text:
      'While running `git merge feature` into `main`, Git pauses with a merge conflict inside `config.ts`. After opening `config.ts` to combine the changes cleanly and deleting all `<<<<<<<`, `=======`, `>>>>>>>` lines, what exact commands finish the merge?',
    starter_payload: {
      options: [
        'Run `git reset --hard HEAD` then `git push`.',
        'Run `git add config.ts` to mark the conflict resolved, then `git commit` to create the 3-way merge commit.',
        'Run `git checkout --ours .` after editing to reload `main`.',
        'Run `git pull` to skip staging.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Hard reset discards your carefully resolved edits and aborts the merge.',
        'Correct: Staging via `git add config.ts` marks the unmerged path resolved in the Index, and `git commit` seals the 2-parent merge commit.',
        'Incorrect: Running `checkout --ours` overwrites your manual combined fix with raw `main`.',
        'Incorrect: Cannot pull while unmerged index entries exist.',
      ],
    },
    hints: [
      'Editing the file alone is NOT enough—how do you tell Git that the conflict is resolved?',
      'Remove every `<<<<<<<`, `=======`, and `>>>>>>>` marker from `config.ts`.',
      'Stage the resolved file (`git add config.ts`) and run `git commit` to create the merge commit!',
    ],
    approaches: {
      naive: {
        title: 'Commit Directly or Force Overwrite',
        summary: 'Fails due to unmerged paths or accidentally drops teammate work.',
        code: `git commit # FAILS: unmerged files!`,
      },
      optimal: {
        title: 'Edit -> Stage (git add) -> Commit',
        summary: 'Records exact combined resolution as a clean 2-parent merge commit.',
        code: `git add config.ts\ngit commit`,
      },
    },
    company_tags: ['Infosys SE', 'TCS Digital', 'Atlassian', 'Cognizant'],
    interview_followup:
      'How does `git merge --abort` differ from `git rebase --abort` when hitting tricky conflicts?',
  },
  {
    problem_id: 'core-git-core-02',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Core',
    benchmark_source_style: 'Interactive Git CLI Cherry-Pick Lab',
    topic: 'Surgical Hotfix Porting with git cherry-pick (CLI Lab)',
    difficulty: 'Moderate',
    sandbox_type: 'git_dag_cli',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      '`git cherry-pick <sha>` copies ONE isolated bugfix commit onto your active branch without merging half-finished sibling feature commits.',
    real_world_analogy:
      'You built a huge 10-feature branch, and Commit #2 fixes an urgent login crash in production. Instead of shipping all 9 unfinished features with `git merge`, **cherry-pick** plucks ONLY that one bugfix commit onto `main`!',
    concept_explanation_md: `Suppose \`feature\` has 3 commits stacked on \`c1\`:
- \`c2\`: *wip navbar layout* (unfinished!)
- \`c3\`: *fix: null token crash* (**NEEDED ON MAIN NOW!**)
- \`c4\`: *wip table filters* (unfinished!)

If you run \`git merge feature\`, you accidentally deploy buggy \`c2\` and \`c4\` to production!
Instead, stay on \`main\` and run **\`git cherry-pick c3\`** -> creates a brand-new commit \`c5\` containing **ONLY \`c3\`'s diff**, directly on top of \`main\`!`,
    concept_diagram: `feature: c1 <--- c2(wip) <--- c3(FIX!) <--- c4(wip)
main:    c1  ---(git cherry-pick c3)---> c1 <--- c5(copy of FIX!)`,
    key_terms: [
      {
        term: 'git cherry-pick <commit>',
        definition: 'Applies the diff introduced by one specific existing commit onto the current HEAD as a new commit SHA.',
      },
    ],
    worked_example_md: `Already checked out on \`main\` (\`c1\`). Run **\`git cherry-pick c3\`**.
Notice \`main\` now has 2 linear commits (\`c1 -> c5\`) while \`feature\` stays completely untouched at \`c4\`!`,
    common_mistakes: [
      'Checking out `feature` first and cherry-picking `c3` onto itself—always checkout the **destination** branch (`main`) BEFORE running `git cherry-pick <sha>`!',
    ],
    lmn_summary_md: '- Stay on target (`main`), run `git cherry-pick c3`.',
    schema_seed_id: null,
    prompt_text:
      'You are checked out on `main` (`c1`). Branch `feature` has unfinished work (`c2`, `c4`) around an urgent bugfix `c3` ("fix: null token"). Copy ONLY `c3` linearly onto `main` without merging `c2` or `c4` in <= 2 commands.',
    starter_payload: {
      gitInitial: {
        commits: {
          c1: { id: 'c1', message: 'init', parents: [] },
          c2: { id: 'c2', message: 'wip: navbar', parents: ['c1'] },
          c3: { id: 'c3', message: 'fix: null token', parents: ['c2'] },
          c4: { id: 'c4', message: 'wip: table', parents: ['c3'] },
        },
        branches: { main: 'c1', feature: 'c4' },
        remoteBranches: { 'origin/main': 'c1' },
        head: { type: 'branch', ref: 'main' },
        nextSeq: 5,
        commandCount: 0,
      },
      gitQuickCommands: [
        'git status',
        'git log',
        'git cherry-pick c3',
        'git reset --soft HEAD~1',
      ],
    },
    validation_payload: {
      gitTarget: {
        requiredHeadBranch: 'main',
        requiredBranches: {
          main: { minCommitsFromRoot: 2, expectedParents: 1 },
          feature: { minCommitsFromRoot: 4 },
        },
        requireLinearHistoryOn: ['main'],
        parCommands: 2,
      },
    },
    hints: [
      'Do NOT merge the whole `feature` branch—`c2` and `c4` are unfinished!',
      'Check which branch is currently active: you are already on `main`.',
      'Run `git cherry-pick c3` to copy ONLY `c3` cleanly onto `main`.',
    ],
    approaches: {
      naive: {
        title: 'Merge Entire Feature Branch',
        summary: 'Pulls broken `c2` and `c4` into production `main`.',
        code: `git merge feature # Deploys unfinished WIP!`,
      },
      optimal: {
        title: 'Surgical Cherry-Pick',
        summary: 'Applies only `c3` cleanly onto `main` with linear history.',
        code: `git cherry-pick c3`,
      },
    },
    company_tags: ['Amazon', 'Atlassian', 'Infosys SP', 'TCS Digital'],
    interview_followup:
      'Why does `git cherry-pick` generate a DIFFERENT commit hash (`c5`) than the original `c3`?',
  },
  {
    problem_id: 'core-git-core-03',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Core',
    benchmark_source_style: 'Git Undo & Safety Rules',
    topic: 'git reset (--soft, --mixed, --hard) vs git revert',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      '`reset --soft` keeps staged changes; `--mixed` keeps files unstaged; `--hard` WIPES working files; shared pushed commits MUST ALWAYS use `git revert <sha>`!',
    real_world_analogy:
      '**`reset`** is tearing pages out of your private notebook (fine if nobody photocopied it yet!); **`revert`** is writing a new correction entry at the bottom of a public ledger (`"Cancel invoice #42"`) so nobody else’s copy conflicts!',
    concept_explanation_md: `The most crucial safety question in Git interviews: **How do you undo commits locally vs after pushing to a shared branch?**

| Command | Branch Pointer | Staging Index | Working Tree Files | Public Shared Branch Safe? |
| :--- | :--- | :--- | :--- | :--- |
| **\`git reset --soft HEAD~1\`** | Moves back 1 | **KEPT (Staged)** | **KEPT** | Local-only rewrite |
| **\`git reset --mixed HEAD~1\`** (default) | Moves back 1 | Cleared (Unstaged) | **KEPT** | Local-only rewrite |
| **\`git reset --hard HEAD~1\`** | Moves back 1 | Cleared | **WIPED!** | Dangerous! |
| **\`git revert <sha>\`** | Moves forward +1 | Clean inverse | Clean inverse | **YES! Preserves history!** |`,
    concept_diagram: `Before: c1 <--- c2 <--- c3 (bad commit ALREADY pushed to shared main!)
  |-- git reset --hard c2:  Rewrites c3 away! Breaks teammates! Requires dangerous --force!
  |-- git revert c3:        c1 <--- c2 <--- c3 <--- c4("Revert c3")  (Fast-forward push works cleanly!)`,
    key_terms: [
      {
        term: 'git reflog',
        definition: 'Local safety net recording every recent HEAD movement (~90 days) so even accidental `reset --hard` commits can usually be rescued!',
      },
    ],
    worked_example_md: `Suppose you committed a typo *locally* (not pushed yet) and want to tweak the code and keep your edits in Working Tree ready to re-stage selectively: run **\`git reset --mixed HEAD~1\`** (or \`--soft\` to amend/re-commit immediately).
If the buggy commit was **already pushed** to \`origin/main\`, run **\`git revert <sha>\`** and push cleanly!`,
    common_mistakes: [
      'Using `git reset` on a shared branch and `git push --force` (corrupts teammates’ branches!).',
      'Thinking `git reset --soft` deletes your uncommitted edits—it leaves BOTH Working Tree AND Staging Index intact!',
    ],
    lmn_summary_md:
      '- **Soft:** Keeps staged; **Mixed (default):** Unstages, keeps working edits; **Hard:** Wipes edits.\n- Already pushed to shared `main`? ALWAYS use **`git revert`**, never `reset`!',
    schema_seed_id: null,
    prompt_text:
      'A buggy commit `c9` was ALREADY pushed to the shared `origin/main` branch used by 12 teammates. Meanwhile, separately on your own private unpushed local branch, you want to undo your last commit while keeping its code edits in your Staging Area to edit commit message/combine changes. Which two commands match these two cases?',
    starter_payload: {
      options: [
        '`git reset --hard c8 && git push --force` for `origin/main`, and `git revert HEAD` locally.',
        '`git revert c9` followed by normal `git push` for shared `origin/main`, and `git reset --soft HEAD~1` on your private unpushed branch.',
        '`git reset --soft c9` on `origin/main`, and `git reset --hard HEAD~1` to keep staged edits.',
        '`git cherry-pick c8` for both scenarios.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Rewriting shared `origin/main` breaks teammates, and `reset --hard` deletes work!',
        'Correct: `git revert` preserves shared history safely with an inverse commit, while `reset --soft HEAD~1` undoes an unpushed local commit leaving changes staged.',
        'Incorrect: `reset --hard` wipes staging and working directory completely.',
        'Incorrect: `cherry-pick` copies forward commits, not undo-while-staged.',
      ],
    },
    hints: [
      'Rule 1: Never rewrite already-pushed shared public history—use `git revert`.',
      'Rule 2: To undo a private local commit while keeping its changes ALREADY staged, pick `--soft`.',
      'Combine `git revert c9` (shared `origin/main`) with `git reset --soft HEAD~1` (private branch).',
    ],
    approaches: {
      naive: {
        title: 'Force Reset on Shared Main',
        summary: 'Desynchronizes every teammate’s local `main` clone.',
        code: `git reset --hard HEAD~1 && git push --force # Dangerous!`,
      },
      optimal: {
        title: 'Revert Shared + Soft Reset Private',
        summary: 'Zero shared-history corruption and zero lost staged edits.',
        code: `git revert c9 && git push  // On shared main\ngit reset --soft HEAD~1    // Unpushed local only`,
      },
    },
    company_tags: ['Amazon', 'Atlassian', 'TCS Digital', 'Infosys SE'],
    interview_followup:
      'If someone accidentally runs `git reset --hard HEAD~2` locally and deletes unpushed work, how can `git reflog` recover it?',
  },
  {
    problem_id: 'core-git-core-04',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Core',
    benchmark_source_style: 'Interactive Git 3-Way Merge & Revert Lab',
    topic: '3-Way Merge & Safe Public Revert (CLI Lab)',
    difficulty: 'Moderate',
    sandbox_type: 'git_dag_cli',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Diverged branches (`main` at `c2`, `hotfix` at `c3` from `c1`) create a **2-parent 3-Way Merge commit**; undoing a mistake on shared `main` uses **`git revert`** (creating a new inverse commit) instead of rewriting history!',
    real_world_analogy:
      'Combining two team edits (`git merge hotfix`) ties both branches into one combined milestone; if you discover a bug later on a shared milestone, `git revert` writes an official correction commit forward instead of erasing shared history.',
    concept_explanation_md: `Practice two everyday team Git operations inside the interactive graph:
1. **3-Way Merge (\`git merge hotfix\`):** Because \`main\` (\`c2\`) and \`hotfix\` (\`c3\`) diverged from common base \`c1\`, Git creates a **2-parent merge commit** (\`c4\`).
2. **Safe Public Undo (\`git revert c2\`):** Creates a **brand-new forward commit** (\`c5\`) inverting \`c2\` while keeping \`c1, c2, c3, c4\` intact so teammates never hit force-push conflicts!`,
    concept_diagram: `Start: main(c1<-c2) & hotfix(c1<-c3)
  1) git merge hotfix  --> c4 (2-parent 3-way merge commit!)
  2) git revert c2     --> c5 (Revert commit safely on main!)`,
    key_terms: [
      {
        term: '2-Parent Merge Commit',
        definition: 'Commit generated by a 3-way merge pointing back to both the current branch tip and the merged branch tip.',
      },
      {
        term: 'git revert <commit>',
        definition: 'Non-destructive undo adding an inverse commit forward on the branch—safe for shared branches (`main`).',
      },
    ],
    worked_example_md: `Checked out on \`main\` (\`c2\`):
1. Run \`git merge hotfix\` -> creates 2-parent merge commit \`c4\`.
2. Run \`git revert c2\` -> creates safe inverse commit \`c5\` (\`Revert "bad config"\`) on \`main\`.`,
    common_mistakes: [
      'Running `git reset --hard c1` after `main` was already shared—use `git revert` so history only moves forward cleanly!',
    ],
    lmn_summary_md:
      '- Commands on `main`: `git merge hotfix` -> `git revert c2` (2 commands total!).',
    schema_seed_id: null,
    prompt_text:
      'You are checked out on shared `main` (`c2`, `"bad config"`), while branch `hotfix` (`c3`) diverged from `c1`. First merge `hotfix` into `main` (creating a 2-parent 3-way merge commit), then safely undo `c2` using `git revert c2` without rewriting history in <= 2 commands.',
    starter_payload: {
      gitInitial: {
        commits: {
          c1: { id: 'c1', message: 'init', parents: [] },
          c2: { id: 'c2', message: 'bad config', parents: ['c1'] },
          c3: { id: 'c3', message: 'hotfix: patch', parents: ['c1'] },
        },
        branches: { main: 'c2', hotfix: 'c3' },
        remoteBranches: { 'origin/main': 'c2' },
        head: { type: 'branch', ref: 'main' },
        nextSeq: 4,
        commandCount: 0,
      },
      gitQuickCommands: [
        'git status',
        'git log',
        'git merge hotfix',
        'git revert c2',
      ],
    },
    validation_payload: {
      gitTarget: {
        requiredHeadBranch: 'main',
        requiredBranches: {
          main: { minCommitsFromRoot: 5, expectedParents: 1 },
          hotfix: { minCommitsFromRoot: 2 },
        },
        requireMergedBranchInto: [{ source: 'hotfix', target: 'main' }],
        requireCommitMessagesOn: { main: ['Revert'] },
        parCommands: 2,
      },
    },
    hints: [
      'Check `HEAD`: you are already checked out on `main`.',
      'First run `git merge hotfix` to combine the diverged branch via 3-way merge.',
      'Then run `git revert c2` to add a non-destructive revert commit on `main`.',
    ],
    approaches: {
      naive: {
        title: 'Reset History Backwards',
        summary: 'Drops shared commits with `reset --hard`, requiring dangerous force pushes.',
        code: `git reset --hard c1 # Rewrites shared history!`,
      },
      optimal: {
        title: '3-Way Merge + Forward Revert',
        summary: 'Preserves full audit trail while cleanly undoing `c2`.',
        code: `git merge hotfix\ngit revert c2`,
      },
    },
    company_tags: ['Amazon', 'Atlassian', 'Infosys SE', 'TCS Digital'],
    interview_followup:
      'What happens if you try to `git revert` a 2-parent merge commit directly without passing `-m 1`?',
  },
  {
    problem_id: 'core-w6-git-01',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Visual Git Branch & Linear Rebase',
    topic: 'Feature Branch + Linear Rebase onto Main (CLI Lab)',
    difficulty: 'Moderate',
    sandbox_type: 'git_dag_cli',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Replaying your feature commits onto updated `main` (`git rebase main`) turns a divergent diamond into clean linear history enabling fast-forward merge!',
    real_world_analogy:
      'Imagine picking up your stack of sticky notes (`feature`) and moving them cleanly onto the end of today’s updated `main` notebook page so the timeline reads straight top-to-bottom without side loops.',
    concept_explanation_md: `When \`main\` advances (\`c2\`) while you built \`feature\` (\`c3\`) from \`c1\`:
- Running \`git merge feature\` directly creates a **2-parent merge bubble**.
- Instead, if \`feature\` is your private branch, **\`git rebase main\`** replays \`c3\` cleanly *after* \`c2\` (creating new commit \`c4\` with parent \`c2\`).
- Then switching back to \`main\` and running \`git merge feature\` performs a zero-bubble **Fast-Forward**!`,
    concept_diagram: `Before: main(c1<-c2) & feature(c1<-c3)    [Diverged!]
Rebase: git checkout feature; git rebase main  ---> main(c1<-c2) <--- feature(c4)
Merge:  git checkout main; git merge feature   ---> main, feature @ c4 (LINEAR!)`,
    key_terms: [
      {
        term: 'Golden Rule of Rebasing',
        definition: 'Rebase ONLY private unshared branches—NEVER rebase commits teammates already pulled from a shared branch!',
      },
    ],
    worked_example_md: `Step 1: \`git checkout feature\` -> Step 2: \`git rebase main\` -> Step 3: \`git checkout main\` -> Step 4: \`git merge feature\`.`,
    common_mistakes: [
      'Running `git rebase main` while STILL checked out on `main` (replays in the wrong direction!).',
    ],
    lmn_summary_md:
      '- Commands: `git checkout feature`, `git rebase main`, `git checkout main`, `git merge feature` (fast-forward).',
    schema_seed_id: null,
    prompt_text:
      'Local `main` moved ahead (`c2`) while `feature` has commit `c3` from `c1`. Rebase `feature` linearly onto `main`, then fast-forward `main` to include `feature` in <= 4 commands (no 2-parent merge commits).',
    starter_payload: {
      gitInitial: {
        commits: {
          c1: { id: 'c1', message: 'init', parents: [] },
          c2: { id: 'c2', message: 'main: hotfix', parents: ['c1'] },
          c3: { id: 'c3', message: 'feat: login', parents: ['c1'] },
        },
        branches: { main: 'c2', feature: 'c3' },
        remoteBranches: { 'origin/main': 'c1' },
        head: { type: 'branch', ref: 'main' },
        nextSeq: 4,
        commandCount: 0,
      },
      gitQuickCommands: [
        'git status',
        'git checkout feature',
        'git rebase main',
        'git checkout main',
        'git merge feature',
        'git log',
      ],
    },
    validation_payload: {
      gitTarget: {
        requiredHeadBranch: 'main',
        requiredBranches: {
          main: { minCommitsFromRoot: 3 },
          feature: { minCommitsFromRoot: 3 },
        },
        requireMergedBranchInto: [{ source: 'feature', target: 'main' }],
        requireLinearHistoryOn: ['main', 'feature'],
        parCommands: 4,
      },
    },
    hints: [
      'First switch to `feature` via `git checkout feature` or `git switch feature`.',
      'Run `git rebase main` so `feature` replays its commit directly on top of `c2`.',
      'Switch back (`git checkout main`) and run `git merge feature` (fast-forward).',
    ],
    approaches: {
      naive: {
        title: '3-Way Merge Bubble',
        summary: 'Creates a 2-parent merge commit on main, violating linear history.',
        code: `git merge feature`,
      },
      optimal: {
        title: 'Rebase + Fast-Forward Merge',
        summary: 'Replays feature linearly onto main tip and fast-forwards cleanly.',
        code: `git checkout feature\ngit rebase main\ngit checkout main\ngit merge feature`,
      },
    },
    company_tags: ['Infosys SP', 'Amazon', 'Atlassian'],
    interview_followup:
      'Why should you avoid rebasing commits already pushed to a shared `main` branch?',
  },
  {
    problem_id: 'core-w6-git-02',
    week_number: 5,
    domain: 'Git',
    pillar_id: 'git',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Remote Sync & Rejected Push Recovery',
    topic: 'Resolve Non-Fast-Forward Push Rejection & Remote Sync (CLI Lab)',
    difficulty: 'Moderate',
    sandbox_type: 'git_dag_cli',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'When `git push` rejects because `origin/main` moved ahead (`! [rejected]`), integrate upstream commits via `git pull` (or `fetch + rebase`) BEFORE running `git push`.',
    real_world_analogy:
      'Your teammate already posted update #4 onto the shared GitHub board while you wrote offline update #3. GitHub refuses to overwrite #4 until you pull #4 down, combine #3+#4 locally, and push the combined history cleanly.',
    concept_explanation_md: `Remote repositories reject non-fast-forward pushes whenever your local tip \`c3\` lacks upstream commits already accepted on \`origin/main\` (\`c4\`).

1. **\`git push\` fails:** \`! [rejected] main -> origin/main (fetch first)\`.
2. **Never blindly force push!** Instead run **\`git pull\`** (downloads \`c4\` and merges/integrates \`origin/main\` into your local \`main\`).
3. Now \`origin/main\` (\`c4\`) IS an ancestor of your local \`main\` -> **\`git push\`** succeeds cleanly!`,
    concept_diagram: `Local main: c1 <- c2 <- c3        origin/main: c1 <- c2 <- c4 (Teammate PR!)
  |-- git push  --> [REJECTED! c4 missing locally]
  |-- git pull  --> fetches c4, integrates into c5 (parents: c3, c4)
  |-- git push  --> [ACCEPTED!] origin/main advances to c5 cleanly!`,
    key_terms: [
      {
        term: 'Non-Fast-Forward Rejection',
        definition: 'Remote safety protection rejecting `git push` whenever the remote tip is not an ancestor of your pushed tip.',
      },
    ],
    worked_example_md: `Step 1: Run \`git pull\` (merges \`origin/main\` commit \`c4\` cleanly into \`main\`).
Step 2: Run \`git push\` -> updates \`origin/main\` to match \`main\` cleanly!`,
    common_mistakes: [
      'Panicking on `[rejected]` and running `git push --force`, which erases teammates’ commits from the remote branch!',
    ],
    lmn_summary_md: '- Commands: `git pull` (integrates `origin/main` `c4`) followed by `git push`!',
    schema_seed_id: null,
    prompt_text:
      'Your local `main` (`c3`) diverged from `origin/main` (`c4`). Integrate the remote commit into local `main` and push cleanly so `origin/main` matches `main` in <= 3 commands.',
    starter_payload: {
      gitInitial: {
        commits: {
          c1: { id: 'c1', message: 'init', parents: [] },
          c2: { id: 'c2', message: 'base api', parents: ['c1'] },
          c3: { id: 'c3', message: 'local feat', parents: ['c2'] },
        },
        remoteCommits: {
          c4: { id: 'c4', message: 'teammate PR', parents: ['c2'], remoteOnly: true },
        },
        branches: { main: 'c3' },
        remoteBranches: { 'origin/main': 'c4' },
        head: { type: 'branch', ref: 'main' },
        nextSeq: 5,
        commandCount: 0,
      },
      gitQuickCommands: [
        'git status',
        'git fetch',
        'git pull',
        'git push',
        'git log',
      ],
    },
    validation_payload: {
      gitTarget: {
        requiredHeadBranch: 'main',
        requiredBranches: {
          main: { minCommitsFromRoot: 4 },
        },
        requiredRemoteBranches: {
          'origin/main': 'match:main',
        },
        parCommands: 3,
      },
    },
    hints: [
      'Running `git push` right now fails because `c4` is missing from local `main`.',
      'Run `git pull` to fetch `c4` and merge `origin/main` into local `main`.',
      'Finish with `git push` so `origin/main` points to the updated local tip.',
    ],
    approaches: {
      naive: {
        title: 'Force Push Over Teammates',
        summary: 'Force-pushing wipes `c4` from origin history.',
        code: `git push --force # Dangerous on shared main!`,
      },
      optimal: {
        title: 'Pull Upstream + Push Cleanly',
        summary: 'Preserves teammate commit `c4` alongside local `c3`.',
        code: `git pull\ngit push`,
      },
    },
    company_tags: ['TCS Digital', 'Accenture', 'Capgemini'],
    interview_followup:
      'What is the safer difference between `git fetch` + `git rebase origin/main` vs `git pull`?',
  },

  // =====================================================================
  // PILLAR 6: System Design (Week 6) — Foundation -> Core -> Interview / Advanced
  // =====================================================================
  {
    problem_id: 'core-sd-fnd-01',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Foundation',
    benchmark_source_style: 'System Design Building Blocks',
    topic: 'Latency vs Throughput & Vertical vs Horizontal Scaling',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Latency = time to finish 1 request (ms); Throughput = total requests handled per second (RPS); Horizontal Scaling distributes stateless servers for unlimited capacity & high availability.',
    real_world_analogy:
      '**Latency** is how fast ONE car drives through a toll lane (`50 ms`); **Throughput** is how many total cars pass the toll plaza per minute (`10,000 QPS`). Buying a faster racecar cuts Latency; opening 10 toll booths (**Horizontal Scaling**) boosts Throughput!',
    concept_explanation_md: `Every System Design interview starts by measuring speed and capacity cleanly:

### 1. Latency vs Throughput
- **Latency (Response Time):** Duration from sending request to receiving first/full response (\`p50\`, \`p95\`, \`p99\` milliseconds). Why \`p99\` matters more than Mean: one 5-second tail outlier hides behind fast \`20ms\` medians!
- **Throughput (QPS / RPS):** Operations completed per second. High throughput does NOT automatically mean low latency (batch jobs have huge throughput and high latency!).

### 2. Vertical (Scale Up) vs Horizontal Scaling (Scale Out)
| Dimension | Vertical Scaling (Bigger Box) | Horizontal Scaling (More Boxes) |
| :--- | :--- | :--- |
| **Action** | Upgrade CPU/RAM/NVMe on 1 VM | Add \`N\` commodity stateless servers behind a Load Balancer |
| **Single Point of Failure** | **Yes** (machine crash = 100% outage) | **No** (healthy servers absorb traffic automatically) |
| **Complexity** | Zero distributed state bugs | Must externalize sessions (store JWT/Redis, not local RAM!) |`,
    concept_diagram: `Vertical (Scale Up):    [ 4vCPU ] ---> [ 128vCPU ]  (Hits ceiling + SPOF!)
Horizontal (Scale Out): Load Balancer ---> [Server 1] + [Server 2] + [Server 3] ... (Stateless!)`,
    key_terms: [
      {
        term: 'Stateless Server Requirement',
        definition: 'App servers store session/cart state in Redis or PostgreSQL (NOT server RAM) so any server can serve any user request.',
      },
      {
        term: 'p99 Tail Latency',
        definition: 'The latency threshold faster than 99% of requests—exposes worst-case spikes invisible in simple averages.',
      },
    ],
    worked_example_md: `Your college placement portal stores uploaded session data inside server memory (\`const sessions = {}\`) on 1 Node server. When traffic triples during campus hiring, adding 3 extra servers behind Nginx causes random logouts because Server 2 doesn’t share Server 1’s RAM!
Moving sessions into **Redis** (or signed stateless **JWT** cookies) makes the API **Stateless** and ready for Horizontal Scaling.`,
    common_mistakes: [
      'Trying to scale horizontally while keeping user sessions or uploaded temp images inside local app server RAM/disk.',
    ],
    lmn_summary_md:
      '- **Latency** = single-request delay (ms); **Throughput** = volume per second (RPS).\n- Horizontal scaling removes Single Points of Failure ONLY when web servers are **Stateless**.',
    schema_seed_id: null,
    prompt_text:
      'An e-commerce API runs on 1 server storing shopping carts inside an in-memory JavaScript `Map()`. Before adding 4 more app instances behind a Load Balancer (**Horizontal Scaling**) to boost peak **Throughput**, what architectural change is mandatory?',
    starter_payload: {
      options: [
        'Upgrade CPU cores on the first server instead and remove the Load Balancer.',
        'Externalize cart/session state into a shared store like Redis or PostgreSQL so all app instances remain strictly Stateless.',
        'Configure servers to sync RAM `Map()` keys with each other over P2P broadcasts on every request.',
        'Increase TCP timeout from 30 seconds to 10 minutes.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Vertical scaling hits a hard single-machine ceiling and keeps a Single Point of Failure.',
        'Correct: Externalizing session/cart state to shared Redis/DB makes each API instance Stateless so any request works on any node cleanly.',
        'Incorrect: Full-mesh RAM sync does not scale and causes race conditions.',
        'Incorrect: Timeouts worsen resource exhaustion without fixing multi-server state divergence.',
      ],
    },
    hints: [
      'What happens when Request 1 adds to Server A’s `Map()` and Request 2 lands on Server B?',
      'Any stateful data inside local process memory breaks horizontal load balancing!',
      'Make app servers Stateless by externalizing cart/session state to Redis or PostgreSQL.',
    ],
    approaches: {
      naive: {
        title: 'Local In-Memory State per Instance',
        summary: 'Breaks user sessions whenever Load Balancer switches servers.',
        code: `const localCart = new Map(); // Fails horizontally!`,
      },
      optimal: {
        title: 'Stateless Tiers + External Shared Redis/DB',
        summary: 'Enables elastic horizontal autoscaling and zero-downtime deploys.',
        code: `await redis.hset(\`cart:\${userId}\`, itemId, qty);`,
      },
    },
    company_tags: ['TCS Digital', 'Infosys SE', 'Accenture', 'Amazon'],
    interview_followup:
      'Why is tracking `p99` latency better than tracking `mean` (average) latency on customer-facing APIs?',
  },
  {
    problem_id: 'core-sd-fnd-02',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Foundation',
    benchmark_source_style: 'Load Balancing & Caching Fundamentals',
    topic: 'Load Balancers (L4 vs L7) & Caching (Cache-Aside, Write-Through, TTL, LRU)',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Cache-Aside checks RAM (`Redis`) first and falls back to DB on miss with a TTL expiry; L7 Load Balancers inspect HTTP paths/headers, while L4 routes pure IP/Port fast.',
    real_world_analogy:
      'Keep your top 20 exam formulas on a sticky note on your desk (**Redis Cache**) with a `10-min` validity check (**TTL**) instead of opening a heavy 900-page textbook in the library (**PostgreSQL Disk**) for every lookup! When desk space runs out, throw away the least recently used card (**LRU Eviction**).',
    concept_explanation_md: `### 1. Load Balancers (Round Robin, Least Connections, L4 vs L7)
- **L4 Load Balancer:** Routes raw TCP/UDP packets by IP + Port without decrypting HTTP (ultra-fast hardware/kernel throughput).
- **L7 Load Balancer (Nginx / AWS ALB):** Terminates TLS and reads URLs/headers (e.g., send \`/api/payments/*\` to Payments cluster, \`/static/*\` to CDN), runs health checks, and spreads traffic via **Round Robin** or **Least Connections**.

### 2. Core Caching Patterns & Eviction
- **Cache-Aside (Lazy Loading — Most Common!):**
  1. App checks \`Redis\`. If **HIT**, return immediately (\`~1ms\`).
  2. If **MISS**, read DB (\`~15-50ms\`), write to Redis with **\`TTL\`** (e.g. \`300s\`) so stale data expires eventually, and return!
- **Write-Through:** Every write goes synchronously to Cache + DB together -> never stale, slightly slower writes.
- **Eviction (LRU vs LFU):** When Redis RAM fills up, **LRU** evicts the *Least Recently Used* key; **LFU** evicts *Least Frequently Used*.`,
    concept_diagram: `Client -> L7 LB (/api/products) -> App Server -> [1. GET Redis Cache]
                                                      |-- HIT: Return in ~1ms!
                                                      |-- MISS -> [2. Query PostgreSQL]
                                                               -> [3. SETEX Redis TTL=300s]`,
    key_terms: [
      {
        term: 'Cache-Aside + TTL',
        definition: 'App loads cache lazily on read miss and sets Time-To-Live so memory doesn’t stay stale forever.',
      },
      {
        term: 'Cache Stampede (Thundering Herd)',
        definition: 'When a super-hot cache key expires and 10,000 concurrent requests miss at once and slam the DB—mitigated via request coalescing / mutex locks or jittered TTLs.',
      },
    ],
    worked_example_md: `Suppose 95% of requests read the same trending product catalog (\`10,000 RPS\`), while DB supports \`2,000 RPS\`.
- Without Cache: DB saturates immediately at \`5x\` capacity!
- With **Cache-Aside Redis (95% hit rate)**: Redis serves \`9,500 RPS\` in sub-millisecond RAM, and PostgreSQL handles just \`500 RPS\` comfortably!`,
    common_mistakes: [
      'Caching entries WITHOUT a `TTL` or explicit invalidation on write (showing stale prices forever!).',
      'Caching unbounded user-specific one-off responses in limited Redis RAM (pollutes hot keys!).',
    ],
    lmn_summary_md:
      '- **L4 LB:** TCP IP/Port; **L7 LB:** HTTP path/cookies/SSL termination.\n- **Cache-Aside:** Check Redis -> DB on miss -> populate with **TTL**; evict old entries via **LRU**.',
    schema_seed_id: null,
    prompt_text:
      'Your product catalog experiences `20,000` reads/sec vs only `50` price updates/min, overwhelming PostgreSQL. You deploy Redis using **Cache-Aside** with **LRU eviction**. What happens on a Cache Miss, and why MUST you attach a `TTL`?',
    starter_payload: {
      options: [
        'On Cache Miss, return 404 to the user; TTL automatically doubles RAM.',
        'On Cache Miss, the App reads PostgreSQL, writes the result into Redis with a TTL so stale data expires automatically, and LRU evicts cold entries if Redis RAM fills up.',
        'Write-Through bypasses Redis completely on reads.',
        'L4 Load Balancers inspect JSON bodies inside Redis before routing.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Cache misses fall back to the Database transparently, and TTL limits staleness.',
        'Correct: Cache-Aside lazily hydrates Redis from PostgreSQL on misses with bounded TTLs while LRU protects cache RAM bounds.',
        'Incorrect: Write-Through keeps cache warm on writes so reads hit Redis.',
        'Incorrect: L4 operates on Transport IP/Port, not HTTP/JSON payloads.',
      ],
    },
    hints: [
      'Trace Cache-Aside reads: App checks Redis first before touching PostgreSQL.',
      'On Cache Miss, App queries PostgreSQL, caches the row in Redis, and returns it.',
      'Attach a TTL so stale values expire automatically, while LRU evicts cold keys when RAM fills up.',
    ],
    approaches: {
      naive: {
        title: 'Direct Read Hit DB Always',
        summary: 'Sends all 20,000 RPS directly to disk/CPU-bound SQL.',
        code: `SELECT * FROM catalog WHERE id = $1; // 20k QPS crash!`,
      },
      optimal: {
        title: 'Cache-Aside Redis + TTL + Invalidation',
        summary: 'Absorbs 95%+ hot reads in RAM with bounded staleness.',
        code: `val = redis.get(k) or db.fetch(k); redis.set(k, val, ex=300)`,
      },
    },
    company_tags: ['Amazon', 'Flipkart', 'Infosys SE', 'Accenture'],
    interview_followup:
      'What is a **Cache Penetration / Stampede** problem, and how do Null-Caching / Bloom Filters / Lock Coalescing prevent DB collapse?',
  },
  {
    problem_id: 'core-sd-fnd-03',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Foundation',
    benchmark_source_style: 'Database Architecture Trade-Offs',
    topic: 'SQL vs NoSQL Trade-Offs & CAP Theorem Intuition',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Choose **SQL** for relational joins & strict ACID integrity (banking, orders); choose **NoSQL** for flexible schemas, massive write throughput, or key-value caching; CAP says on network partition (`P`), pick `CP` or `AP`.',
    real_world_analogy:
      '**SQL** is a strict Excel bank ledger where every invoice ID MUST match a valid customer ID (**ACID + Schema**). **NoSQL** is a JSON file folder where each user profile can freely store different shapes at huge speed.',
    concept_explanation_md: `Don’t fall for "NoSQL is always faster than SQL"—top companies run **PostgreSQL/MySQL + Redis + specialized stores** side by side:

| Dimension | SQL (PostgreSQL, MySQL) | NoSQL (MongoDB, DynamoDB, Cassandra, Redis) |
| :--- | :--- | :--- |
| **Data Model** | Fixed tabular schema + Foreign Key Joins | Document (JSON), Key-Value, Wide-Column, or Graph |
| **Transactions** | Strong multi-row **ACID** guarantees | Tunable / eventual consistency (often single-doc atomic) |
| **Scaling Style** | Scale Up + Read Replicas + Sharding | Built-in horizontal partitioning across clusters |
| **Best Fit** | Orders, UPI payments, Inventory, ERP, Auth | IoT telemetry logs, Product catalogs with varied attributes, Chat feeds, Sessions |

### CAP Theorem (Brewer’s Theorem)
In a distributed system facing a **Network Partition (\`P\`)** (when nodes cannot talk to each other), you MUST trade off:
- **\`CP\` (Consistency + Partition Tolerance):** Reject/error writes on the isolated minority node so nobody reads stale data (e.g., Bank balance, Zookeeper).
- **\`AP\` (Availability + Partition Tolerance):** Both sides keep serving reads/writes and reconcile conflicts later (e.g., Social media likes, Amazon shopping cart).`,
    concept_diagram: `Network Partition (P) splits Node A <-/ /-> Node B:
  |-- Pick CP (Banking): Reject stale reads/writes on minority side (Safe accuracy!)
  |-- Pick AP (Feeds):   Keep serving slightly stale likes (Always stays online!)`,
    key_terms: [
      {
        term: 'Eventual Consistency',
        definition: 'AP guarantee that if no new writes occur, all replicas converge to the same value asynchronously within milliseconds/seconds.',
      },
    ],
    worked_example_md: `Suppose you are designing a **Bank Wallet + Transaction Ledger** alongside a **Real-Time IoT Sensor Clickstream**:
- **Wallet Ledger:** Must NEVER double-spend during concurrent transfers -> **SQL (PostgreSQL ACID, CP)**!
- **IoT Clickstream (100k writes/sec, varying sensor fields):** Schema changes weekly and joins aren’t needed -> **NoSQL Wide-Column/Document (e.g. Cassandra/DynamoDB)**!`,
    common_mistakes: [
      'Saying CAP lets a distributed database drop "P" (Network Partitions)—real cloud networks ALWAYS experience packet drops/splits, so practical systems choose between **CP** and **AP** during partitions!',
    ],
    lmn_summary_md:
      '- **SQL:** Joins, strict schemas, ACID money transfers (`CP`).\n- **NoSQL:** Flexible docs, extreme horizontal write scale (`AP` / tunable).\n- Real distributed systems always tolerate **`P`** and trade off **`C` vs `A`**.',
    schema_seed_id: null,
    prompt_text:
      'You are choosing data stores for a ride-hailing startup: Service A settles driver payouts and wallet balances (zero tolerance for double-spends), while Service B stores 50,000 GPS pings per second with varying device metadata. Which choice fits best?',
    starter_payload: {
      options: [
        'Use Redis in-memory without persistence for driver payouts, and normalized 5NF SQL joins for raw GPS pings.',
        'Use ACID Relational SQL (PostgreSQL/MySQL) for driver payouts/wallets (`CP`), and high-write NoSQL (Cassandra/DynamoDB/TimeSeries) for GPS telemetry.',
        'Use SQL only inside client browser LocalStorage.',
        'Pick CA under CAP theorem by disabling network links.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Volatile in-memory Redis risks financial loss, while 50k/sec GPS writes bottleneck single-primary relational joins.',
        'Correct: Strong ACID relational SQL guarantees exact financial correctness while horizontally partitioned NoSQL absorbs high-throughput flexible GPS streams cleanly.',
        'Incorrect: Client storage cannot enforce global ledger consistency.',
        'Incorrect: Network partitions (`P`) are unavoidable in distributed hardware.',
      ],
    },
    hints: [
      'Financial wallet settlements require strict ACID guarantees and zero double-spend (`CP`).',
      '50k/sec GPS sensor pings with flexible metadata need horizontal write partitioning (`NoSQL`).',
      'Use Polyglot Persistence: PostgreSQL/MySQL for payouts + Cassandra/DynamoDB for GPS telemetry.',
    ],
    approaches: {
      naive: {
        title: 'One-Size-Fits-All Store',
        summary: 'Pushes financial transfers into eventual NoSQL or 50k pings/sec into one SQL table.',
        code: `Polyglot Persistence avoids bottlenecks cleanly!`,
      },
      optimal: {
        title: 'Polyglot Persistence (SQL for ACID + NoSQL for Write Scale)',
        summary: 'Matches each data model to the workload’s consistency & throughput needs.',
        code: `Wallets -> PostgreSQL (ACID) | GPS Pings -> Cassandra/DynamoDB`,
      },
    },
    company_tags: ['Amazon', 'TCS Digital', 'Infosys SE', 'Wipro'],
    interview_followup:
      'Why does the **PACELC** theorem extend CAP cleanly for normal non-partitioned operation (`Latency vs Consistency`)?',
  },
  {
    problem_id: 'core-sd-fnd-04',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Foundation',
    benchmark_source_style: 'Backend API Design Drill',
    topic: 'REST API Design, Cursor vs Offset Pagination & Rate Limiting',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Avoid deep `OFFSET 100000` (scans & discards 100k rows and skips items on live inserts)—use **Cursor/Keyset Pagination** (`WHERE id < cursor LIMIT 20`) plus `429` Rate Limiting.',
    real_world_analogy:
      '**Offset Pagination** (`OFFSET 1000`) is counting 1,000 pages from Page 1 every time you flip a book; **Cursor Pagination** (`WHERE id > last_bookmark`) keeps a bookmark ribbon right at the next row (`O(log N)` B+Tree index jump)!',
    concept_explanation_md: `### 1. Clean RESTful API Conventions
- Nouns, not verbs: \`GET /v1/orders/42\`, \`POST /v1/orders\`, \`DELETE /v1/orders/42\`.
- Always bound list responses via **Pagination** (never return 1,000,000 rows in one JSON payload!).

### 2. Offset vs Cursor (Keyset) Pagination
- \`SELECT ... LIMIT 20 OFFSET 100000\`: PostgreSQL STILL scans all \`100,020\` rows and throws away the first 100k (super slow on deep feeds + duplicates/skips rows when new posts arrive!).
- **Cursor Pagination (\`WHERE id < last_id ORDER BY id DESC LIMIT 20\`):** Jumps via Primary Key B+Tree index directly to \`last_id\` in constant \`O(log N)\` time!

### 3. Rate Limiting Basics
Protect APIs from DDoS/scraping using **Token Bucket** or **Sliding Window** counters per \`user_id\`/\`IP\` in Redis -> reject bursts cleanly with **\`HTTP 429 Too Many Requests\`** + \`Retry-After\` header.`,
    concept_diagram: `Offset: SELECT * ... LIMIT 20 OFFSET 100000  --> DB scans 100,020 rows!
Cursor: SELECT * WHERE id < 95400 ORDER BY id DESC LIMIT 20 --> B+Tree seeks 95400 & reads just 20 rows!`,
    key_terms: [
      {
        term: 'Cursor / Keyset Pagination',
        definition: 'Stateless token pointing to the last item’s indexed sort key (`WHERE created_at, id < cursor`), fast at any depth.',
      },
      {
        term: 'HTTP 429 Too Many Requests',
        definition: 'Standard rate-limiting status informing clients to back off via `Retry-After`.',
      },
    ],
    worked_example_md: `On an Instagram-like infinite feed with 50M rows:
- Page 5,000 using \`OFFSET 100000\` scans 100k rows AND duplicates posts if 2 new photos get inserted while scrolling.
- Passing \`?cursor=post_88210&limit=20\` runs an index range scan reading ONLY 20 rows cleanly!`,
    common_mistakes: [
      'Returning `500 Internal Server Error` or `403` when throttled—use `429 Too Many Requests`.',
      'Using `OFFSET` for infinite-scroll real-time feeds.',
    ],
    lmn_summary_md:
      '- **REST:** Resource nouns + HTTP verbs + bounded payloads.\n- **Deep Infinite Feeds:** **Cursor/Keyset Pagination** (`O(log N)`) beats `OFFSET` (`O(N)`).\n- **Rate Limit exceeded:** Return `429 Too Many Requests`.',
    schema_seed_id: null,
    prompt_text:
      'Users scrolling down a 10-million-row real-time activity feed experience 4-second page loads at page 500 AND see duplicate items when new posts arrive. The API currently uses `LIMIT 20 OFFSET page*20`. What upgrade fixes BOTH bugs?',
    starter_payload: {
      options: [
        'Switch to Cursor/Keyset Pagination (`WHERE id < last_seen_id ORDER BY id DESC LIMIT 20`) backed by an index.',
        'Switch to `SELECT *` without `ORDER BY`.',
        'Increase `LIMIT` from `20` to `20,000`.',
        'Wrap `OFFSET` inside a HTTP `429` retry loop.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 0,
      scenarioExplanations: [
        'Correct: Keyset/Cursor pagination seeks the indexed boundary `last_seen_id` cleanly in O(log N) without rescanning discarded rows or drifting on new inserts.',
        'Incorrect: Skipping `ORDER BY` makes page order undefined across scans.',
        'Incorrect: Giant payloads worsen latency and memory pressure.',
        'Incorrect: HTTP 429 handles rate limiting, not deep SQL offset scans.',
      ],
    },
    hints: [
      'Why does `OFFSET 10000` slow down AND shift rows when a new post enters row #1?',
      'Because the database scans and discards all 10,000 skipped rows on every page turn!',
      'Keyset/Cursor pagination (`WHERE id < last_seen_id ORDER BY id DESC LIMIT 20`) seeks the B+Tree index directly.',
    ],
    approaches: {
      naive: {
        title: 'Deep OFFSET Pagination',
        summary: 'Scans and discards previous N rows and drifts on concurrent inserts.',
        code: `SELECT id, body FROM posts ORDER BY id DESC LIMIT 20 OFFSET 10000;`,
      },
      optimal: {
        title: 'Indexed Cursor / Keyset Seek',
        summary: 'Constant-time B+Tree seek for stable infinite scrolling.',
        code: `SELECT id, body FROM posts WHERE id < :cursor ORDER BY id DESC LIMIT 20;`,
      },
    },
    company_tags: ['Amazon', 'Flipkart', 'Accenture', 'Infosys SE'],
    interview_followup:
      'What trade-off does Cursor Pagination have when users specifically need UI page-number buttons ("Jump directly to Page 47")?',
  },
  {
    problem_id: 'core-sd-core-01',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Core',
    benchmark_source_style: 'Distributed Data Scaling',
    topic: 'DB Replication, Horizontal Sharding & Consistent Hashing',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Read Replicas scale reads (mind replication lag!); Horizontal Sharding splits writes across DBs; **Consistent Hashing** moves only `~K/N` keys when adding/removing a shard instead of `~100%` under `key % N`!',
    real_world_analogy:
      'If 4 lockers store books by `book_id % 4`, buying a 5th locker forces moving almost EVERY book! **Consistent Hashing** arranges servers around a `0–360°` clock ring—adding 1 new server only takes slices from its immediate clockwise neighbor (`1/N` of the keys)!',
    concept_explanation_md: `When one PostgreSQL server cannot handle all traffic:
1. **Leader-Follower Replication:** One Leader handles writes and streams WAL logs to multiple Read Replicas (scales reads, beware **Replication Lag**—user creates profile, refreshes immediately, and reads an out-of-date Follower unless pinned briefly to Leader!).
2. **Horizontal Sharding:** Splits huge tables row-wise across independent database servers (e.g., Shard A holds users 1–1M, Shard B holds 1M–2M).
3. **Why Naive \`hash(key) % N\` Breaks on Resize:** Changing \`N = 4 -> 5\` changes \`key % 4 != key % 5\` for ~80% of all keys—causing a massive cache/DB miss storm!
4. **Consistent Hashing Ring (+ Virtual Nodes):** Maps both *Server IDs* and *Keys* onto a circular hash ring \`[0 .. 2^32 - 1]\`. Walking clockwise finds the assigned server. Adding/removing a node ONLY remaps **\`~K/N\`** neighboring keys cleanly!`,
    concept_diagram: `Consistent Hash Ring (0 -> 2^32 - 1):
         [Node A @ 0]
       /              \\
[Key k4]              [Key k1] -> walks clockwise -> hits [Node B @ 120]
       \\              /
         [Node C @ 240]
Add Node D @ 60? ONLY keys between (0, 60] move from B to D! Nodes A & C move 0 keys!`,
    key_terms: [
      {
        term: 'Virtual Nodes (VNodes)',
        definition: 'Placing multiple virtual tokens per physical server around the hash ring so load balances evenly even with few servers.',
      },
      {
        term: 'Read-Your-Own-Writes Consistency',
        definition: 'Routing a user’s reads to the Leader DB for a few seconds right after they perform a write to hide Replica lag.',
      },
    ],
    worked_example_md: `Suppose Redis holds 40M cached profiles across \`4\` nodes (\`hash(id) % 4\`), and you scale out to \`5\` nodes.
- With \`% N\`: roughly \`4/5 = 80%\` of keys miss and flood PostgreSQL at once!
- With **Consistent Hashing**: roughly \`1/5 = 20%\` (\`K/N\`) remap cleanly while the other 80% keep hitting warm cache!`,
    common_mistakes: [
      'Trying to run cross-shard `JOIN`s after sharding—joins across physical servers become painfully slow networks hops; keep related entities co-located on the same Shard Key (e.g. `tenant_id` or `user_id`)!',
    ],
    lmn_summary_md:
      '- **Replication** scales reads (mind *replication lag*); **Sharding** scales writes & storage.\n- **Consistent Hashing** remaps only **`~K/N`** keys on resize (+ **Virtual Nodes** prevent skew hotspots).',
    schema_seed_id: null,
    prompt_text:
      'A 4-node Redis cache cluster routes keys via `hash(user_id) % 4`. When adding a 5th node during peak sale traffic, nearly 80% of cache requests miss simultaneously and overload the SQL database. Why did this happen, and what fixes it permanently?',
    starter_payload: {
      options: [
        'Because modulo `% N` changed almost every key’s destination; replace `% N` with a **Consistent Hashing Ring** (with virtual nodes) so only `~K/N` (20%) of keys remap.',
        'Because Redis does not support LRU eviction with 5 servers.',
        'Switch all reads directly to Read Followers with 0 indexes.',
        'Shard PostgreSQL tables using `RANDOM()` on every query.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 0,
      scenarioExplanations: [
        'Correct: Changing the divisor in `hash % N` breaks nearly all modulo buckets, whereas Consistent Hashing isolates key migration cleanly to `~K/N` keys.',
        'Incorrect: LRU works independently per Redis node; the problem is client routing instability.',
        'Incorrect: Bypassing cache completely worsens DB overload.',
        'Incorrect: Random sharding makes deterministic lookups impossible.',
      ],
    },
    hints: [
      'Check `10 % 4 = 2` vs `10 % 5 = 0`, `11 % 4 = 3` vs `11 % 5 = 1`—almost every key shifted nodes!',
      'Why? Modulo `% N` ties every key bucket strictly to the total cluster size `N`.',
      'Consistent Hashing puts servers & keys on a ring so only neighboring `~K/N` (20%) keys migrate.',
    ],
    approaches: {
      naive: {
        title: 'Modulo hash(key) % N Routing',
        summary: 'Invalidates ~80% of cache keys whenever cluster size N changes.',
        code: `node = nodes[hash(key) % len(nodes)]`,
      },
      optimal: {
        title: 'Consistent Hashing Ring + VNodes',
        summary: 'Limits remapping to ~1/N keys and balances load smoothly.',
        code: `node = ring.clockwiseCeiling(hash(key))`,
      },
    },
    company_tags: ['Amazon', 'Flipkart', 'Infosys SP', 'Atlassian'],
    interview_followup:
      'What happens on a Consistent Hash Ring without **Virtual Nodes** if 3 servers hash closely on one half of the circle, or if Celebrity `user_id` gets 100x traffic (*Hot Key*)?',
  },
  {
    problem_id: 'core-sd-core-02',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Core',
    benchmark_source_style: 'Async Architecture & Media Storage',
    topic: 'Message Queues (Async Workers), DLQ, CDN & Object Storage',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Move slow non-blocking work (email/PDF/video encoding) to **Async Message Queues (Kafka/RabbitMQ)** + **Dead-Letter Queues**, and serve media via **S3 Object Storage + Edge CDN**.',
    real_world_analogy:
      'At a busy coffee counter, the cashier doesn’t brew your espresso and toast your sandwich while everyone behind waits—they print a ticket onto the kitchen **Queue (Kafka)** and return `"Order #42 confirmed!"` in 10ms while background baristas (**Workers**) finish the prep!',
    concept_explanation_md: `### 1. Synchronous vs Asynchronous Processing
When a student submits a capstone or places an order, running synchronous SMTP email + PDF generation + analytics inside the HTTP handler makes latency spike to \`4+ seconds\` and times out under traffic bursts (**Spike Buffering**).
Instead:
1. API saves core order row cleanly and pushes an event to a **Message Queue** (**RabbitMQ** / **Kafka** / **SQS**) in \`~5ms\`, returning \`202 Accepted\` / \`201 Created\` immediately!
2. Background **Worker Consumers** drain the queue at a steady sustainable pace.
3. Make consumers **Idempotent** (queues guarantee *at-least-once* delivery!) and route repeated failures after N retries to a **Dead-Letter Queue (DLQ)** for inspection.

### 2. Object Storage (S3) + CDN
Never store large images/videos inside PostgreSQL tables or app container disks! Upload binaries straight to **S3** (via **Presigned URLs**) and place a global **CDN** (Cloudflare/CloudFront) in front so nearby edge PoPs serve repeated reads in \`~15ms\`.`,
    concept_diagram: `API Server ---> Writes Order to DB
           ---> Enqueues Job {orderId} -> [Message Queue] ---> [Worker Pool] (retries -> DLQ on poison msg!)
           ---> Returns HTTP 201 immediately (< 40ms)!`,
    key_terms: [
      {
        term: 'Dead-Letter Queue (DLQ)',
        definition: 'Side queue isolating "poison" failed messages after max retry attempts so healthy traffic keeps flowing.',
      },
      {
        term: 'Presigned S3 Upload URL',
        definition: 'Short-lived signed token allowing browsers to upload large files directly to Object Storage without saturating backend API servers.',
      },
    ],
    worked_example_md: `CodeVerse’s audio speech endpoint lets the browser request a **Presigned Upload URL** -> uploads \`.webm\` directly to S3 Object Storage -> pushes an async scoring job into the queue -> responds swiftly while workers grade pronunciation in the background!`,
    common_mistakes: [
      'Storing multi-megabyte videos/PDFs inside PostgreSQL `BYTEA` columns (bloats DB backups & kills RAM buffer pool hit rates).',
      'Assuming queues deliver messages "strictly once" natively without consumer-side deduplication (**Idempotency**).',
    ],
    lmn_summary_md:
      '- **Queues (Kafka/SQS/RabbitMQ):** Smooth bursts, decouple slow tasks, add **DLQ** + **Idempotent Workers**.\n- **S3 + CDN:** Offload binary files & serve static/media content from regional edge caches.',
    schema_seed_id: null,
    prompt_text:
      'During campus placement results, 15,000 students trigger PDF certificate generation and welcome emails simultaneously, causing the main web API to time out (`504 Gateway Timeout`) and crash. How should you decouple this pipeline?',
    starter_payload: {
      options: [
        'Make every HTTP request block synchronously until SMTP email delivery succeeds and store all PDFs as SQL BLOBs.',
        'Save the result in DB, push a message onto an async Queue (Kafka/SQS/RabbitMQ), return immediately, let auto-scaled Workers generate PDFs into S3/CDN, and route failed jobs after retries to a DLQ.',
        'Turn off TLS so SMTP connections establish faster.',
        'Force users to retry the synchronous endpoint 50 times in a tight loop.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Synchronous blocking + DB BLOBs caused the exact bottleneck.',
        'Correct: Async Message Queues smooth peak spikes (`load leveling`), offload heavy work to Workers, persist files cleanly in S3 + CDN, and isolate persistent failures in a DLQ.',
        'Incorrect: Removing encryption hurts security without fixing thread blocking.',
        'Incorrect: Retry storms amplify outages catastrophically.',
      ],
    },
    hints: [
      'Which architecture absorbs sudden 15,000-job spikes cleanly while keeping the web API under 50ms?',
      'Decouple request handling from heavy PDF/SMTP work using an Async Message Queue + auto-scaled Workers.',
      'Persist generated PDFs in S3/CDN (not DB BLOBs) and route repeated failures to a Dead-Letter Queue (DLQ).',
    ],
    approaches: {
      naive: {
        title: 'Synchronous HTTP Handler Blocking',
        summary: 'Ties web request threads to slow external email/PDF latency.',
        code: `await generatePdfSync(); await sendSmtpEmailSync();`,
      },
      optimal: {
        title: 'Queue-Backed Async Worker + S3 + DLQ',
        summary: 'Fast API response + smooth buffered background throughput.',
        code: `await queue.publish({ event: 'ISSUE_CERT', userId }); return 202;`,
      },
    },
    company_tags: ['Amazon', 'Flipkart', 'TCS Prime', 'Deloitte'],
    interview_followup:
      'Because message queues typically promise **at-least-once delivery**, how do you stop a Worker from mailing the same user twice if a network glitch hides the ACK?',
  },
  {
    problem_id: 'core-sd-adv-01',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Fresher HLD Case Study Walkthrough',
    topic: 'HLD Case Studies: URL Shortener (TinyURL) & Notification System',
    difficulty: 'Difficult',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'TinyURL HLD = **100:1 Read-Heavy** -> `Base62(0-9, a-z, A-Z)` `7-char` ID (`62^7 ≈ 3.5T`), Redis hot-link cache (`302` for click analytics vs `301` browser-cached), and DB sharded by `short_code`.',
    real_world_analogy:
      'A URL Shortener works like a cloakroom ticket counter: hand over a long unwieldy coat URL, get back a crisp 7-character Base62 token (`code.vc/a8K2z9P`), and put the busiest viral tickets right on the Redis quick-counter!',
    concept_explanation_md: `How to ace an entry-level / SDE-1 **High-Level Design (HLD)** interview step by step:

1. **Clarify Requirements & Traffic:** Assume \`100M\` new URLs/month (~40 writes/sec) and **100:1 Read:Write ratio** (~4,000 reads/sec redirects!).
2. **Short Code Capacity Math (Base62 = \`26 + 26 + 10 = 62\` chars):**
   - \`6 chars\`: \`62^6 ≈ 56.8 Billion\`
   - **\`7 chars\`: \`62^7 ≈ 3.52 Trillion\`** (enough for ~100+ years cleanly!).
3. **Unique ID Generation Without Collisions:**
   - Better than random hashing (collision retries!): allocate distributed numeric ID ranges (e.g. ZooKeeper/Snowflake/DB sequence range blocks) and encode the unique integer directly into **7-char Base62**!
4. **301 vs 302 HTTP Redirect:**
   - \`301 Moved Permanently\`: Browser caches redirect locally -> lowers server load, **loses click analytics**!
   - \`302 Found (Temporary)\`: Always hits your backend/CDN -> **captures accurate click analytics** (async queued to Kafka)!`,
    concept_diagram: `POST /shorten  --> [API] -> [Range Counter / ID Gen -> Base62(id)] -> Write SQL + Cache
GET /abc123    --> [API] -> [Redis Cache Hit?] --YES--> HTTP 302 Location: longUrl + Async Click Event (Kafka)
                                               --NO---> SQL Index Lookup -> Populate Redis TTL -> Redirect!`,
    key_terms: [
      {
        term: 'Base62 Encoding',
        definition: 'URL-safe character alphabet (`0-9, a-z, A-Z`) giving `62^7 ≈ 3.52 Trillion` distinct 7-character short URLs.',
      },
      {
        term: '301 vs 302 Redirect',
        definition: '`301` permits client-side permanent caching (less server load, blind analytics); `302` routes clicks back through your service (full telemetry).',
      },
    ],
    worked_example_md: `Notice Notification System follows the exact same HLD building blocks:
\`Notification API -> Rate Limiter & User Preference Check -> Separate Priority Queues (OTP/SMS Kafka topic vs Promo Batch Email topic) -> Vendor Adapters (Twilio/SES) with Retries + DLQ!\` Separating OTPs onto a dedicated high-priority queue stops bulk marketing emails from delaying OTP logins!`,
    common_mistakes: [
      'Running a `301` permanent redirect while also promising real-time click-tracking dashboards (browsers skip hitting your server on subsequent clicks!).',
      'Using auto-increment `id = 1, 2, 3` sequentially without scrambling/shuffling or range partitioning (lets scrapers enumerate every private link cleanly).',
    ],
    lmn_summary_md:
      '- **Base62 (7 chars):** `62^7 ≈ 3.5T` unique short codes.\n- **302** for click analytics; **301** when minimizing redirect QPS.\n- Cache top 20% hot links in **Redis** (80/20 Pareto rule).',
    schema_seed_id: null,
    prompt_text:
      'In designing a TinyURL service handling 40 writes/sec and 4,000 reads/sec, the product team demands **accurate per-link click counts** AND wants zero hash-collision retries on ID creation using 7-character alphanumeric codes (`0-9, a-z, A-Z`). Which design matches best?',
    starter_payload: {
      options: [
        'Hash with MD5 and take first 4 hex digits; return HTTP `301 Moved Permanently` with analytics synchronous on read.',
        'Encode pre-allocated distributed counter ranges into **7-char Base62 (`62^7 ≈ 3.5T`)**, cache hot URLs in **Redis**, return **HTTP `302 Found`**, and log clicks asynchronously via **Kafka/Queue**.',
        'Run a full table `LIKE` scan on long URLs without indexing and wait on disk writes per redirect click.',
        'Broadcast every shortened link via UDP P2P between browsers.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: 4 hex digits give only 65k URLs with constant collisions, and HTTP 301 makes browsers bypass your server on repeat clicks (breaking click analytics!).',
        'Correct: Counter-range + Base62 eliminates collisions cleanly, Redis accelerates 4,000 RPS reads, HTTP 302 ensures clicks visit your redirect layer, and Kafka keeps analytics off the critical latency path.',
        'Incorrect: Full table scans collapse at 4k QPS.',
        'Incorrect: Unreliable UDP broadcasts cannot persist global short links.',
      ],
    },
    hints: [
      'Why does `302` beat `301` when click analytics matter? Because `301` lets browsers skip your backend after click #1!',
      'Distributed sequence counter ranges -> Base62 (`62^7 ≈ 3.5T`) prevent hash collisions completely.',
      'Cache viral short links in Redis and push click events asynchronously onto Kafka/Queue.',
    ],
    approaches: {
      naive: {
        title: 'HTTP 301 + Random Hash Retries',
        summary: 'Drops repeat analytics and suffers birthday collisions at scale.',
        code: `short = md5(url)[:6] // Collision risk + 301 breaks analytics`,
      },
      optimal: {
        title: 'Distributed Counter -> Base62 + Redis + 302 + Async Kafka',
        summary: 'Zero collisions, sub-10ms redirects, and accurate click metrics.',
        code: `code = base62Encode(nextRangeId()); // cache in Redis -> 302 redirect`,
      },
    },
    company_tags: ['Amazon', 'Flipkart', 'Atlassian', 'Infosys SP'],
    interview_followup:
      'In a Notification System (OTP + Bulk Promotional Digests), why MUST OTP SMS and Bulk Newsletter messages live in SEPARATE queues instead of one shared queue?',
  },
  {
    problem_id: 'core-sd-adv-02',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Entry-Level LLD Code Lab',
    topic: 'LLD Code Lab: Token Bucket API Rate Limiter',
    difficulty: 'Moderate',
    sandbox_type: 'judge0_oops',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Token Bucket fills at `refill_rate` tokens/sec capped at `capacity`—permitting short bursts up to `capacity` while enforcing long-term average RPS cleanly in `O(1)` time & space per key!',
    real_world_analogy:
      'Imagine a bucket holding at most `3` arcade coins (`capacity = 3`), gaining `1` coin every second (`refill_rate = 1/sec`). A burst of 3 quick plays passes instantly; a 4th immediate play is rejected (`429`) until time advances and drops fresh coins back in!',
    concept_explanation_md: `Low-Level Design (LLD) interviews frequently ask freshers to implement a **Parking Lot** or **Token Bucket Rate Limiter** cleanly without background timer threads:

1. Instead of running a background \`setInterval\` per user (wastes millions of timers!), compute refilled tokens **lazily on request**:
   - \`elapsed = max(0, timestamp_sec - last_refill_ts)\`
   - \`tokens = min(capacity, tokens + elapsed * refill_rate_per_sec)\`
   - \`last_refill_ts = timestamp_sec\`
2. If \`tokens >= cost\`: subtract \`cost\`, update \`tokens\`, return **\`True\`**! Otherwise reject with **\`False\`**.`,
    concept_diagram: `TokenBucket(capacity=3, rate=1/s): starts full with tokens = 3 at t=0
t=0: req 1 -> allow! (rem=2) | req 2 -> allow! (rem=1) | req 3 -> allow! (rem=0)
t=0: req 4 -> REJECT (rem=0)!
t=2: elapsed=2s -> refill min(3, 0 + 2*1) = 2 tokens! Two requests pass, 3rd rejects!`,
    key_terms: [
      {
        term: 'Lazy Refill Calculation',
        definition: 'Computing elapsed token replenishment purely upon incoming requests (`O(1)`) without spawning background cron threads.',
      },
      {
        term: 'Burst Tolerance vs Fixed Window',
        definition: 'Token Bucket smoothly bounds sustained throughput while permitting brief bursts up to bucket `capacity`, avoiding boundary double-burst spikes.',
      },
    ],
    worked_example_md: `- Start: \`capacity = 3\`, \`refill_rate = 1\`, \`tokens = 3.0\`, \`last_ts = 0\`.
- At \`t = 0\`: 3 calls succeed (\`tokens: 3 -> 2 -> 1 -> 0\`), 4th call at \`t = 0\` returns \`False\`.
- At \`t = 2\`: \`elapsed = 2\`, refilled \`tokens = min(3, 0 + 2 * 1) = 2\`. Two calls pass (\`tokens: 2 -> 1 -> 0\`), next call at \`t = 2\` returns \`False\`.`,
    common_mistakes: [
      'Using `wall-clock time.time()` inside unit-testable `allow_request` instead of the injected `timestamp_sec` parameter.',
      'Forgetting `min(self.capacity, ...)` cap so idle buckets accumulate infinite tokens!',
    ],
    lmn_summary_md:
      '- Lazy refill formula: `self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)`.\n- Deduct cost ONLY when `self.tokens >= cost`.',
    schema_seed_id: null,
    prompt_text:
      'Implement `TokenBucketRateLimiter(capacity: int, refill_rate: int)` initialized full (`tokens = capacity`, `last_ts = 0`) with `allow_request(timestamp_sec: int, cost: int = 1) -> bool` using lazy deterministic refill capped at `capacity`.',
    starter_payload: {
      code: {
        python: `class TokenBucketRateLimiter:
    def __init__(self, capacity: int, refill_rate: int):
        self.capacity = capacity
        self.refill_rate = refill_rate
        self.tokens = float(capacity)
        self.last_ts = 0

    def allow_request(self, timestamp_sec: int, cost: int = 1) -> bool:
        # TODO:
        # 1. elapsed = max(0, timestamp_sec - self.last_ts)
        # 2. self.tokens = min(self.capacity, self.tokens + elapsed * self.refill_rate)
        # 3. self.last_ts = timestamp_sec
        # 4. If self.tokens >= cost: deduct cost and return True; else return False
        pass
`,
        java: `class TokenBucketRateLimiter {
    private final int capacity;
    private final int refillRate;
    private double tokens;
    private long lastTs = 0;

    public TokenBucketRateLimiter(int capacity, int refillRate) {
        this.capacity = capacity;
        this.refillRate = refillRate;
        this.tokens = capacity;
    }

    public boolean allowRequest(long timestampSec, int cost) {
        // TODO:
        // 1. elapsed = Math.max(0, timestampSec - lastTs)
        // 2. tokens = Math.min(capacity, tokens + elapsed * refillRate)
        // 3. lastTs = timestampSec
        // 4. If tokens >= cost, subtract cost and return true; else false
        return false;
    }
}
`,
        cpp: `#include <algorithm>
struct TokenBucketRateLimiter {
    int capacity;
    int refill_rate;
    double tokens;
    long long last_ts = 0;

    TokenBucketRateLimiter(int cap, int rate)
        : capacity(cap), refill_rate(rate), tokens(cap) {}

    bool allow_request(long long ts, int cost = 1) {
        // TODO: compute elapsed, refill tokens capped at capacity, update last_ts, deduct cost if >= cost
        return false;
    }
};
`,
      },
    },
    validation_payload: {
      oopsExpectedOutput: 'True|True|True|False|True|True|False',
      oopsLanguageHarness: {
        python: `
rl = TokenBucketRateLimiter(3, 1)
out = [
    rl.allow_request(0),
    rl.allow_request(0),
    rl.allow_request(0),
    rl.allow_request(0),
    rl.allow_request(2),
    rl.allow_request(2),
    rl.allow_request(2),
]
print("|".join(str(x) for x in out))
`,
        java: `
public class Main {
    static String f(boolean b) { return b ? "True" : "False"; }
    public static void main(String[] args) {
        TokenBucketRateLimiter rl = new TokenBucketRateLimiter(3, 1);
        System.out.println(
            f(rl.allowRequest(0, 1)) + "|" +
            f(rl.allowRequest(0, 1)) + "|" +
            f(rl.allowRequest(0, 1)) + "|" +
            f(rl.allowRequest(0, 1)) + "|" +
            f(rl.allowRequest(2, 1)) + "|" +
            f(rl.allowRequest(2, 1)) + "|" +
            f(rl.allowRequest(2, 1))
        );
    }
}
`,
        cpp: `
#include <iostream>
int main() {
    TokenBucketRateLimiter rl(3, 1);
    auto f = [](bool b) { return b ? "True" : "False"; };
    std::cout << f(rl.allow_request(0)) << "|"
              << f(rl.allow_request(0)) << "|"
              << f(rl.allow_request(0)) << "|"
              << f(rl.allow_request(0)) << "|"
              << f(rl.allow_request(2)) << "|"
              << f(rl.allow_request(2)) << "|"
              << f(rl.allow_request(2)) << "\\n";
    return 0;
}
`,
      },
    },
    hints: [
      'First compute `elapsed = max(0, timestamp_sec - self.last_ts)` and update `self.last_ts = timestamp_sec`.',
      'Refill lazily and cap cleanly: `self.tokens = min(float(self.capacity), self.tokens + elapsed * self.refill_rate)`.',
      'Check `if self.tokens >= cost: self.tokens -= cost; return True`, otherwise `return False`.',
    ],
    approaches: {
      naive: {
        title: 'Background Timer Thread per User',
        summary: 'Spawns unbounded threads/timers consuming RAM for idle keys.',
        code: `while True: time.sleep(1); add_tokens() # Wastes memory per user`,
      },
      optimal: {
        title: 'O(1) Lazy Timestamp Token Refill',
        summary: 'Computes elapsed refill mathematically on incoming request.',
        code: `elapsed = max(0, ts - last_ts)\ntokens = min(capacity, tokens + elapsed * rate)`,
      },
    },
    company_tags: ['Amazon', 'Atlassian', 'Flipkart', 'Infosys SP'],
    interview_followup:
      'In a multi-server horizontally scaled API, why must Token Bucket `allow_request` run as an atomic **Redis Lua Script** instead of separate `GET` + `SET` calls?',
  },
  {
    problem_id: 'core-sd-adv-03',
    week_number: 6,
    domain: 'System Design',
    pillar_id: 'system-design',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Classic Placement LLD Case Study',
    topic: 'LLD Walkthrough: Parking Lot & Library System (Entities, Strategy & Concurrency)',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Structure fresher LLD interviews around clean **Domain Entities** (`ParkingLot -> Floor -> Spot -> Ticket`), **Strategy Pattern** (`PricingStrategy` / `SpotAssignmentStrategy`), and **Concurrency Guards** (atomic lock / DB `UPDATE ... WHERE status = \'FREE\'`).',
    real_world_analogy:
      'Just like a movie theater seat booking: two entry kiosks might try assigning the **last free Compact spot (`S-12`)** at the exact same millisecond—unless the spot reservation runs inside an atomic transaction / mutex so only ONE ticket wins `S-12`!',
    concept_explanation_md: `Campus SDE interviews love **Parking Lot** or **Library Management System** LLD questions because they test OOP modeling + real-world edge cases cleanly:

1. **Core Entities & Relationships:**
   - \`ParkingLot\` (Singleton/root coordinator) *has-many* \`ParkingFloor\` -> *has-many* \`ParkingSpot\` (\`COMPACT\`, \`LARGE\`, \`EV\`).
   - \`Vehicle\` (\`BIKE\`, \`CAR\`, \`TRUCK\`) enters at \`EntryGate\` -> creates \`ParkingTicket(ticketId, spotId, entryTime)\` -> pays at \`ExitGate\`.
2. **Extensible Design Patterns (OCP + Strategy):**
   - \`SpotAssignmentStrategy\` (\`NearestEntryStrategy\`, \`LowestFloorFirstStrategy\`)
   - \`PricingStrategy\` (\`HourlyPricingStrategy\`, \`FlatWeekendStrategy\`)
   *(Notice: same pattern models a **Library System** cleanly: \`Book\` vs \`BookCopy(barcode)\`, \`Member\`, \`LoanRecord\`, and \`FineCalculationStrategy\`!)*
3. **Preventing Double-Booking at Concurrent Gates:**
   - When Gate 1 & Gate 2 assign spots concurrently, guard spot allocation using per-spot/floor lock OR atomic SQL update:
     \`UPDATE parking_spots SET occupied = TRUE WHERE spot_id = $1 AND occupied = FALSE RETURNING *\`.`,
    concept_diagram: `[EntryGate 1] --\\
                +--> [ParkingLot.assignSpot(vehicle)] (Atomic Lock / DB Conditional Update!)
[EntryGate 2] --/        |-- delegates selection to -> SpotAssignmentStrategy
                         |-- creates -> ParkingTicket(spot_id, entry_ts)
[ExitGate] -------------> PricingStrategy.computeFee(ticket, exit_ts) -> Frees Spot!`,
    key_terms: [
      {
        term: 'Book vs BookCopy (Library LLD)',
        definition: 'Separating catalog metadata (`Book`: title, ISBN) from physical inventory instances (`BookCopy`: barcode, shelf, status) so a library cleanly lends 5 copies of the same book!',
      },
      {
        term: 'Optimistic / Conditional Spot Claim',
        definition: 'Atomic `UPDATE ... WHERE is_free = TRUE` or mutex guarding spot assignment so two concurrent entry gates never issue two tickets for the same spot.',
      },
    ],
    worked_example_md: `Suppose a 2-gate Parking Lot has 1 remaining \`COMPACT\` spot (\`C-101\`).
- Gate A and Gate B both read \`C-101.is_free == true\` simultaneously (**Check-Then-Act Race Condition!**).
- Wrapping spot selection + \`mark_occupied()\` inside an atomic lock (or DB \`WHERE is_free = TRUE\` row check) lets Gate A claim \`C-101\` cleanly while Gate B sees \`0 rows updated\` and picks \`C-102\` or returns \`LotFull\`!`,
    common_mistakes: [
      'Creating only a `Book` class without a `BookCopy` class in Library LLD (impossible to track 3 copies where 2 are borrowed and 1 is available!).',
      'Putting all spot-finding, pricing, and gate-printing logic into one giant `ParkingLot` god-class instead of extracting `PricingStrategy` and `SpotAssignmentStrategy`.',
    ],
    lmn_summary_md:
      '- **Entities + Strategy Pattern:** Separate `ParkingLot/Floor/Spot/Ticket` and inject `PricingStrategy` + `SpotAssignmentStrategy`.\n- **Concurrency:** Guard entry-gate spot claims atomically so two cars never claim the same spot.\n- **Library LLD:** Distinguish `Book` (metadata) from `BookCopy` (borrowable unit).',
    schema_seed_id: null,
    prompt_text:
      'In a multi-gate Parking Lot LLD interview, two entry gates concurrently check for the last remaining `EV` spot (`E-01`), both read `isOccupied == false`, and both print tickets for `E-01`. Meanwhile, management plans to introduce surge weekend pricing next month. Which architecture solves BOTH issues cleanly?',
    starter_payload: {
      options: [
        'Put all gate, pricing, and floor arrays in static global variables without locking.',
        'Model `ParkingLot -> Floor -> Spot` + `Ticket`, extract `PricingStrategy` (OCP/Strategy) for weekend/hourly rules, and make spot claiming atomic (mutex or `UPDATE spots SET occupied=true WHERE id=$1 AND occupied=false`).',
        'Create separate subclasses `WeekendGate` and `WeekdayGate` using deep inheritance.',
        'Store parking tickets only inside the entry gate kiosk RAM without shared state.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Unsynchronized check-then-act allows double-booking on `E-01`.',
        'Correct: Atomic spot reservation prevents concurrent double-allocation across gates, while `PricingStrategy` adds weekend pricing without modifying core `ExitGate` logic.',
        'Incorrect: Inheritance per pricing mode violates Composition over Inheritance cleanly solved by Strategy.',
        'Incorrect: Gate B would never know Gate A occupied `E-01` without shared synchronized state.',
      ],
    },
    hints: [
      'Two gates reading `isOccupied == false` before writing is a classic **check-then-act race condition**.',
      'How do you prevent double-booking? Make the check-and-claim **atomic** (lock or conditional DB update).',
      'How do you swap hourly vs weekend pricing without rewriting `ExitGate`? Inject a **`PricingStrategy`**!',
    ],
    approaches: {
      naive: {
        title: 'Unsynchronized Check-Then-Act + Hardcoded Fee If/Else',
        summary: 'Allows two vehicles into one spot and mixes billing rules into Gate UI.',
        code: `if (!spot.occupied) { spot.occupied = true; } // Race across threads/gates!`,
      },
      optimal: {
        title: 'Atomic Spot Claim + Injected PricingStrategy',
        summary: 'Thread/concurrency-safe allocation with clean Open/Closed pricing rules.',
        code: `spot = lot.claimAvailableSpotAtomically(vehicle.type)\nfee = pricingStrategy.calculate(ticket, exitTime)`,
      },
    },
    company_tags: ['Amazon', 'Flipkart', 'Atlassian', 'Infosys SP', 'Accenture'],
    interview_followup:
      'In a **Library Management System LLD**, why should you model `Book` and `BookCopy` as two separate classes instead of one `Book` class with `isBorrowed`?',
  },
];
