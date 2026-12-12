import type { CoreCsLmnSheet } from '../types.js';

export const CORE_CS_LMN_SHEETS: CoreCsLmnSheet[] = [
  {
    id: 'lmn-oops-solid',
    title: 'OOPs & SOLID Syntax Matrix',
    subtitle: 'Virtual tables, runtime polymorphism, encapsulation invariants & SOLID quick patterns.',
    domain_tag: 'OOPs',
    markdown: `# OOPs & SOLID Last-Minute Notes

## 1. 4 Pillars Interview Cues
- **Encapsulation:** Keep fields private and validate state invariants inside methods (e.g. \`withdraw()\`, never public balance writes).
- **Abstraction:** Depend on interfaces / abstract contracts (\`PaymentProcessor\`) rather than concrete gateways.
- **Inheritance vs Composition:** Prefer composition ("has-a") unless true behavioral substitutability ("is-a") holds under LSP.
- **Polymorphism:** Runtime method dispatch via vtables (C++ \`virtual\`, Java non-final instance methods, Python duck typing).

## 2. SOLID Cheat Table
- **S (Single Responsibility):** One reason to change per class (separate Persistence from Pricing).
- **O (Open/Closed):** Extend via new subclass/strategy plugin instead of modifying existing \`if/elif\` switches.
- **L (Liskov Substitution):** Subclasses must never strengthen preconditions or throw unexpected exceptions (classic trap: \`Square\` breaking \`Rectangle.setWidth\`).
- **I (Interface Segregation):** Split fat interfaces (\`Worker.work + eat\`) into focused role interfaces.
- **D (Dependency Inversion):** High-level modules depend on abstractions, injected via constructor.`,
  },
  {
    id: 'lmn-sql-dbms',
    title: 'SQL & DBMS Query Handbook',
    subtitle: 'Logical query execution order, NULL traps, Window functions, B+Trees, and BCNF.',
    domain_tag: 'SQL & DBMS',
    markdown: `# SQL & DBMS Last-Minute Notes

## 1. Logical Execution Order (Not Written Order!)
\`FROM / JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT (Windows) -> DISTINCT -> ORDER BY -> LIMIT\`
- Why you cannot filter a window rank inside \`WHERE\`: wrap in a \`WITH ranked AS (...)\` CTE first!

## 2. NULL & Join Traps
- \`NULL = NULL\` evaluates to \`UNKNOWN\` (falsy) -> ALWAYS use \`IS NULL\` / \`IS NOT NULL\`.
- Filtering right-table columns inside \`WHERE\` silently turns a \`LEFT JOIN\` into an \`INNER JOIN\`! Put right-table predicates in \`ON\` or test \`WHERE right.id IS NULL\`.
- \`COUNT(*)\` counts NULL rows; \`COUNT(col)\` skips NULL values.

## 3. Window Functions Quick Comparison
- \`ROW_NUMBER()\`: \`1, 2, 3, 4\` (strictly unique even on ties)
- \`RANK()\`: \`1, 2, 2, 4\` (leaves gaps after ties)
- \`DENSE_RANK()\`: \`1, 2, 2, 3\` (no gaps — standard for "Top-N salaries per dept")

## 4. DBMS Normalization & ACID
- **1NF:** Atomic columns. **2NF:** No partial dependency on composite PK. **3NF:** No transitive dependency (\`NonKey -> NonKey\`). **BCNF:** Every determinant is a superkey.
- **Leftmost Prefix Rule:** Index \`(dept_id, salary)\` accelerates \`WHERE dept_id = 10\` and \`(dept_id, salary)\`, NOT \`WHERE salary > 50000\` alone.`,
  },
  {
    id: 'lmn-os-cn',
    title: 'OS & CN Crash Cards',
    subtitle: 'Scheduling metrics, TLB + page faults, Banker deadlock safety, and TCP/HTTP anatomy.',
    domain_tag: 'OS & CN',
    markdown: `# OS & CN Last-Minute Notes

## 1. Operating Systems Core Formulas
- **Turnaround Time (TAT):** \`Completion Time - Arrival Time\`
- **Waiting Time (WT):** \`TAT - Burst Time\`
- **Effective Access Time (with TLB hit rate h):** \`h * (TLB + Mem) + (1 - h) * (TLB + 2 * Mem)\`
- **4 Coffman Deadlock Conditions (ALL 4 required):** Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.
- **Thread vs Process:** Threads share heap, code, and open FDs; each thread owns its own stack, PC, and registers.

## 2. Computer Networks Core Stack
- **TCP 3-Way Handshake:** \`SYN -> SYN-ACK -> ACK\` (reliable, ordered, congestion-controlled via Slow Start / AIMD).
- **UDP:** Connectionless low-overhead datagrams (DNS queries, live VoIP, video streaming).
- **HTTP/1.1 vs HTTP/2 vs HTTPS:** TLS 1.3 encrypts transport via asymmetric key exchange followed by symmetric AES-GCM session encryption.
- **Subnetting Mask \`/24\`:** \`256 - 2 = 254\` usable hosts (\`.0\` network, \`.255\` broadcast).`,
  },
  {
    id: 'lmn-git-dag',
    title: 'Git Local & Remote Pocket Guide',
    subtitle: 'Commit DAG pointers, merge vs rebase trade-offs, cherry-pick, reset modes, and origin sync.',
    domain_tag: 'Git',
    markdown: `# Git DAG Pocket Guide

## 1. Branches Are Just 40-Char SHA Pointers
- \`HEAD\` points either to a branch ref (\`refs/heads/main\`) or directly to a commit SHA (detached HEAD).

## 2. Merge vs Rebase
- \`git merge feature\`: Preserves true historical branching; creates a 2-parent merge commit when diverged.
- \`git rebase main\`: Replays local commits sequentially onto \`main\` tip for linear history (NEVER rebase shared public commits!).

## 3. Reset Modes
- \`--soft\`: Moves branch pointer only (staging + working tree untouched).
- \`--mixed\` (default): Moves branch + clears staging index (keeps working tree edits).
- \`--hard\`: Moves branch + wipes staging AND working directory.

## 4. Remote Sync Discipline
- \`git fetch\`: Updates \`origin/*\` tracking refs safely without touching local branches.
- \`git pull\`: \`fetch + merge\` (or \`--rebase\`) into current branch. Run when \`git push\` rejects due to upstream commits.`,
  },
];

export const CORE_CS_LMN_MAP = new Map(
  CORE_CS_LMN_SHEETS.map((sheet) => [sheet.id, sheet])
);
