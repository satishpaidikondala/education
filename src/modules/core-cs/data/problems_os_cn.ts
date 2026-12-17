import type { CoreCsProblem } from '../types';

export const PROBLEMS_OS_CN: CoreCsProblem[] = [
  // =====================================================================
  // PILLAR 3: Operating Systems (Week 3) — Foundation -> Core -> Interview / Advanced
  // =====================================================================
  {
    problem_id: 'core-os-fnd-01',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Foundation',
    benchmark_source_style: 'OS Kernel Fundamentals',
    topic: 'Process vs Thread, PCB & 5-State Lifecycle',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Threads inside the same process SHARE Code, Heap, and Open Files (fast communication, low overhead) while keeping private Stack, Registers, and Program Counter.',
    real_world_analogy:
      'Two restaurant kitchens in separate buildings = **Processes** (isolated pantries, zero shared counters). Two chefs inside ONE kitchen = **Threads** (share the same fridge/pantry [**Heap**], while each chef keeps their own knife & checklist [**Stack + Registers**]).',
    concept_explanation_md: `An executable sitting on disk is passive. When the OS loads it into RAM, it becomes an active **Process** tracked by a **Process Control Block (PCB)** containing \`PID\`, \`State\`, \`Program Counter\`, \`CPU Registers\`, \`Memory Map\`, and \`Open Files\`.

### 1. 5-State Process Lifecycle
\`New (forked) -> Ready (waiting in RAM queue for CPU) -> Running (on CPU core) -> Waiting/Blocked (for Disk/Network I/O) -> Ready -> Terminated\`

### 2. Process vs Thread (Most Asked OS Interview Question!)
- **Threads Share:** Code section, Global/Static Data, **Heap**, Open File Descriptors (\`stdout\`, sockets).
- **Each Thread Owns Privately:** Its own **Call Stack** (local variables!), **Program Counter (PC)**, and **CPU Registers**.`,
    concept_diagram: `+--------------------------- Process (Shared Address Space) ---------------------------+
|  [ Code Text ]   [ Global Data ]   [ Heap (new/malloc) ]   [ Open File Descriptors ]  |
|                                                                                      |
|   Thread 1: [ Stack 1 | Registers 1 | PC 1 ]   Thread 2: [ Stack 2 | Registers 2 | PC 2 ] |
+--------------------------------------------------------------------------------------+`,
    key_terms: [
      {
        term: 'PCB (Process Control Block)',
        definition: 'Kernel data structure storing everything needed to pause and resume a process seamlessly.',
      },
      {
        term: 'User Mode vs Kernel Mode',
        definition: 'CPU hardware rings protecting OS hardware/memory; apps cross into Kernel mode via System Calls (`read`, `fork`, `mmap`).',
      },
    ],
    worked_example_md: `If Thread 1 inside a Node/Java backend server calls \`malloc\` / creates an object on the **Heap** and saves its pointer into a shared global list, Thread 2 reads that exact Heap object with zero IPC overhead—whereas Thread 1’s local variable \`int temp = 5\` sits safely isolated on **Thread 1's own Stack**.`,
    common_mistakes: [
      'Saying threads share their Stack—two threads sharing one stack would instantly corrupt each other’s function return addresses and local variables!',
    ],
    lmn_summary_md:
      '- **Shared by threads:** Code, Data, Heap, Open Files.\n- **Private per thread:** Stack, Program Counter, Registers.\n- **Running -> Waiting** happens on blocking I/O; **Waiting -> Ready** (never straight to Running!) happens when I/O completes.',
    schema_seed_id: null,
    prompt_text:
      'Two worker threads (`T1` and `T2`) spawn inside the same backend web-server process. Which memory regions are PRIVATE to `T1` vs SHARED between `T1` and `T2`?',
    starter_payload: {
      options: [
        'T1 keeps its own private Heap, while Stack and Registers are shared.',
        'T1 keeps its own private Stack, Program Counter, and Registers; T1 and T2 SHARE Heap, Code, Global Data, and Open File Descriptors.',
        'Threads share nothing at all unless using OS Pipes or TCP loopback sockets.',
        'Threads share the Program Counter so both always execute the identical line of code.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Heap is shared across threads in a process; Stack & Registers are thread-private.',
        'Correct: Shared Heap + Private Stack/PC/Registers makes inter-thread communication fast while isolating each thread’s call chain.',
        'Incorrect: Processes (not threads) require IPC like pipes or shared memory segments.',
        'Incorrect: Each thread runs independently at its own instruction address (`PC`).',
      ],
    },
    hints: [
      'Think: Can `T1` call `foo()` while `T2` is inside `bar()`? That requires separate call Stacks and instruction pointers (`PC`).',
      'Meanwhile, objects allocated dynamically on the Heap can be passed directly via pointer.',
      'Private = Stack + PC + Registers; Shared = Heap + Code + Data + Open Files.',
    ],
    approaches: {
      naive: {
        title: 'Multi-Process Spawn for Light Tasks',
        summary: 'Duplicates full page tables and requires heavy IPC.',
        code: `fork() // Full isolated address space copy`,
      },
      optimal: {
        title: 'Lightweight Shared-Heap Threads',
        summary: 'Shares address space + Heap while isolating per-thread Stacks.',
        code: `pthread_create(&t1, NULL, worker, sharedHeapArg);`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Cognizant GenC', 'Infosys'],
    interview_followup:
      'Why does switching between two Threads of the SAME process cost less CPU time than switching between two different Processes?',
  },
  {
    problem_id: 'core-os-fnd-03',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Foundation',
    benchmark_source_style: 'CPU Scheduling Intuition & Overhead',
    topic: 'Context Switching, System Calls & FCFS Convoy Effect vs Priority Aging',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Context switches save & load PCB registers/TLB as pure CPU overhead; FCFS suffers the **Convoy Effect**, while Priority/SJF suffer **Starvation** solved cleanly by **Aging**.',
    real_world_analogy:
      'Imagine 1 customer paying with 500 coins holding up 10 express buyers (**FCFS Convoy Effect**). Giving VIP priority solves wait for VIPs, unless regular customers wait forever (**Starvation**)—unless every 5 minutes waiting adds +1 priority (**Aging**)!',
    concept_explanation_md: `Before solving preemptive Gantt chart calculations, understand *how* and *why* the kernel swaps CPU tasks:

1. **System Call & Mode Switch:** Apps execute in **User Mode**; accessing disk, sockets, or \`fork()\` raises a software trap switching the CPU into privileged **Kernel Mode**.
2. **Context Switch:** When preempting \`P1\` for \`P2\`, the OS saves \`P1\`'s registers + Program Counter into its **PCB** and loads \`P2\`'s PCB (plus invalidates/switches virtual memory TLB mappings). Too many context switches hurt CPU throughput!
3. **Classic Non-Preemptive Traps:**
   - **FCFS Convoy Effect:** Short I/O-bound jobs pile up behind one long CPU-bound job, tanking disk/CPU utilization.
   - **Priority / SJF Starvation:** Continuous higher-priority / short arrivals prevent a low-priority / long job from ever running -> solved via **Aging** (slowly bumping priority as wait time grows).`,
    concept_diagram: `FCFS Convoy Effect:
CPU: [ P1 (CPU-bound, 100ms) ][ P2(2ms) ][ P3(2ms) ]  <-- P2 & P3 wait 100ms!
Fix via Aging: WaitTime++  ===>  EffectivePriority += 1  (Prevents indefinite Starvation!)`,
    key_terms: [
      {
        term: 'Context Switch Overhead',
        definition: 'Time spent saving/restoring PCBs and warming CPU caches/TLB where zero user instructions execute.',
      },
      {
        term: 'Convoy Effect vs Starvation',
        definition: 'Convoy Effect = short jobs stalled behind 1 long FCFS job; Starvation = low-priority/long job blocked indefinitely by continual higher-priority arrivals.',
      },
    ],
    worked_example_md: `Suppose an RTOS runs Priority Scheduling (\`1 = highest, 10 = lowest\`). Task \`T_low\` starts at priority \`10\`. If high-priority \`1..3\` jobs keep arriving, \`T_low\` starves forever.
Adding **Aging** (\`priority = max(1, priority - 1)\` every \`100 ms\` waited) guarantees \`T_low\` reaches priority \`1\` within 1 second and executes cleanly!`,
    common_mistakes: [
      'Thinking Starvation and Deadlock are identical: Deadlocked processes can NEVER run without external intervention; Starving processes *could* run if scheduling priority lets them.',
    ],
    lmn_summary_md:
      '- **Convoy Effect** -> FCFS flaw; **Starvation** -> SJF/Priority flaw solved by **Aging**.\n- **Context Switching** saves PCB registers + Program Counter (pure overhead).',
    schema_seed_id: null,
    prompt_text:
      'A batch server using Priority Scheduling keeps accepting high-priority analytics jobs continuously, causing a low-priority nightly backup job submitted at 1 AM to remain stuck in the Ready queue until noon. Meanwhile, a separate FCFS queue stalls 8 tiny API handlers behind one massive 60-second computation. Name BOTH issues and the standard Priority fix.',
    starter_payload: {
      options: [
        'Thrashing + Belady’s Anomaly; fix with smaller Round Robin quantum.',
        'Starvation (solved via Aging) on the Priority queue, and the Convoy Effect on the FCFS queue.',
        'Deadlock + Phantom Read; fix with FIFO page replacement.',
        'External Fragmentation + Hold & Wait; fix with `fork()`.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Thrashing and Belady’s Anomaly belong to virtual memory paging, not CPU scheduling.',
        'Correct: Perpetual high-priority arrivals cause Starvation (prevented by Aging), while short tasks waiting behind one long FCFS job demonstrate the Convoy Effect.',
        'Incorrect: Unrelated memory/DBMS terms.',
        'Incorrect: Unrelated memory/process terms.',
      ],
    },
    hints: [
      'When a low-priority Ready process waits indefinitely while higher-priority jobs bypass it, that is **Starvation**.',
      'How do schedulers fix Starvation? Gradually boost waiting jobs over time (**Aging**).',
      'Short jobs stuck behind one huge FCFS job = **Convoy Effect**.',
    ],
    approaches: {
      naive: {
        title: 'Static Priority / Pure FCFS',
        summary: 'Allows indefinite starvation or convoy bottlenecks.',
        code: `pickHighestStaticPriority() // Low priority never ages up!`,
      },
      optimal: {
        title: 'Priority with Aging + Preemptive Time-Sharing',
        summary: 'Bounds max wait time while preserving responsive short-job latency.',
        code: `effectivePriority = basePriority - (waitMs / agingStepMs)`,
      },
    },
    company_tags: ['TCS NQT', 'Wipro', 'Cognizant GenC', 'Infosys'],
    interview_followup:
      'Why does setting a Round Robin time quantum `q` much smaller than the Context Switch time `CS` destroy CPU efficiency?',
  },
  {
    problem_id: 'core-os-fnd-02',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Foundation',
    benchmark_source_style: 'CPU Scheduling Worked Drill',
    topic: 'Context Switching & CPU Scheduling (FCFS, SJF/SRTF, Round Robin)',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      '`Turnaround Time (TAT) = Completion - Arrival`; `Waiting Time (WT) = TAT - Burst`; Round Robin balances responsiveness without FCFS Convoy Effect.',
    real_world_analogy:
      'In a grocery checkout queue: **FCFS** traps 5 quick milk buyers behind one shopper with 200 items (*Convoy Effect*); **Round Robin** scans 2 items per customer in rotation so nobody feels frozen!',
    concept_explanation_md: `The **CPU Scheduler** decides which *Ready* process runs next on a core. Every switch performs a **Context Switch** (saving old PCB state + loading new PCB state, plus flushing CPU caches/TLB).

### Key Scheduling Algorithms
1. **FCFS (First-Come, First-Served):** Simple queue, non-preemptive. Suffers **Convoy Effect** when short jobs wait behind one long CPU hog.
2. **SJF / SRTF (Shortest Remaining Time First):** Provably minimizes average waiting time, but risks **Starvation** of long jobs and requires knowing burst lengths ahead of time.
3. **Round Robin (RR):** Preemptive time-sharing with fixed **Quantum \`q\`**. Great interactive response time—if \`q\` is tiny, context-switch overhead dominates; if huge, becomes FCFS.
4. **Priority + Aging:** Fix low-priority starvation via **Aging** (gradually increase waiting process priority over time).`,
    concept_diagram: `Jobs: P1(AT=0, BT=5), P2(AT=1, BT=3), P3(AT=2, BT=1) | Round Robin q = 2:
| P1 (0..2) | P2 (2..4) | P3 (4..5) | P1 (5..7) | P2 (7..8) | P1 (8..9) |
P3 finishes @5: TAT = 5 - 2 = 3, WT = 3 - 1 = 2`,
    key_terms: [
      {
        term: 'Convoy Effect',
        definition: 'Throughput drop under FCFS when several short I/O-bound processes wait behind one long CPU-bound process.',
      },
      {
        term: 'Aging',
        definition: 'Gradually boosting the priority of long-waiting processes to prevent indefinite Starvation.',
      },
    ],
    worked_example_md: `Compute Average Waiting Time for **FCFS** on \`P1(AT=0, BT=8)\`, \`P2(AT=0, BT=4)\`:
- \`P1\` runs \`0 -> 8\`: \`CT=8\`, \`TAT = 8 - 0 = 8\`, \`WT = 8 - 8 = 0\`.
- \`P2\` runs \`8 -> 12\`: \`CT=12\`, \`TAT = 12 - 0 = 12\`, \`WT = 12 - 4 = 8\`.
- Average \`WT = (0 + 8) / 2 = 4 ms\`. *(Under SJF: \`P2\` runs first \`0->4\`, Average \`WT = (4 + 0)/2 = 2 ms\`!)*`,
    common_mistakes: [
      'Forgetting to subtract Arrival Time (`AT`) when computing Turnaround Time (`CT - AT`), OR subtracting Arrival Time twice when computing Waiting Time (`TAT - BT` already accounts for `AT`!).',
    ],
    lmn_summary_md:
      '- `TAT = CT - AT`; `WT = TAT - BT`.\n- **Convoy Effect** -> FCFS flaw; **Starvation** -> SJF/Priority flaw (solved by **Aging**).',
    schema_seed_id: null,
    prompt_text:
      'Three processes arrive at `t = 0`: `P1 (Burst = 4)`, `P2 (Burst = 3)`, `P3 (Burst = 2)`. Under **Round Robin** scheduling with Time Quantum `q = 2` (queue order `P1, P2, P3`), at what time does `P2` complete (`CT`), and what is `P2`’s Waiting Time (`WT`)?',
    starter_payload: {
      options: [
        'CT = 8, WT = 5',
        'CT = 9, WT = 6',
        'CT = 7, WT = 4',
        'CT = 5, WT = 2',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Timeline runs [0..2 P1] -> [2..4 P2] -> [4..6 P3(done)] -> [6..8 P1(done)] -> [8..9 P2(done)], so P2 finishes at t = 9, not t = 8.',
        'Correct: Gantt timeline is [0..2 P1] -> [2..4 P2] -> [4..6 P3(done)] -> [6..8 P1(done)] -> [8..9 P2(done)]. Thus P2 completes at CT = 9, TAT = 9 - 0 = 9, and WT = 9 - 3 = 6.',
        'Incorrect: P3 finishes at t = 6, while P2 still had 1 burst unit left after [2..4] and runs after P1 finishes [6..8].',
        'Incorrect: P3 (burst 2) finishes at t = 6; P2 runs [2..4] then resumes at [8..9].',
      ],
    },
    hints: [
      'Trace the Ready Queue step by step! At `t=0`: `[P1(4), P2(3), P3(2)]`.',
      '`0..2`: `P1` runs 2 (2 left), requeues behind `P3`. `2..4`: `P2` runs 2 (1 left), requeues behind `P1`. `4..6`: `P3` finishes!',
      'Wait: Check who ran at 6..8 (`P1`!) and 8..9 (`P2`!): `P2` finishes at `CT = 9`, `WT = 9 - 3 = 6`!',
    ],
    approaches: {
      naive: {
        title: 'Skipping Requeue Order',
        summary: 'Running `P2` before `P1` at t=6 violates FIFO ready-queue requeuing.',
        code: `At t=2, P1 re-enters queue ahead of P2!`,
      },
      optimal: {
        title: 'Strict Round-Robin Gantt Trace',
        summary: '[0..2 P1][2..4 P2][4..6 P3][6..8 P1][8..9 P2] -> P2 CT=9, WT=6.',
        code: `TAT = 9 - 0 = 9; WT = 9 - 3 = 6`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Wipro', 'Cognizant GenC'],
    interview_followup:
      'What happens to Average Turnaround Time and Context-Switch Overhead if Time Quantum `q` shrinks from 20ms down to 0.5ms?',
  },
  {
    problem_id: 'core-os-core-01',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Core',
    benchmark_source_style: 'Synchronization & Concurrency Drill',
    topic: 'Race Conditions, Critical Section, Mutex vs Semaphores',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Mutex = lock with strict *ownership* protecting a Critical Section; Counting Semaphore = signaling integer tracking available resource slots (`Producer-Consumer`).',
    real_world_analogy:
      'A **Mutex** is a restroom key—only the person holding the key may enter AND unlock it on exit. A **Counting Semaphore** is a display saying "5 parking spots left"—different attendants can decrement on entry and increment on exit!',
    concept_explanation_md: `When two threads run \`counter++\` simultaneously, CPU instructions break into \`LOAD -> ADD 1 -> STORE\`. Without synchronization, both threads read \`10\`, write \`11\`, and **one update disappears (Race Condition)**!

### Mutex vs Semaphore (Classic Comparison)
| Property | Mutex (Lock) | Counting Semaphore |
| :--- | :--- | :--- |
| **Mechanism** | Mutual exclusion lock | Integer signaling counter (\`wait(S)\` / \`signal(S)\`) |
| **Ownership** | **Yes**—only locking thread unlocks | **No**—any thread/ISR can call \`signal()\` |
| **Use Case** | Guard shared Critical Section | Bounded **Producer-Consumer** (\`empty=N, full=0\`) & connection pools |

### 3 Critical Section Requirements
1. **Mutual Exclusion** (max 1 thread inside)
2. **Progress** (outsiders cannot block selection)
3. **Bounded Waiting** (nobody starves forever)`,
    concept_diagram: `Bounded Buffer Producer-Consumer (size N):
Producer: wait(empty) -> lock(mutex) -> push(item) -> unlock(mutex) -> signal(full)
Consumer: wait(full)  -> lock(mutex) -> pop(item)  -> unlock(mutex) -> signal(empty)`,
    key_terms: [
      {
        term: 'Race Condition',
        definition: 'Bug where program outcome depends on non-deterministic OS thread scheduling over shared mutable state.',
      },
      {
        term: 'Busy Waiting (Spinlock)',
        definition: 'Thread burns CPU spinning in a loop waiting for a lock (only worthwhile for tiny multi-core critical sections).',
      },
    ],
    worked_example_md: `In Producer-Consumer: Why MUST \`wait(empty)\` run **BEFORE** \`lock(mutex)\`?
If a Producer holds \`mutex\` first and then sleeps on \`wait(empty)\` because the buffer is full, the Consumer can NEVER acquire \`mutex\` to drain an item—causing an instant **Deadlock**!`,
    common_mistakes: [
      'Calling Mutex and Binary Semaphore identical—a Mutex carries strict thread ownership (preventing accidental unlock by another thread).',
    ],
    lmn_summary_md:
      '- **Mutex** = strict thread ownership (protect shared data).\n- **Counting Semaphore** = resource counter / signaling (`empty`, `full` in Producer-Consumer).\n- Acquire `wait(empty/full)` BEFORE `lock(mutex)` to prevent deadlock!',
    schema_seed_id: null,
    prompt_text:
      'In a multi-threaded Producer-Consumer bounded queue of capacity `N` using `mutex` (initially `1`), `empty` (`N`), and `full` (`0`), what fails if the Producer reverses the lock order to `lock(mutex); wait(empty);` when the buffer becomes full?',
    starter_payload: {
      options: [
        'Nothing breaks; buffer capacity safely expands beyond `N`.',
        'Immediate Deadlock: Producer holds `mutex` while blocked waiting for `empty`, preventing Consumer from entering `mutex` to consume and signal `empty`.',
        'Race condition only when `N` is even.',
        'Starvation of the Operating System idle thread.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Semaphores enforce capacity; acquiring `mutex` outside `wait(empty)` locks the queue.',
        'Correct: Classic Hold-and-Wait circular deadlock between Producer holding `mutex` and Consumer needing `mutex` to free a slot.',
        'Incorrect: Deadlocks regardless of parity of `N`.',
        'Incorrect: Producer and Consumer deadlock each other, not the OS idle loop.',
      ],
    },
    hints: [
      'Suppose buffer is full (`empty = 0`) and Producer runs `lock(mutex)` then `wait(empty)`.',
      'Producer goes to sleep while STILL holding `mutex`!',
      'Consumer runs `lock(mutex)` to free a slot -> blocked forever = Deadlock.',
    ],
    approaches: {
      naive: {
        title: 'Acquire Mutex Before Counting Semaphore',
        summary: 'Sleeps inside Critical Section while holding lock.',
        code: `lock(mutex); wait(empty); // DEADLOCK when buffer full!`,
      },
      optimal: {
        title: 'Wait on Resource Slot First',
        summary: 'Only acquires `mutex` after guaranteeing buffer slot exists.',
        code: `wait(empty); lock(mutex); push(item); unlock(mutex); signal(full);`,
      },
    },
    company_tags: ['Amazon', 'Infosys DSE', 'Qualcomm', 'TCS Digital'],
    interview_followup:
      'What is Priority Inversion, and how does Priority Inheritance in RTOS mutexes solve it?',
  },
  {
    problem_id: 'core-os-core-02',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Core',
    benchmark_source_style: 'Deadlocks & Banker Safety Drill',
    topic: 'Deadlocks: 4 Coffman Conditions & Banker’s Algorithm',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Deadlock occurs ONLY if ALL 4 Coffman Conditions hold simultaneously: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait. Break Circular Wait cleanly via global lock ordering.',
    real_world_analogy:
      'Two cars meet on a single-lane bridge from opposite ends: neither backs up (**No Preemption**), both occupy half the bridge (**Hold & Wait**), only 1 car fits (**Mutual Exclusion**), and each waits for the other (**Circular Wait**).',
    concept_explanation_md: `### 1. The 4 Necessary Coffman Conditions (Break ANY 1 -> Zero Deadlock!)
1. **Mutual Exclusion:** Only one process uses a non-shareable resource at a time.
2. **Hold and Wait:** Process holds Resource A while requesting Resource B.
3. **No Preemption:** OS cannot forcefully yank a held resource away.
4. **Circular Wait:** \`P1\` waits for \`P2\`, ..., \`Pk\` waits for \`P1\`. *(Best practical fix in backend code: **Global Lock Ordering**—always lock lower ID \`lock(min(id1, id2))\` first!)*

### 2. Prevention vs Avoidance (Banker's) vs Detection & Recovery
- **Prevention:** Design rules breaking >=1 Coffman condition statically (e.g., Global Lock Ordering prevents Circular Wait; requesting all resources upfront prevents Hold & Wait).
- **Avoidance (Banker's Algorithm):** Dynamically inspects every request upfront—only grants resources if at least one **Safe Sequence** remains (\`Need[i] <= Available\`, returning \`Allocation[i]\` after completion).
- **Detection & Recovery:** Allow deadlocks to form, periodically run a wait-for cycle detector, and recover via **process termination** (abort lowest-cost victim) or **resource preemption + rollback**.`,
    concept_diagram: `Total Available = 3 resources
P0: Alloc=2, Max=4 (Need=2) | P1: Alloc=5, Max=6 (Need=1) | P2: Alloc=2, Max=7 (Need=5)
Safe Check: Available 3 >= Need(P1)=1 -> Run P1! New Available = 3 + 5 = 8 -> Run P0 -> Run P2! (SAFE!)`,
    key_terms: [
      {
        term: 'Global Lock Ordering',
        definition: 'Breaking Circular Wait by acquiring locks strictly in ascending numeric/lexicographic order.',
      },
      {
        term: 'Safe State vs Unsafe State',
        definition: 'Safe state guarantees a sequence completing all processes with zero deadlock; Unsafe merely warns deadlock *might* occur if processes claim max simultaneously.',
      },
    ],
    worked_example_md: `Two bank transfers run concurrently: \`transfer(A -> B)\` and \`transfer(B -> A)\`.
- If \`transfer(from, to)\` blindly locks \`from\` then \`to\`, Thread 1 locks \`A\` waiting for \`B\`, and Thread 2 locks \`B\` waiting for \`A\` -> **Circular Wait Deadlock!**
- Fix: \`first = min(A, B); second = max(A, B); lock(first); lock(second);\` -> Circular Wait becomes mathematically impossible!`,
    common_mistakes: [
      'Confusing Deadlock (blocked forever sleeping) with Livelock (threads actively keep changing state retrying politely without making progress).',
    ],
    lmn_summary_md:
      '- **4 Coffman Conditions:** Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.\n- Practical fix: break Circular Wait via **ascending lock ordering**.\n- Banker’s formula: \`Need = Max - Allocation\`.',
    schema_seed_id: null,
    prompt_text:
      'In a backend banking engine, Thread 1 runs `transfer(acc1, acc2, 100)` while Thread 2 simultaneously runs `transfer(acc2, acc1, 50)`, acquiring locks in `(from, to)` order. Which Coffman condition gets triggered to cause a deadlock, and what is the simplest production fix?',
    starter_payload: {
      options: [
        'Mutual Exclusion; remove all locks completely.',
        'Circular Wait; enforce global canonical lock ordering (`lock(min(acc1, acc2))` then `lock(max(acc1, acc2))`).',
        'Starvation; restart the database every minute.',
        'No Preemption; switch from Mutex to Round Robin CPU scheduling.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Removing locks causes Lost Updates and race conditions in financial ledgers.',
        'Correct: T1 holding `acc1` needing `acc2` while T2 holds `acc2` needing `acc1` forms a Circular Wait; sorting lock acquisition eliminates cycles permanently.',
        'Incorrect: Both threads sleep indefinitely rather than restarting.',
        'Incorrect: CPU scheduling does not break mutex ownership cycles.',
      ],
    },
    hints: [
      'Notice Thread 1 grabs `acc1` -> wants `acc2`, while Thread 2 grabs `acc2` -> wants `acc1`.',
      'That cycle breaks when BOTH threads agree to lock the smaller account ID first!',
      'Circular Wait broken by canonical lock ordering.',
    ],
    approaches: {
      naive: {
        title: 'Caller-Order Locking',
        summary: 'Deadlocks whenever two threads pass reversed account pairs.',
        code: `lock(from); lock(to);`,
      },
      optimal: {
        title: 'Ascending ID Lock Ordering',
        summary: 'Guarantees DAG lock hierarchy with zero cycles.',
        code: `first, second = (a, b) if a.id < b.id else (b, a)\nlock(first); lock(second);`,
      },
    },
    company_tags: ['Amazon', 'TCS Digital', 'Infosys DSE', 'Goldman Sachs'],
    interview_followup:
      'What is the difference between a Deadlock and a Livelock?',
  },
  {
    problem_id: 'core-os-core-03',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Core',
    benchmark_source_style: 'Memory Management & Addressing',
    topic: 'Paging, Segmentation, Virtual Memory & Page Faults',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Paging splits memory into fixed-size Pages/Frames (eliminating External Fragmentation); Virtual Memory runs programs larger than RAM via on-demand Page Faults.',
    real_world_analogy:
      'Think of reading a 1,000-page textbook when your desk only holds 4 open pages (**Frames**): **Virtual Memory** lets you keep only active pages on the desk and swap missing pages (**Page Fault**) from your bookshelf (Disk/SSD) on demand!',
    concept_explanation_md: `### 1. Contiguous Allocation Problems -> Why Paging & Segmentation Exist
- **External Fragmentation:** Free RAM exists in scattered tiny holes smaller than a new process.
- **Internal Fragmentation:** A fixed slot is slightly bigger than requested, wasting unused leftover bytes inside the allocated block.

### 2. Paging vs Segmentation
- **Paging:** Splits Logical Address \`[Page # (p) | Offset (d)]\` into equal fixed-size blocks (e.g., \`4 KB\`). MMU replaces \`p\` with Physical \`Frame # (f)\` from the **Page Table**; **Offset \`d\` stays identical**! Zero External Fragmentation; slight Internal Fragmentation only on a process's final page.
- **Segmentation:** Splits memory into variable-sized logical regions (\`Code\`, \`Heap\`, \`Stack\`) matching programmer view; prone to External Fragmentation.

### 3. Virtual Memory & Page Fault Handler
When valid bit \`= 0\` in Page Table -> CPU traps (**Page Fault**): OS finds free RAM frame (or evicts a page), loads page from SSD, updates Page Table (\`valid = 1\`), and **restarts the instruction**.`,
    concept_diagram: `Logical Addr (16-bit, 4KB=2^12 page size): [ 4-bit Page p | 12-bit Offset d ]
                                                    |                 |
                                            [ Page Table: p->f ]      | (same!)
                                                    v                 v
Physical Addr:                              [ Frame f         | Offset d ]`,
    key_terms: [
      {
        term: 'MMU (Memory Management Unit)',
        definition: 'Hardware unit translating virtual addresses into physical RAM addresses at run time.',
      },
      {
        term: 'Page Fault',
        definition: 'Trap triggered when accessing a valid virtual page not currently resident in physical RAM frames.',
      },
    ],
    worked_example_md: `Suppose Virtual Memory uses \`4 KB\` (\`2^12\` bytes) pages and a \`32-bit\` address space:
- Lowest **12 bits** = Page Offset \`d\` (\`0..4095\`).
- Upper **\`32 - 12 = 20\` bits** = Virtual Page Number \`p\` -> \`2^20 = 1 Million\` pages per process!`,
    common_mistakes: [
      'Swapping fragmentation: Paging causes small **Internal** fragmentation (last page half-empty), NOT External fragmentation; Segmentation causes **External** fragmentation.',
    ],
    lmn_summary_md:
      '- **Paging:** Fixed Pages/Frames -> zero External Fragmentation, tiny Internal Fragmentation.\n- Page Size = \`2^k\` -> Offset takes \`k\` low bits.\n- **Page Fault** loads missing page from disk and retries the instruction.',
    schema_seed_id: null,
    prompt_text:
      'A 32-bit virtual address system uses `4 KB` (`4096 = 2^12` bytes) pages. How many bits encode the Page Offset vs Virtual Page Number, and which fragmentation type is eliminated by Paging?',
    starter_payload: {
      options: [
        '20 bits for Offset, 12 bits for Page Number; eliminates Internal Fragmentation.',
        '12 bits for Offset, 20 bits for Page Number; eliminates External Fragmentation.',
        '16 bits for Offset, 16 bits for Page Number; eliminates Page Faults completely.',
        '12 bits for Offset, 20 bits for Page Number; introduces severe External Fragmentation.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Offset size matches `log2(PageSize) = 12` bits, leaving 20 bits for Page Number.',
        'Correct: `4 KB = 2^12` needs 12 offset bits (`32 - 12 = 20` page bits), and uniform frame sizing eliminates External Fragmentation.',
        'Incorrect: Page faults depend on working set vs physical RAM, not address split symmetry.',
        'Incorrect: External fragmentation occurs in variable-size Segmentation, not fixed-size Paging.',
      ],
    },
    hints: [
      'Since Page Size = `4096 = 2^12` bytes, how many bits address every byte inside 1 page?',
      '`12` bits for Offset -> remaining `32 - 12 = 20` bits identify the Page Number.',
      'Uniform-size frames mean ANY free frame fits ANY virtual page -> zero External Fragmentation.',
    ],
    approaches: {
      naive: {
        title: 'Contiguous Variable Partitions',
        summary: 'Leaves tiny unusable memory holes between segments.',
        code: `External Fragmentation wastes free RAM!`,
      },
      optimal: {
        title: 'Fixed 4KB Page/Frame Translation',
        summary: 'Decouples contiguous virtual pages from non-contiguous physical frames.',
        code: `PageNumber = vaddr >> 12; Offset = vaddr & 0xFFF;`,
      },
    },
    company_tags: ['Infosys SE', 'TCS Digital', 'Qualcomm', 'Wipro'],
    interview_followup:
      'If a 32-bit process has 1 million Page Table entries of 4 bytes each (4 MB per process!), how do Multi-Level Page Tables save RAM?',
  },
  {
    problem_id: 'core-w5-os-01',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Core',
    benchmark_source_style: 'Virtual Memory & TLB Calculation',
    topic: 'Effective Memory Access Time (TLB Hit Ratio)',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      '`EAT = h * (TLB + Mem) + (1 - h) * (TLB + 2 * Mem)` (always include the initial TLB probe time on BOTH hit and miss branches!).',
    real_world_analogy:
      'Looking up a classmate’s phone number in your **Recent Recents cache (`TLB`)**: if found (10 ns), dial straight to them (+100 ns); if missing, you STILL spent 10 ns checking Recents before looking in the main directory (+100 ns) and dialing (+100 ns)!',
    concept_explanation_md: `Because the **Page Table** itself sits in main RAM, translating every virtual address would double RAM latency (1 read for Page Table + 1 read for Data).

CPUs speed this up using the **TLB (Translation Lookaside Buffer)**—a fast associative hardware cache inside the MMU:
- **TLB Hit (probability \`h\`):** Check TLB + Read Data RAM -> \`TLB + Mem\`.
- **TLB Miss (probability \`1 - h\`):** Check TLB (miss!) + Read Page Table in RAM + Read Data RAM -> \`TLB + 2 * Mem\`.`,
    concept_diagram: `Virtual Address ---> [ TLB Cache (10ns) ]
                         |-- HIT (80%):  10ns + 100ns (Data RAM)           = 110ns
                         |-- MISS (20%): 10ns + 100ns (PT) + 100ns (Data)  = 210ns`,
    key_terms: [
      {
        term: 'TLB (Translation Lookaside Buffer)',
        definition: 'Ultra-fast MMU hardware cache storing recent `Virtual Page -> Physical Frame` mappings.',
      },
    ],
    worked_example_md: `Given \`TLB = 10 ns\`, \`Mem = 100 ns\`, \`h = 0.8\`:
- Hit cost = \`10 + 100 = 110 ns\`
- Miss cost = \`10 + 100 + 100 = 210 ns\`
- \`EAT = 0.8 * 110 + 0.2 * 210 = 88 + 42 = 130 ns\`.`,
    common_mistakes: [
      'Forgetting to include `TLB` probe time inside the Miss branch `(1 - h) * (TLB + 2 * Mem)`.',
    ],
    lmn_summary_md:
      '- TLB Hit: 1 TLB lookup + 1 physical memory read.\n- TLB Miss: 1 TLB lookup + 1 page table read + 1 data read.',
    schema_seed_id: null,
    prompt_text:
      'A paging system has a TLB access time of 10 ns, main memory access time of 100 ns, and a TLB hit ratio of 80% (0.8). Assuming a single-level page table, what is the Effective Access Time (ns)?',
    starter_payload: {
      options: ['110 ns', '130 ns', '150 ns', '210 ns'],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: 110 ns is only the hit case (10 + 100).',
        'Correct: `0.8 * (10 + 100) + 0.2 * (10 + 200) = 88 + 42 = 130 ns`.',
        'Incorrect: Double-counted page table access on hit.',
        'Incorrect: 210 ns is only the miss case.',
      ],
    },
    hints: [
      'Hit path = `10 + 100 = 110 ns` (80% weight).',
      'Miss path = `10 + 100 + 100 = 210 ns` (20% weight).',
      '`0.8 * 110 + 0.2 * 210 = 88 + 42 = 130 ns`.',
    ],
    approaches: {
      naive: {
        title: 'Ignoring TLB Cost on Miss',
        summary: 'Underestimates miss penalty by omitting the failed TLB probe.',
        code: `EAT = 0.8 * 110 + 0.2 * 200`,
      },
      optimal: {
        title: 'Exact Weighted Hit/Miss Formula',
        summary: 'Always include TLB lookup time on both branches.',
        code: `0.8 * (10 + 100) + 0.2 * (10 + 2 * 100) = 130 ns`,
      },
    },
    company_tags: ['Infosys DSE', 'Qualcomm', 'TCS Prime'],
    interview_followup:
      'How do 4-level x86-64 page tables change the miss penalty without TLB hits?',
  },
  {
    problem_id: 'core-os-adv-01',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Page Replacement & Thrashing Lab',
    topic: 'Page Replacement (FIFO, Belady’s Anomaly, LRU, Optimal) & Thrashing',
    difficulty: 'Difficult',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'FIFO suffers Belady’s Anomaly (giving MORE RAM frames can increase page faults!); LRU and Optimal are stack algorithms immune to Belady’s Anomaly; `Working Set > RAM` triggers Thrashing.',
    real_world_analogy:
      'Imagine organizing a tiny 3-slot desk: **FIFO** throws out whichever book you placed on the desk earliest—even if you are reading it right now! **LRU** throws out the book untouched for the longest time.',
    concept_explanation_md: `When a **Page Fault** occurs and all RAM frames are full, the OS chooses a victim frame to evict:

1. **Optimal (OPT):** Evict the page unused for the *longest time in the future*. Unimplementable online, used as theoretical benchmark.
2. **LRU (Least Recently Used):** Evict the page unused for the *longest time in the past*. Standard practical cache/page policy.
3. **FIFO:** Evicts oldest inserted page—can evict heavily active hot pages! **Belady's Anomaly:** Under FIFO with sequence \`1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5\`, **3 frames cause 9 faults**, while **4 frames cause 10 faults**!
4. **Thrashing:** When combined active working sets exceed physical RAM, CPU utilization collapses while the kernel continuously swaps pages to/from disk.`,
    concept_diagram: `Reference: 7, 0, 1, 2, 0, 3, 0, 4 | 3 Frames (LRU):
[7] -> [7,0] -> [7,0,1] -> [2,0,1](evict 7) -> HIT(0) -> [2,0,3](evict 1) -> HIT(0) -> [4,0,3](evict 2)
Total LRU Faults = 6`,
    key_terms: [
      {
        term: 'Belady’s Anomaly',
        definition: 'Counterintuitive FIFO anomaly where adding more physical page frames increases the total number of page faults.',
      },
      {
        term: 'Thrashing & Working Set',
        definition: 'High disk-paging overhead starving CPU execution whenever active pages (`Working Set`) exceed available RAM.',
      },
    ],
    worked_example_md: `Trace **LRU** on 3 frames for sequence \`1, 2, 3, 2, 4, 1, 5\`:
- \`1, 2, 3\`: 3 misses -> frames \`[1, 2, 3]\` (LRU order oldest->newest: 1, 2, 3).
- \`2\`: **HIT** -> \`2\` moves to most recent -> order \`[1, 3, 2]\`.
- \`4\`: miss -> evicts \`1\` -> order \`[3, 2, 4]\` (fault 4).
- \`1\`: miss -> evicts \`3\` -> order \`[2, 4, 1]\` (fault 5).
- \`5\`: miss -> evicts \`2\` -> order \`[4, 1, 5]\` (fault 6). Total = **6 faults**.`,
    common_mistakes: [
      'Thinking LRU suffers from Belady’s Anomaly—any stack algorithm (Optimal, LRU) strictly preserves subset inclusion (`frames(N) ⊆ frames(N+1)`), so more frames NEVER hurt!',
    ],
    lmn_summary_md:
      '- **Belady’s Anomaly** happens in **FIFO**, NEVER in **LRU** or **Optimal**.\n- **Thrashing** -> fix by reducing degree of multiprogramming / Working Set control.',
    schema_seed_id: null,
    prompt_text:
      'Compare FIFO vs LRU page replacement across increasing RAM frames. Which statement is strictly TRUE, and how does the OS diagnose Thrashing?',
    starter_payload: {
      options: [
        'Both FIFO and LRU suffer from Belady’s Anomaly; Thrashing means CPU utilization hits 100%.',
        'FIFO suffers Belady’s Anomaly (more frames can yield MORE faults), whereas LRU & Optimal are stack algorithms immune to it; Thrashing collapses CPU utilization due to continuous paging.',
        'Optimal replacement causes Thrashing whenever a TLB is enabled.',
        'LRU always causes more page faults than FIFO on temporal loops.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: LRU never suffers Belady’s Anomaly, and Thrashing drops CPU utilization near 0% as disk I/O saturates.',
        'Correct: Stack inclusion protects LRU/Optimal from Belady’s Anomaly, while excessive multiprogramming exceeding the Working Set triggers Thrashing.',
        'Incorrect: Optimal produces the minimum possible page faults.',
        'Incorrect: Temporal locality works strongly in LRU’s favor.',
      ],
    },
    hints: [
      'Which classic non-stack policy fails subset inclusion and exhibits Belady’s Anomaly?',
      'FIFO forgets recent usage; LRU protects recently used hot pages.',
      'During Thrashing, processes spend almost all their time waiting on swap disk I/O.',
    ],
    approaches: {
      naive: {
        title: 'Evict Oldest Load Time Blindly (FIFO)',
        summary: 'Discards hot pages loaded early, triggering extra faults.',
        code: `victim = queue.popleft() // Belady's Anomaly risk`,
      },
      optimal: {
        title: 'Clock / LRU Approximation + Working-Set Admission',
        summary: 'Keeps recently referenced pages resident and suspends jobs if faults spike.',
        code: `if faultRate > threshold: suspend_process()`,
      },
    },
    company_tags: ['Amazon', 'Qualcomm', 'TCS Prime', 'Infosys SP'],
    interview_followup:
      'Since exact hardware timestamps for LRU on every memory read are too expensive, how does the Clock (Second-Chance) algorithm approximate LRU using just 1 reference bit?',
  },
  {
    problem_id: 'core-os-adv-02',
    week_number: 3,
    domain: 'OS',
    pillar_id: 'os',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Unix Process Internals',
    topic: 'fork(), Copy-on-Write (CoW), Zombie & Orphan Processes',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      '`fork()` clones the process (`2^n - 1` children after `n` unconditional forks) using lazy Copy-on-Write pages; un-reaped dead children become **Zombies** until parent calls `wait()`.',
    real_world_analogy:
      'Calling `fork()` is like sharing one master textbook with a twin using sticky notes: neither copies all 500 pages up front—you only photocopy a specific page (**Copy-on-Write**) if one of you writes on it!',
    concept_explanation_md: `### 1. How \`fork()\` & Copy-on-Write (CoW) Work
- \`fork()\` returns \`0\` in the **Child** and child’s \`PID (> 0)\` in the **Parent**. Calling \`fork()\` \`n\` consecutive times unconditionally spawns \`2^n\` total processes (\`2^n - 1\` new children).
- **Copy-on-Write:** Instead of immediately copying gigabytes of parent RAM, Linux points Parent & Child page tables to the *same* read-only physical frames; only when one writes does the kernel duplicate that single 4KB page!

### 2. Zombie vs Orphan Process
- **Zombie Process (\`Z\`):** Child finishes \`exit()\`, freeing its memory, EXCEPT its **PCB row stays in the kernel table** holding its exit code until Parent calls \`wait()\` (if parent ignores \`SIGCHLD\`, Zombies accumulate and exhaust PIDs!).
- **Orphan Process:** Parent dies *before* the child finishes -> kernel/PID 1 (\`systemd\`/\`init\`) adopts the orphan cleanly and calls \`wait()\` when it exits.`,
    concept_diagram: `Parent alive, Child dies, no wait()  ---> ZOMBIE (holds PID slot in PCB table!)
Parent dies first, Child still alive ---> ORPHAN (re-parented to PID 1 init/systemd!)`,
    key_terms: [
      {
        term: 'Copy-on-Write (CoW)',
        definition: 'Kernel optimization sharing read-only physical memory frames across `fork()` until either process attempts a write.',
      },
      {
        term: 'Zombie Process',
        definition: 'Terminated child whose exit status has not yet been collected via `wait()` by its living parent.',
      },
    ],
    worked_example_md: `\`\`\`c
int main() {
    fork(); // 2 processes now
    fork(); // Each forks -> 4 total processes!
    printf("Hi\\n");
}
\`\`\`
Prints \`"Hi"\` **4 times** (\`2^2\`). And \`exec()\` right after \`fork()\` replaces the child's code cleanly without wasting RAM copying the parent's heap first thanks to CoW!`,
    common_mistakes: [
      'Confusing **Zombie** (dead child, alive negligent parent -> wastes PID slot!) with **Orphan** (alive child, dead parent -> harmlessly adopted by `init`).',
    ],
    lmn_summary_md:
      '- `n` unconditional `fork()` calls -> `2^n` total processes.\n- **Zombie:** Child dead, parent alive & forgot `wait()`. **Orphan:** Parent dead, adopted by PID 1.',
    schema_seed_id: null,
    prompt_text:
      'A C server spawns short-lived child workers with `fork()`, forgets to call `wait()` or handle `SIGCHLD`, and eventually fails to spawn new processes even though RAM is 80% free. What happened?',
    starter_payload: {
      options: [
        'Orphan processes consumed all CPU time because PID 1 refused to adopt them.',
        'Finished children became Zombie processes holding entries in the kernel process/PID table until reaped.',
        'Copy-on-Write duplicated 100% of kernel RAM synchronously.',
        'Virtual Memory switched from Paging to Segmentation.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: PID 1 automatically adopts and reaps Orphans; here the Parent is STILL alive!',
        'Correct: Un-reaped terminated children stay as Zombies consuming PID slots and PCB table capacity.',
        'Incorrect: CoW avoids full copying until writes occur.',
        'Incorrect: Memory addressing architecture is unchanged.',
      ],
    },
    hints: [
      'Note that the parent process is still RUNNING—so children are not Orphans.',
      'What stays behind when a child calls `exit()` and the living parent never reads its exit code via `wait()`?',
      'Zombie processes exhaust OS PIDs!',
    ],
    approaches: {
      naive: {
        title: 'Fire-and-Forget fork()',
        summary: 'Leaks PCB/PID slots as un-reaped Zombies.',
        code: `if (fork() == 0) { runTask(); exit(0); } // Missing waitpid!`,
      },
      optimal: {
        title: 'Non-Blocking SIGCHLD Reaping',
        summary: 'Reaps every exited child cleanly via `waitpid(-1, &status, WNOHANG)`.',
        code: `while (waitpid(-1, NULL, WNOHANG) > 0) {}`,
      },
    },
    company_tags: ['Cisco', 'Qualcomm', 'Amazon', 'TCS Prime'],
    interview_followup:
      'Why does calling `fork() && fork()` in C create 3 processes instead of 4?',
  },

  // =====================================================================
  // PILLAR 4: Computer Networks (Week 4) — Foundation -> Core -> Interview / Advanced
  // =====================================================================
  {
    problem_id: 'core-cn-fnd-01',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Foundation',
    benchmark_source_style: 'Network Architecture Fundamentals',
    topic: 'OSI 7-Layer vs TCP/IP Model & Header Encapsulation',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Top-down encapsulation adds layer headers: App `Data` -> L4 `Segment` (ports, TCP/UDP) -> L3 `Packet` (IP, Router) -> L2 `Frame` (MAC, Switch) -> L1 `Bits`.',
    real_world_analogy:
      'Sending an international parcel: you put a letter inside a **sealed inner envelope** (App/TLS Data), put a **room number** on it (Port / TCP Segment), put it inside a **shipping box with street/city** (IP Packet), and hand it to **local courier trucks** changing stickers at every warehouse (MAC Frame).',
    concept_explanation_md: `Notice two models in every placement interview: the theoretical **7-Layer OSI Model** vs the practical **4-Layer TCP/IP Model** used by the real Internet.

| OSI Layer | TCP/IP Layer | Unit (PDU) | Key Protocols / Hardware |
| :--- | :--- | :--- | :--- |
| 7. Application / 6. Presentation / 5. Session | **Application** | Data | HTTP, HTTPS/TLS, DNS, SMTP |
| **4. Transport** | **Transport** | **Segment / Datagram** | **TCP, UDP** (Port numbers \`443, 80, 53\`) |
| **3. Network** | **Internet** | **Packet** | **IP, ICMP, Router** (Logical routing) |
| **2. Data Link** | **Link / Network Access** | **Frame** | **Ethernet, MAC, Switch** |
| **1. Physical** | **Link / Physical** | Bits | Fiber, Cat6 cable, Wi-Fi radio |`,
    concept_diagram: `Sender App -> [HTTP Data]
           -> +[TCP Ports (L4)]       = SEGMENT
           -> +[Src/Dst IP (L3)]      = PACKET   (Switches ignore L3; Routers read L3!)
           -> +[Src/Dst MAC (L2)+FCS] = FRAME
           -> Electrical / Light Bits (L1)`,
    key_terms: [
      {
        term: 'Encapsulation',
        definition: 'Each layer down the sender stack wraps payload inside its own header; receiver peels headers off bottom-up.',
      },
      {
        term: 'Switch vs Router Layer',
        definition: 'Switch forwards Layer-2 Ethernet Frames by MAC table; Router forwards Layer-3 IP Packets across networks by IP table.',
      },
    ],
    worked_example_md: `When a **Layer-2 Switch** receives an Ethernet frame on your college LAN, it inspects ONLY the **Layer-2 Destination MAC** (looks up which RJ45 port owns that MAC) and does NOT inspect your Layer-3 IP address or Layer-4 TCP port.`,
    common_mistakes: [
      'Putting IP addresses at Layer 2 or MAC addresses at Layer 3! MAC = Layer 2 (Frames, Switches); IP = Layer 3 (Packets, Routers); Ports/TCP = Layer 4 (Segments).',
    ],
    lmn_summary_md:
      '- **Data -> Segment (L4 TCP) -> Packet (L3 IP) -> Frame (L2 MAC) -> Bits (L1)**.\n- **Switch** = L2 (MAC); **Router** = L3 (IP); **TLS Encryption** = L6 (Presentation).',
    schema_seed_id: null,
    prompt_text:
      'Trace downward packet encapsulation from a browser calling an HTTPS REST API. Which sequence correctly orders Layer 4 -> Layer 3 -> Layer 2 protocol data units (PDUs) and devices?',
    starter_payload: {
      options: [
        'Packet (Switch) -> Segment (Router) -> Frame (TCP port)',
        'Segment (L4 TCP ports) -> Packet (L3 IP addresses, Router) -> Frame (L2 MAC addresses, Switch)',
        'Frame (L4 HTTP) -> Segment (L3 MAC) -> Packet (L2 Wi-Fi)',
        'Bit (L4) -> Frame (L3) -> Packet (L2)',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: PDUs and Layer-2/3 devices are scrambled.',
        'Correct: L4 adds TCP/UDP port headers (Segment), L3 adds IP routing header (Packet, inspected by Routers), and L2 wraps it in a MAC header/trailer (Frame, forwarded by Switches).',
        'Incorrect: HTTP runs at Application Layer 7, not Layer 4.',
        'Incorrect: Bits are Layer 1 physical signals at the bottom.',
      ],
    },
    hints: [
      'Remember mnemonic top-to-bottom: Data -> Segment -> Packet -> Frame -> Bits.',
      'Layer 4 = TCP/UDP Segment; Layer 3 = IP Packet (Router); Layer 2 = Ethernet Frame (Switch).',
      'Look for the option matching Segment (L4 ports) -> Packet (L3 IP/Router) -> Frame (L2 MAC/Switch).',
    ],
    approaches: {
      naive: {
        title: 'Confusing Hardware Layers',
        summary: 'Assumes Switches route IP packets across the Internet.',
        code: `Switch = L2 (MAC); Router = L3 (IP)`,
      },
      optimal: {
        title: 'Clean OSI Layer Mapping',
        summary: 'Pairs PDU, header address, and forwarding device precisely per layer.',
        code: `L7 Data -> L4 Segment -> L3 Packet (Router) -> L2 Frame (Switch) -> L1 Bits`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Wipro', 'Cognizant GenC'],
    interview_followup:
      'Why does the 7-layer OSI Presentation layer (`TLS`, `gzip`) typically sit inside your Application binary in the 4-layer TCP/IP model?',
  },
  {
    problem_id: 'core-cn-fnd-02',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Foundation',
    benchmark_source_style: 'Addressing & Topology Foundations',
    topic: 'MAC vs IP Address Across Hops & Client-Server vs P2P',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'IP addresses stay unchanged end-to-end (Source -> Destination across routers, barring NAT), whereas MAC addresses are rewritten at EVERY router hop for the current local link.',
    real_world_analogy:
      'Sending a parcel from Delhi (`Src IP`) to Bengaluru (`Dst IP`): the sender/receiver addresses on the shipping label stay fixed the whole trip, while the local "Truck A -> Truck B" transfer tag (`Src/Dst MAC`) changes at every intermediate highway hub (`Router`)!',
    concept_explanation_md: `Why do computers need BOTH an IP address AND a MAC address?

1. **MAC Address (Layer 2 — Physical, 48-bit Hex \`AA:BB:CC:11:22:33\`):** Identifies a network card *only inside one local LAN broadcast domain*. Cannot scale globally because MACs have zero geographic hierarchy!
2. **IP Address (Layer 3 — Logical, 32-bit IPv4 / 128-bit IPv6):** Hierarchical network prefix + host ID (\`142.250.x.x\`) enabling routers worldwide to steer packets across continents.
3. **Hop-by-Hop Header Rewrite:** When your packet leaves your Wi-Fi router \`R1\` toward ISP \`R2\`, \`R1\` strips your laptop's MAC frame, keeps \`Src/Dst IP\` intact, and puts \`Src MAC = R1\`, \`Dst MAC = R2\`!

### Client-Server vs Peer-to-Peer (P2P)
- **Client-Server:** Dedicated always-on servers handle central requests/auth (REST APIs, databases). Easy security/consistency, potential central bottleneck.
- **Peer-to-Peer:** Equal peers both consume AND upload chunks/messages directly (BitTorrent, WebRTC voice/video media relay). Scales bandwidth naturally with peers.`,
    concept_diagram: `[Laptop] ===MAC: L->R1===> [Router R1] ===MAC: R1->R2===> [Router R2] ===MAC: R2->Srv===> [Server]
Src/Dst IP remains: Laptop IP -> Server IP across EVERY hop!
Src/Dst MAC swaps:  L->R1     -> R1->R2               -> R2->Server`,
    key_terms: [
      {
        term: 'Default Gateway',
        definition: 'Your local Router’s IP (`192.168.1.1`); packets heading outside your subnet are framed to the Gateway’s MAC.',
      },
      {
        term: 'P2P vs Client-Server',
        definition: 'Centralized server authority/bottleneck vs decentralized peer nodes sharing upload load.',
      },
    ],
    worked_example_md: `Your laptop (\`192.168.1.50\`) sends a packet through 4 intermediate Internet routers to \`93.184.216.34\`.
- At Router #3: What is the **Destination IP**? Still \`93.184.216.34\`!
- What is the **Destination MAC**? The MAC address of **Router #4** (the next physical link hop!).`,
    common_mistakes: [
      'Believing Destination MAC inside a packet always equals the ultimate web server’s MAC address across the Internet—false, Ethernet MACs never cross past your local Router!',
    ],
    lmn_summary_md:
      '- **IP (L3):** End-to-end across routers; **MAC (L2):** Rewritten at every router hop.\n- **Client-Server:** Central control & consistency; **P2P:** Decentralized bandwidth scaling.',
    schema_seed_id: null,
    prompt_text:
      'Your laptop sends an IP packet through 3 intermediate routers to reach a remote cloud server. As the packet hops from Router 1 to Router 2, which header fields stay unchanged vs get rewritten?',
    starter_payload: {
      options: [
        'Destination MAC stays set to the cloud server permanently; Destination IP rewrites at each router.',
        'Source & Destination MAC addresses rewrite at each router hop for the local link, while Destination IP remains the remote server.',
        'Both MAC and IP rewrite to random numbers at every switch.',
        'Switches rewrite IP addresses while Routers leave MAC addresses untouched.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Reversed! MAC is strictly local link-by-link; IP is end-to-end routing.',
        'Correct: Layer-2 frames terminate and re-encapsulate with next-hop MAC addresses at every Router, keeping Destination IP end-to-end.',
        'Incorrect: Switches forward by MAC without mutating headers.',
        'Incorrect: Exactly backwards.',
      ],
    },
    hints: [
      'Can a router in Mumbai look up the MAC address burned onto a server NIC sitting inside AWS Virginia?',
      'No—routers only address the immediate next link neighbor via MAC (L2), while steering toward the final Destination IP (L3).',
      'Therefore MAC rewrites at every hop, while Destination IP remains the remote server end-to-end.',
    ],
    approaches: {
      naive: {
        title: 'Global MAC Assumption',
        summary: 'Assumes Ethernet MAC routing works end-to-end globally.',
        code: `Dst MAC != Remote Cloud Server MAC`,
      },
      optimal: {
        title: 'L3 End-to-End IP + L2 Per-Hop MAC',
        summary: 'Separates global prefix routing from local link framing.',
        code: `Packet.dstIP = ServerIP; Frame.dstMAC = NextRouterMAC`,
      },
    },
    company_tags: ['Cisco', 'TCS NQT', 'Accenture', 'Infosys'],
    interview_followup:
      'How does a NAT (Network Address Translation) home router break the pure rule of unchanged Source IP?',
  },
  {
    problem_id: 'core-cn-fnd-03',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Foundation',
    benchmark_source_style: 'DNS, ARP & DHCP Discovery',
    topic: 'DNS Recursive Resolution, ARP & DHCP Bootstrapping',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'DHCP assigns your local IP via DORA; DNS translates domain -> IP (`Cache -> Recursive Resolver -> Root -> TLD -> Authoritative NS`); ARP resolves IP -> MAC on your LAN.',
    real_world_analogy:
      '**DHCP** is the campus front desk assigning you a dorm room; **DNS** is the phone directory converting `"Dean’s Office"` to an extension number; **ARP** is calling out in your corridor *"Who has room 204? Please raise your hand!"*',
    concept_explanation_md: `Three foundational discovery protocols happen invisibly before your first web page loads:

1. **DHCP (Dynamic Host Configuration Protocol — Port 67/68 UDP):** Grants your device a temporary IP, Subnet Mask, Default Gateway, and DNS Server via 4 steps (**DORA**: *Discover -> Offer -> Request -> Acknowledge*).
2. **DNS (Domain Name System — Port 53 UDP/TCP):** Resolves \`api.codeverse.in\` into an IP via hierarchy:
   \`Browser Cache -> OS /etc/hosts -> ISP/8.8.8.8 Recursive Resolver -> Root Server (.) -> TLD (.in) -> Authoritative Name Server -> Final A/AAAA IP\`
3. **ARP (Address Resolution Protocol):** Broadcasts \`"Who has Gateway IP 192.168.1.1?"\` inside your LAN; Gateway replies unicast with its 48-bit **MAC address** so Ethernet frames can leave your laptop.`,
    concept_diagram: `Browser -> Resolver -> Root (.) ["Try .com TLD"] -> TLD (.com) ["Try ns1.host"] -> Authoritative ["142.250.1.1!"]
On LAN: ARP Broadcast ("Who has 192.168.1.1?") ---> Gateway Unicast Reply ("AA:BB:CC:11:22:33")`,
    key_terms: [
      {
        term: 'ARP vs DNS',
        definition: 'DNS resolves Domain Name -> IP across the Internet; ARP resolves local IP -> MAC within your LAN broadcast domain.',
      },
      {
        term: 'DNS Record Types',
        definition: '`A` (IPv4), `AAAA` (IPv6), `CNAME` (alias to another domain), `MX` (mail server).',
      },
    ],
    worked_example_md: `When you open a fresh laptop on college Wi-Fi and visit \`example.com\`:
1. **DHCP (DORA)** gives your laptop IP \`10.4.2.19\`, Gateway \`10.4.0.1\`, DNS \`8.8.8.8\`.
2. **ARP** discovers Gateway \`10.4.0.1\`'s MAC address so frames can reach the router.
3. **DNS** queries \`8.8.8.8\` (Root -> \`.com\` TLD -> Authoritative) to learn \`example.com\` -> \`93.184.216.34\`.`,
    common_mistakes: [
      'Saying ARP converts IP to Domain Name—that is Reverse DNS (PTR), whereas ARP converts **local IP -> MAC address**!',
    ],
    lmn_summary_md:
      '- **DHCP DORA:** Assigns local IP/Gateway/DNS.\n- **DNS:** Domain -> IP (`Cache -> Resolver -> Root -> TLD -> Authoritative`).\n- **ARP:** Local IP -> MAC via LAN broadcast.',
    schema_seed_id: null,
    prompt_text:
      'Your laptop just obtained local IP `192.168.1.40` and Gateway `192.168.1.1` from DHCP, and DNS resolved `api.example.com` to `93.184.216.34`. Before transmitting the Ethernet frame to the Gateway, which protocol maps `192.168.1.1` to the router’s physical MAC address?',
    starter_payload: {
      options: [
        'BGP (Border Gateway Protocol)',
        'ARP (Address Resolution Protocol via LAN broadcast)',
        'DNS PTR Lookup against Root servers',
        'TLS 1.3 ALPN negotiation',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: BGP exchanges autonomous system routes across global Internet backbones.',
        'Correct: ARP broadcasts on the local Ethernet segment to learn the Gateway IP’s 48-bit MAC address.',
        'Incorrect: DNS maps human hostnames <-> IPs, never hardware MAC addresses.',
        'Incorrect: TLS encrypts Layer-4/7 application streams.',
      ],
    },
    hints: [
      'Which Layer 2/3 helper protocol asks on your local Wi-Fi/LAN "Who has IP 192.168.1.1? Tell me your MAC"?',
      'Notice the frame needs a 48-bit MAC address BEFORE leaving your Ethernet card toward Gateway `192.168.1.1`.',
      'Choose ARP (Address Resolution Protocol via LAN broadcast).',
    ],
    approaches: {
      naive: {
        title: 'Guess Gateway MAC or ARP Remote Server',
        summary: 'ARP broadcasts never cross past local routers.',
        code: `ARP targets Gateway 192.168.1.1, NOT 93.184.216.34!`,
      },
      optimal: {
        title: 'DHCP -> DNS -> ARP Next-Hop Resolution',
        summary: 'Cashed ARP entry lets Ethernet frames steer to the Default Gateway.',
        code: `arp -a # Maps 192.168.1.1 -> router MAC`,
      },
    },
    company_tags: ['Cisco', 'TCS Digital', 'Wipro', 'Cognizant GenC'],
    interview_followup:
      'What happens if a browser runs `DNS` primarily over UDP (`port 53`)—when does DNS switch to TCP?',
  },
  {
    problem_id: 'core-cn-fnd-04',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Foundation',
    benchmark_source_style: 'REST & HTTP Fundamentals',
    topic: 'HTTP Methods, Idempotency, Cookies & Status Codes',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      '`GET`, `PUT`, and `DELETE` are Idempotent (retrying N times leaves identical server state); `POST` is NOT; `401` = unauthenticated vs `403` = logged in but unauthorized.',
    real_world_analogy:
      '`PUT` (setting a light switch **ON**) is idempotent—pressing ON 5 times leaves the light ON. `POST` (pressing "Submit Payment") is NOT idempotent—submitting 5 times without an Idempotency Key could charge 5 times!',
    concept_explanation_md: `### 1. HTTP Methods & Idempotency
- **Idempotent:** Calling the exact request once vs 10 times produces the **same server resource state**.
  - \`GET\`: Read-only, Safe & Idempotent.
  - \`PUT\`: Replace entire resource cleanly (**Idempotent**).
  - \`DELETE\`: Remove resource (**Idempotent**—deleting an already deleted ID still leaves it absent).
  - \`POST\`: Create a new resource / trigger side-effect (**NOT idempotent** by default!).
  - \`PATCH\`: Partial field update (depends on operation; incrementing \`views + 1\` is non-idempotent).

### 2. High-Frequency Placement Status Codes
- **\`200 OK\` / \`201 Created\` / \`204 No Content\`**
- **\`301 Moved Permanently\` / \`304 Not Modified\`**
- **\`400 Bad Request\`** (client validation failed)
- **\`401 Unauthorized\`** (missing or expired login token -> need to authenticate!)
- **\`403 Forbidden\`** (token is VALID, e.g. Student account, but forbidden from \`/admin/users\`!)
- **\`404 Not Found\` / \`429 Too Many Requests\`** (rate-limited!)
- **\`502 Bad Gateway\` / \`503 Service Unavailable\` / \`504 Gateway Timeout\`**`,
    concept_diagram: `Request -> Valid JWT? --NO--> 401 Unauthorized ("Log in first!")
                         |--YES--> Has 'admin' role? --NO--> 403 Forbidden ("Not allowed!")
                                                     |--YES--> 200 OK`,
    key_terms: [
      {
        term: '401 vs 403',
        definition: '`401` = Unauthenticated ("Who are you?"); `403` = Authenticated, Lacks Permission ("I know you, no entry").',
      },
      {
        term: 'HTTP/1.1 vs HTTP/2',
        definition: 'HTTP/2 adds binary framing, header compression (HPACK), and multiplexed streams over 1 TCP connection (fixing HTTP/1.1 Head-of-Line blocking).',
      },
    ],
    worked_example_md: `Suppose a logged-in student with a valid session cookie calls \`POST /api/admin/users\` to suspend an account. Because the server *verified their identity* (\`student\`) and *rejected their role permission*, it MUST return **\`403 Forbidden\`** (never \`401\`!).`,
    common_mistakes: [
      'Returning `401` when a logged-in standard user hits an admin endpoint (`401` means unauthenticated; `403` means insufficient role!).',
      'Thinking `POST` is idempotent or `PUT` is only for creates.',
    ],
    lmn_summary_md:
      '- **Idempotent:** `GET`, `PUT`, `DELETE`; **Non-idempotent:** `POST`.\n- **401** = Missing/invalid login; **403** = Logged in without permission; **429** = Rate limit exceeded.',
    schema_seed_id: null,
    prompt_text:
      'A mobile banking app retries a dropped `POST /payments` request 3 times and double-charges a user, AND separately a logged-in student attempts `GET /api/admin/revenue`. Which HTTP statement accurately describes BOTH issues?',
    starter_payload: {
      options: [
        '`POST` is naturally idempotent by HTTP spec; the admin endpoint should return `401 Unauthorized`.',
        '`POST` is NOT naturally idempotent (use an Idempotency-Key header / use `PUT` semantics), and the authenticated student lacking admin role must receive `403 Forbidden`.',
        'Switch payments to `GET` with query parameters; return `503` for role errors.',
        'Return `301 Moved Permanently` for non-idempotent POST retries.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: `POST` is non-idempotent, and an authenticated user failing RBAC gets `403`, not `401`.',
        'Correct: Non-idempotent `POST` retries duplicate actions unless guarded by an Idempotency-Key, and authenticated RBAC denials return `403 Forbidden`.',
        'Incorrect: Never mutate state via `GET`.',
        'Incorrect: `301` is a permanent URL redirect.',
      ],
    },
    hints: [
      'Remember `POST` creates new effects on every repeat unless deduplicated with an Idempotency-Key.',
      'Between `401` and `403`, the student ALREADY has a valid session ("logged in"), they just lack the `admin` role.',
      'Pick NOT naturally idempotent + 403 Forbidden.',
    ],
    approaches: {
      naive: {
        title: 'Blind Client Retries on POST',
        summary: 'Creates duplicate payment charges when ACKs drop on mobile networks.',
        code: `POST /payments  # Retried 3x -> 3 charges!`,
      },
      optimal: {
        title: 'Idempotency-Key + Proper 403 RBAC',
        summary: 'Deduplicates retries server-side and clearly distinguishes 401 vs 403.',
        code: `Idempotency-Key: pay-uuid-123  // Server returns cached receipt`,
      },
    },
    company_tags: ['Amazon', 'Infosys SE', 'Accenture', 'Deloitte'],
    interview_followup:
      'What security flags (`HttpOnly`, `Secure`, `SameSite`) protect session cookies from XSS and CSRF attacks?',
  },
  {
    problem_id: 'core-cn-core-01',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Core',
    benchmark_source_style: 'Transport Layer & NAT Mechanics',
    topic: 'TCP vs UDP, Sliding Window Flow Control & NAT',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'TCP guarantees reliable ordered streams using Flow Control (`rwnd` protects receiver) & Congestion Control (`cwnd` protects network); UDP trades retries for ultra-low latency.',
    real_world_analogy:
      '**TCP** is a tracked registered courier requiring signed receipts (`ACK`) and halting if your mailbox is full (**Flow Control**); **UDP** is throwing postcards straight over the fence—fast, lightweight, great for live voice calls where old lost audio is useless anyway!',
    concept_explanation_md: `### 1. TCP vs UDP Comparison
- **TCP (Transmission Control Protocol):** Connection-oriented (3-way handshake), byte-stream ordering, checksums + retransmission, **Flow Control** + **Congestion Control**. Used by HTTP/1.1, HTTP/2, SSH, PostgreSQL, SMTP.
- **UDP (User Datagram Protocol):** Connectionless, thin 8-byte header, zero retransmission, preserves message boundaries. Used by DNS queries, live VoIP/Zoom, gaming, and **HTTP/3 (QUIC)**.

### 2. Flow Control vs Congestion Control
- **Flow Control (\`rwnd\`):** Receiver advertises remaining RAM buffer space inside TCP headers so a 10 Gbps server doesn’t overflow a slow smartwatch!
- **Congestion Control (\`cwnd\`):** Estimates intermediate *network router* capacity using Slow Start / packet loss signals.

### 3. NAT (Network Address Translation)
Allows 50 devices sharing private LAN IPs (\`192.168.1.x\`) to share ONE public ISP IPv4 address by rewriting \`(privateIP:port) <-> (publicIP:mappedPort)\` inside the home router.`,
    concept_diagram: `TCP Effective Send Window = min(cwnd [Network], rwnd [Receiver Buffer])
Home LAN (192.168.1.15:54321) --> [NAT Router] --> Public (203.0.113.5:40112) --> Internet`,
    key_terms: [
      {
        term: 'Flow Control vs Congestion Control',
        definition: 'Flow control prevents overwhelming the RECEIVER (`rwnd`); Congestion control prevents overwhelming the NETWORK (`cwnd`).',
      },
      {
        term: 'NAT (PAT)',
        definition: 'Maps multiple private LAN `(IP, port)` pairs onto ports of a single public IPv4 address.',
      },
    ],
    worked_example_md: `A sender’s \`cwnd = 32 KB\`, while the smartphone receiver advertises \`rwnd = 8 KB\` because its app hasn’t drained socket RAM.
How much unacknowledged data can TCP send cleanly right now?
\`min(cwnd, rwnd) = min(32 KB, 8 KB) = 8 KB\`! (**Flow Control** wins!)`,
    common_mistakes: [
      'Confusing Flow Control (`rwnd`, receiver buffer) with Congestion Control (`cwnd`, intermediate routers).',
    ],
    lmn_summary_md:
      '- **TCP Send Window** = `min(cwnd, rwnd)`.\n- **UDP** for latency-sensitive/loss-tolerant traffic (DNS, VoIP, QUIC).\n- **NAT** conserves scarce IPv4 public addresses across LAN hosts.',
    schema_seed_id: null,
    prompt_text:
      'During a file download over TCP, intermediate fiber links have huge capacity (`cwnd = 64 KB`), but the mobile phone’s application thread pauses reading its socket, causing its advertised `rwnd` to drop to `4 KB`. What happens next, and which protocol would better suit a live VoIP audio call?',
    starter_payload: {
      options: [
        'TCP keeps blasting `64 KB` regardless, relying on `cwnd`; use TCP for VoIP too.',
        'TCP throttles in-flight data to `min(cwnd, rwnd) = 4 KB` via Flow Control; use UDP for live VoIP where retransmission latency stalls audio.',
        'NAT converts TCP into UDP automatically whenever `rwnd < cwnd`.',
        'Flow Control controls intermediate routers while Congestion Control measures receiver RAM.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Exceeding `rwnd` drops receiver buffer bytes; TCP respects `min(cwnd, rwnd)`. Also TCP head-of-line retransmissions freeze real-time audio.',
        'Correct: Receiver’s `rwnd` caps the window to prevent buffer overflow (**Flow Control**), and **UDP** drops stale audio packets cleanly instead of stalling live VoIP.',
        'Incorrect: NAT translates IP/Port addresses, never switches transport protocols.',
        'Incorrect: Reversed definitions of Flow Control vs Congestion Control.',
      ],
    },
    hints: [
      'TCP never puts more unacknowledged bytes in flight than `min(cwnd, rwnd)`.',
      'With `rwnd = 4 KB` and `cwnd = 64 KB`, Flow Control caps in-flight data to `4 KB`.',
      'Live voice/video prefers UDP because dropping a late packet beats stalling audio on TCP retries.',
    ],
    approaches: {
      naive: {
        title: 'Unlimited Burst Sending / TCP VoIP',
        summary: 'Overfills slow receivers and adds jitter spikes during packet loss.',
        code: `sendWindow != cwnd only`,
      },
      optimal: {
        title: 'min(cwnd, rwnd) + Purpose-Built Protocol Choice',
        summary: 'Uses TCP Flow Control for reliable files and UDP for real-time media.',
        code: `in_flight <= min(cwnd, rwnd) // Flow Control + UDP for VoIP`,
      },
    },
    company_tags: ['Cisco', 'Amazon', 'TCS Digital', 'Infosys SE'],
    interview_followup:
      'Why does HTTP/3 switch transport from TCP to QUIC (built over UDP)?',
  },
  {
    problem_id: 'core-cn-core-02',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Core',
    benchmark_source_style: 'CIDR Subnetting Math Drill',
    topic: 'IPv4 CIDR Subnetting & Usable Host Range Math',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'For IPv4 `/p`: Host bits `h = 32 - p`; Block size = `2^h`; **Usable hosts = `2^h - 2`** (reserving all-0 Network ID and all-1 Broadcast address).',
    real_world_analogy:
      'A 64-locker hallway (`/26` = 64 IPs): Locker #0 holds the hallway sign (**Network Address**) and Locker #63 holds the intercom bell (**Broadcast Address**), leaving **62 usable student lockers (`64 - 2`)**!',
    concept_explanation_md: `Cloud engineering (AWS VPC subnets) and networking rounds routinely test **CIDR (\`/p\`) subnet math**:

1. **Prefix Length \`/p\`:** First \`p\` bits identify the **Network**; remaining \`h = 32 - p\` bits identify **Hosts**.
2. **Subnet Block Size:** \`2^(32 - p)\` total IP addresses.
3. **Usable Host Count:** **\`2^(32 - p) - 2\`** (subtract 2: the first IP is the *Network Address*, and the last IP is the *Broadcast Address*).
4. **Fast Reference Cheat Table:**
   - \`/24\` -> \`h=8\` -> \`256\` total -> **\`254\` usable** (Mask \`255.255.255.0\`)
   - \`/26\` -> \`h=6\` -> \`64\` total -> **\`62\` usable** (Mask \`255.255.255.192\`)
   - \`/27\` -> \`h=5\` -> \`32\` total -> **\`30\` usable**
   - \`/28\` -> \`h=4\` -> \`16\` total -> **\`14\` usable**`,
    concept_diagram: `192.168.10.0 / 26  (Host bits = 32 - 26 = 6  --> Block size = 64 IPs)
  Subnet 0: 192.168.10.0 (Net)   | .1 .. .62 (62 Usable)   | .63 (Broadcast)
  Subnet 1: 192.168.10.64 (Net)  | .65 .. .126 (62 Usable) | .127 (Broadcast)`,
    key_terms: [
      {
        term: 'CIDR (Classless Inter-Domain Routing)',
        definition: 'Flexible `/prefix` notation replacing rigid Class A/B/C IP boundaries.',
      },
      {
        term: 'Network vs Broadcast IP',
        definition: 'Lowest IP (all host bits `0`) identifies the subnet; highest IP (all host bits `1`) targets all hosts in that subnet.',
      },
    ],
    worked_example_md: `You need to split a subnet holding **at least 50 servers**:
- Try \`/27\` (\`2^5 - 2 = 30\` hosts) -> too small!
- Try \`/26\` (\`2^6 - 2 = 62\` hosts) -> fits 50 servers cleanly with minimal IP waste!
- Mask for \`/26\`: last octet has top 2 bits \`11000000 = 128 + 64 = 192\` -> \`255.255.255.192\`.`,
    common_mistakes: [
      'Forgetting `- 2` (usable hosts = `2^h - 2`) OR dividing `256 / 2` incorrectly when counting `/25` (126), `/26` (62), `/27` (30).',
    ],
    lmn_summary_md:
      '- Host bits `h = 32 - prefix`; Total IPs = `2^h`; **Usable = `2^h - 2`**.\n- `/24 -> 254` | `/25 -> 126` | `/26 -> 62` | `/27 -> 30` | `/28 -> 14`.',
    schema_seed_id: null,
    prompt_text:
      'For the CIDR block `10.0.4.64/26`, how many **usable host IP addresses** exist inside this subnet, and what is its **Broadcast IP**?',
    starter_payload: {
      options: [
        '64 usable hosts; Broadcast = 10.0.4.128',
        '62 usable hosts; Broadcast = 10.0.4.127',
        '30 usable hosts; Broadcast = 10.0.4.95',
        '62 usable hosts; Broadcast = 10.0.4.255',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Subtract 2 for Network (.64) and Broadcast (.127); .128 belongs to the next subnet.',
        'Correct: `/26` gives `32 - 26 = 6` host bits -> `2^6 = 64` total IPs -> `62` usable hosts (`.65` to `.126`), Network = `.64`, Broadcast = `64 + 63 = .127`.',
        'Incorrect: 30 usable corresponds to `/27`.',
        'Incorrect: `.255` would be the broadcast of a full `/24` block.',
      ],
    },
    hints: [
      '`h = 32 - 26 = 6` host bits -> block size is `2^6 = 64` total addresses.',
      'Starting at `10.0.4.64`, 64 consecutive addresses run `.64` through `.127`.',
      'First (`.64`) is Network ID, last (`.127`) is Broadcast -> `64 - 2 = 62` usable hosts.',
    ],
    approaches: {
      naive: {
        title: 'Guess /24 Broadcast (.255)',
        summary: 'Ignores the `/26` block boundary.',
        code: `Broadcast != .255 inside /26`,
      },
      optimal: {
        title: 'Binary Host-Bit Block Calculation',
        summary: 'Block size = `2^(32-p)`, usable = `block - 2`.',
        code: `hostBits = 6 -> block = 64 -> usable = 62 -> range [.64 .. .127]`,
      },
    },
    company_tags: ['Cisco', 'Accenture', 'Infosys SE', 'Wipro'],
    interview_followup:
      'In AWS VPC subnets, why are 5 IP addresses reserved per subnet instead of the standard 2?',
  },
  {
    problem_id: 'core-w5-cn-02',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Core',
    benchmark_source_style: 'Networking & Transport Protocol Drill',
    topic: 'TCP 3-Way Handshake & Congestion Control (Slow Start)',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'TCP opens via `SYN -> SYN-ACK -> ACK`; Slow Start doubles `cwnd` exponentially every RTT (`1 -> 2 -> 4 -> 8`) until hitting `ssthresh`.',
    real_world_analogy:
      'Starting to talk over an unknown noisy phone line: first ask "Can you hear me?" (**SYN**), wait for "Yes, hear you!" (**SYN-ACK**), confirm (**ACK**), then ramp up speaking speed quickly (**Slow Start**) until hitting static (`ssthresh` / packet loss)!',
    concept_explanation_md: `### 1. TCP 3-Way Handshake (1 RTT Connection Setup)
1. Client sends **\`SYN (seq = x)\`**
2. Server replies **\`SYN-ACK (seq = y, ack = x + 1)\`**
3. Client confirms **\`ACK (ack = y + 1)\`** *(Closes gracefully via 4-way \`FIN / ACK\`)*

### 2. Congestion Window (\`cwnd\`) Phases
- **Slow Start (\`cwnd < ssthresh\`):** Despite its name, \`cwnd\` grows **exponentially** (\`cwnd = cwnd * 2\` per RTT) until reaching \`ssthresh\`.
- **Congestion Avoidance (\`cwnd >= ssthresh\`):** Grows **linearly** (\`+1 MSS\` per RTT) via AIMD. On timeout/loss, \`ssthresh = cwnd / 2\`.`,
    concept_diagram: `Client ---> SYN(x) ---> Server       cwnd (ssthresh=16):
Client <--- SYN-ACK <-- Server       Start=1 -> RTT1=2 -> RTT2=4 -> RTT3=8 -> RTT4=16 (linear next!)
Client ---> ACK(y+1) -> Server`,
    key_terms: [
      {
        term: 'Slow Start Threshold (ssthresh)',
        definition: 'Window size switching TCP growth from exponential doubling to cautious linear `+1 MSS/RTT` Avoidance.',
      },
    ],
    worked_example_md: `Initial \`cwnd = 1 MSS\`, \`ssthresh = 16 MSS\`:
- After RTT 1: \`1 * 2 = 2 MSS\` (still \`< 16\`)
- After RTT 2: \`2 * 2 = 4 MSS\` (still \`< 16\`)
- After RTT 3: \`4 * 2 = 8 MSS\`.`,
    common_mistakes: [
      'Being tricked by the name "Slow Start" into thinking `cwnd` increases linearly (`+1`)—Slow Start is **exponential (`2^RTT`)**, whereas Congestion Avoidance is linear!',
    ],
    lmn_summary_md: '- Every reliable TCP socket negotiates initial sequence numbers in 3 packets.',
    schema_seed_id: null,
    prompt_text:
      'During TCP Slow Start with an initial congestion window (`cwnd`) of 1 MSS and `ssthresh = 16` MSS, what is `cwnd` after 3 successful RTT acknowledgments (assuming zero packet loss)?',
    starter_payload: {
      options: ['4 MSS', '6 MSS', '8 MSS', '16 MSS'],
    },
    validation_payload: {
      scenarioCorrectIndex: 2,
      scenarioExplanations: [
        'Incorrect: Linear +1 increase happens in Congestion Avoidance after ssthresh, not Slow Start.',
        'Incorrect: Slow Start grows exponentially (`2^RTT`).',
        'Correct: `1 -> 2 -> 4 -> 8 MSS` after 3 RTTs (still below ssthresh=16).',
        'Incorrect: 16 MSS requires 4 RTTs.',
      ],
    },
    hints: [
      'In Slow Start (`cwnd < ssthresh`), `cwnd` doubles each round-trip time.',
      'Start = 1 MSS -> RTT 1 = 2 -> RTT 2 = 4 -> RTT 3 = ?',
      'After 3 RTTs, `cwnd = 2^3 = 8 MSS`.',
    ],
    approaches: {
      naive: {
        title: 'Linear Growth Assumption',
        summary: 'Confuses Slow Start exponential growth with AIMD linear avoidance.',
        code: `1 + 3 = 4 MSS`,
      },
      optimal: {
        title: 'Exponential Doubling Until ssthresh',
        summary: 'Doubles per RTT (`1 -> 2 -> 4 -> 8 MSS`) until hitting `ssthresh`.',
        code: `cwnd = min(ssthresh, 1 * 2^3) = 8 MSS`,
      },
    },
    company_tags: ['Accenture', 'Cisco', 'TCS Digital'],
    interview_followup: 'How do Fast Retransmit and Fast Recovery react when 3 duplicate ACKs arrive?',
  },
  {
    problem_id: 'core-cn-adv-01',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'System Network Trace & TLS',
    topic: 'TLS 1.3 Handshake, Asymmetric/Symmetric Crypto & URL End-to-End Flow',
    difficulty: 'Difficult',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'HTTPS uses **Asymmetric** crypto (ECDHE + CA-signed certificate) ONLY during the handshake to agree on a shared secret, then switches to ultra-fast **Symmetric AES-GCM** for bulk HTTP data!',
    real_world_analogy:
      'Meeting in public to agree on a secret lockbox combo (**Asymmetric TLS Handshake**), then passing encrypted envelopes back and forth quickly using that shared fast key (**Symmetric Session Encryption**).',
    concept_explanation_md: `The #1 final-year Networking interview prompt: **"What happens when you type \`https://api.codeverse.in\` and press Enter?"**

1. **DNS + ARP:** Resolve domain -> IP (\`Cache -> Resolver -> Root -> TLD -> Auth\`); ARP finds Default Gateway MAC.
2. **TCP 3-Way Handshake (1 RTT):** \`SYN -> SYN-ACK -> ACK\` to port \`443\`.
3. **TLS 1.3 Handshake (1 RTT — halved from TLS 1.2's 2 RTTs!):**
   - Client sends supported cipher suites + ECDHE key share (\`ClientHello\`).
   - Server sends CA-signed **X.509 Certificate** + ECDHE share (\`ServerHello\`).
   - Client validates certificate against OS Trusted Root CAs (authenticating server identity against MITM!), derives shared **Symmetric AES-GCM Session Key** (Forward Secrecy!).
4. **Encrypted HTTP Request/Response:** Application JSON encrypts via fast Symmetric AES-GCM.`,
    concept_diagram: `Client                                    Server (Port 443)
  |-- TCP SYN ---------------------------->|  (1 RTT TCP)
  |<-- TCP SYN-ACK / ACK ----------------->|
  |-- TLS 1.3 ClientHello (+KeyShare) ---->|  (1 RTT TLS 1.3!)
  |<-- ServerHello (+Cert +KeyShare) ------|  Validate CA Cert -> Derive AES-GCM key!
  |<== Encrypted HTTPS Application Data ==>|  (Symmetric AES-GCM)`,
    key_terms: [
      {
        term: 'Hybrid Encryption',
        definition: 'Asymmetric cryptography (slow, validates identity & exchanges key) + Symmetric AES (fast bulk payload encryption).',
      },
      {
        term: 'Perfect Forward Secrecy (ECDHE)',
        definition: 'Ephemeral session keys ensure compromising a server’s private RSA/ECDSA key tomorrow cannot decrypt yesterday’s recorded traffic.',
      },
    ],
    worked_example_md: `Why doesn't HTTPS encrypt the 10 MB JSON download using RSA Asymmetric encryption directly?
RSA math is roughly **1,000x slower** than hardware-accelerated **AES-GCM** and can only encrypt small key-sized blocks! Using Asymmetric ECDHE/Certificates strictly for authentication + session key agreement gives BOTH trust AND line-rate speed.`,
    common_mistakes: [
      'Saying HTTPS uses Asymmetric RSA encryption to encrypt every webpage/API body—no, bulk payloads ALWAYS use fast Symmetric AES/ChaCha20 once the handshake completes!',
    ],
    lmn_summary_md:
      '- **TLS 1.3:** **1-RTT** handshake + **ECDHE Forward Secrecy** + CA Cert verification.\n- Handshake = Asymmetric; Bulk HTTPS traffic = **Symmetric (AES-GCM)**.',
    schema_seed_id: null,
    prompt_text:
      'During an HTTPS request over TLS 1.3, why does the browser use BOTH asymmetric cryptography and symmetric encryption, and how many round-trips (RTTs) does the TLS 1.3 handshake itself add after TCP connects?',
    starter_payload: {
      options: [
        'Asymmetric encrypts all large JSON responses for speed; TLS 1.3 takes 4 RTTs.',
        'Asymmetric validates the CA-signed certificate and negotiates an ephemeral ECDHE shared key in 1 RTT; fast Symmetric AES-GCM then encrypts all bulk HTTP payloads.',
        'Symmetric encryption authenticates the Certificate Authority without public keys.',
        'TLS 1.3 replaces TCP completely inside Layer 2 Ethernet.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Asymmetric crypto is far too slow for bulk payloads, and TLS 1.3 shortened handshake to 1 RTT.',
        'Correct: Hybrid encryption combines public-key trust + ephemeral ECDHE key exchange (1 RTT in TLS 1.3) with fast Symmetric AES session encryption.',
        'Incorrect: CA trust relies on asymmetric public/private key signatures.',
        'Incorrect: Standard TLS 1.3 runs on top of TCP port 443.',
      ],
    },
    hints: [
      'Think speed vs trust: Asymmetric verifies identity/exchanges secret; Symmetric encrypts megabytes fast.',
      'TLS 1.3 improved over TLS 1.2 (2 RTT) down to just 1 RTT during initial key exchange.',
      'Pair 1-RTT Asymmetric ECDHE handshake with bulk Symmetric AES-GCM data encryption.',
    ],
    approaches: {
      naive: {
        title: 'Pure Asymmetric Payload Encryption',
        summary: 'Would saturate server CPUs on megabyte transfers.',
        code: `RSA cannot stream megabytes efficiently!`,
      },
      optimal: {
        title: 'TLS 1.3 Hybrid Handshake + AES-GCM',
        summary: '1-RTT ECDHE key agreement + Forward Secrecy + AES-GCM.',
        code: `TCP (1 RTT) + TLS 1.3 (1 RTT) -> Symmetric AES-GCM Data`,
      },
    },
    company_tags: ['Amazon', 'Cisco', 'TCS Prime', 'Infosys SP'],
    interview_followup:
      'If an API endpoint suffers high p95 latency from India to US-East, how do Keep-Alive connection pooling and HTTP/2 multiplexing cut TCP/TLS RTT overhead?',
  },
  {
    problem_id: 'core-cn-adv-02',
    week_number: 4,
    domain: 'CN',
    pillar_id: 'cn',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Routing, Switching & Network Debugging',
    topic: 'Routing vs Switching, ICMP (ping/traceroute) & Troubleshooting Scenarios',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Switches forward intra-LAN **Frames** via L2 MAC tables (flooding unknown unicast); Routers forward inter-network **Packets** via Longest Prefix Match (`TTL` decremented per hop—enabling `traceroute`).',
    real_world_analogy:
      'A **Switch** is your building intercom routing calls within the same campus LAN by room MAC; a **Router** is the city highway interchange steering across different zip-code IP subnets while decrementing the parcel’s **TTL** stamp at every hop!',
    concept_explanation_md: `### 1. Switching (Layer 2) vs Routing (Layer 3)
| Feature | L2 Switch | L3 Router |
| :--- | :--- | :--- |
| **Table Used** | MAC Address Table (\`MAC -> Switch Port\`) | IP Routing Table (**Longest Prefix Match** \`CIDR -> Next Hop\`) |
| **Broadcasts** | Forwards L2 broadcasts across the same LAN/VLAN | **Blocks** L2 broadcasts (splits broadcast domains!) |
| **Loop Safety** | **STP (Spanning Tree Protocol)** prevents switching storms | IP **TTL (Time-To-Live)** drops looping packets at \`TTL = 0\` |

### 2. Interview Network Troubleshooting Playbook
- **\`ping\` / \`traceroute\` (ICMP):** \`traceroute\` sends probes with \`TTL = 1, 2, 3...\` and reads ICMP *Time Exceeded* replies to map every intermediate router hop!
- **Immediate \`Connection Refused\` (TCP \`RST\`):** Packet *reached* the destination host, OS kernel answered, **no process is listening on that port** (or service crashed!).
- **Long Hang -> \`Connection Timed Out\`:** Packets dropped silently by a **Firewall / Security Group**, or broken return route!
- **\`502 Bad Gateway\` vs \`504 Gateway Timeout\`:** Reverse proxy/LB (Nginx) got a broken response from backend (\`502\`) vs backend hung past timeout (\`504\`).`,
    concept_diagram: `Client ---> SYN(port 8080) ---> [Firewall DROP]        ---> Hang -> ETIMEDOUT!
Client ---> SYN(port 8080) ---> [Host Alive, App Down] ---> Instant RST -> ECONNREFUSED!
Client ---> TTL=1,2,3...   ---> Router decrements TTL=0 -> ICMP Time Exceeded (traceroute!)`,
    key_terms: [
      {
        term: 'Longest Prefix Match',
        definition: 'Router rule picking the most specific matching CIDR route (e.g., `/26` beats `/16` and `0.0.0.0/0` default route).',
      },
      {
        term: 'TCP RST vs Timeout',
        definition: '`RST` (`Connection Refused`) confirms host reachability with closed port; silent `Timeout` indicates firewall drop or routing blackhole.',
      },
    ],
    worked_example_md: `Suppose \`curl https://api.app.local:8443\` fails **instantly in 2ms** with \`ECONNREFUSED\`, whereas \`curl https://db.vpc:5432\` **hangs 30 seconds** and throws \`ETIMEDOUT\`:
- **8443 (\`ECONNREFUSED\`):** Host answered with TCP \`RST\` -> Nginx/Node process isn’t running on port \`8443\`!
- **5432 (\`ETIMEDOUT\`):** Security group/firewall silently dropped \`SYN\` packets without sending \`RST\`!`,
    common_mistakes: [
      'Blaming a firewall when you get an instant `Connection Refused` (`RST`)—firewalls typically drop silently (`Timeout`), whereas `RST` proves your `SYN` reached the host’s kernel!',
    ],
    lmn_summary_md:
      '- **Switch** = L2 MAC + STP; **Router** = L3 Longest-Prefix IP + TTL.\n- **Instant RST (`ECONNREFUSED`)** = port closed / app crashed; **Hang (`ETIMEDOUT`)** = firewall drop / unreachable.',
    schema_seed_id: null,
    prompt_text:
      'After deploying a microservice on port `8080`, `ping` to the server IP succeeds in 4 ms, `curl http://server:8080` fails **instantly** with `Connection Refused`, while calling a separate internal RDS endpoint `5432` **hangs for 30 seconds** before timing out. What is the exact diagnosis for BOTH endpoints?',
    starter_payload: {
      options: [
        '8080 is blocked by a silent firewall drop; 5432 has no PostgreSQL process listening.',
        '8080 reached the host kernel (receiving TCP `RST` because the app isn’t listening on port 8080), whereas 5432 packets are being silently dropped by a Security Group / firewall.',
        'DNS failed for 8080; ARP failed for 5432.',
        'A Layer-2 Switch decremented IP TTL to 0 on port 5432.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Reversed! Silent firewall drops cause timeouts, while closed ports on live hosts emit immediate TCP `RST` (`Connection Refused`).',
        'Correct: Immediate `Connection Refused` (`RST`) proves network/host reachability with no listener on port 8080; silent 30s timeout indicates firewall/SG packet dropping on 5432.',
        'Incorrect: `ping` succeeded and IP/TCP timeouts occur after DNS.',
        'Incorrect: Layer-2 Switches do not inspect or decrement Layer-3 IP TTL.',
      ],
    },
    hints: [
      'Distinguish **instant `RST` (`Connection Refused`)** from **silent 30-second `Timeout`**.',
      'An instant `RST` means the server’s OS kernel actually received your TCP `SYN` and politely rejected it because nothing is bound to port `8080`.',
      'A silent 30s hang means packets (or replies) are dropped along the path, classic AWS Security Group / Firewall behavior.',
    ],
    approaches: {
      naive: {
        title: 'Guess Blindly Without Layer Isolation',
        summary: 'Rebuilds DNS or restarts switches when port binding or SG rules are at fault.',
        code: `Check L3 (ping) -> L4 (ss -tlnp / nc -vz) -> L7 (curl -v)`,
      },
      optimal: {
        title: 'Bottom-Up Layer Troubleshooting',
        summary: 'Separates L3 reachability (`ping`), L4 port/firewall (`RST` vs timeout), and L7 HTTP errors.',
        code: `ECONNREFUSED -> check service bind (:8080) | ETIMEDOUT -> check Security Group (:5432)`,
      },
    },
    company_tags: ['Cisco', 'Amazon', 'TCS Digital', 'Infosys SE'],
    interview_followup:
      'In an IP routing table containing `0.0.0.0/0`, `10.0.0.0/16`, and `10.0.4.0/24`, which route does a Router pick for destination `10.0.4.25` and why?',
  },
];
