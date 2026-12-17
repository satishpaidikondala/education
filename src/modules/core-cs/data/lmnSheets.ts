import type { CoreCsLmnSheet } from '../types';

export const CORE_CS_LMN_SHEETS: CoreCsLmnSheet[] = [
  {
    id: 'lmn-dbms',
    pillar_id: 'dbms',
    domain: 'DBMS',
    title: 'DBMS Foundations, Normalization, ACID & SQL Handbook',
    subtitle:
      'From ER modeling, candidate keys, and 1NF–BCNF decompositions to ACID isolation, B+Trees, and interview SQL patterns.',
    domain_tag: 'DBMS & SQL',
    markdown: `# DBMS & SQL Complete Concept Handbook

## 1. Foundations: ER Model & Relational Keys
- **Entity & Cardinality:** Strong entities have their own primary key (\`Customer\`). Weak entities depend on an owner entity (\`OrderItem\`). Many-to-Many (\`M:N\`) relationships MUST become a separate junction table storing two Foreign Keys.
- **Super Key:** Any attribute set that uniquely identifies every row (\`{emp_id}\`, \`{emp_id, email}\`).
- **Candidate Key:** A *minimal* Super Key with zero redundant columns. Removing any column destroys uniqueness.
- **Primary Key (PK):** The one Candidate Key chosen as the table's row identifier (cannot be \`NULL\`, never duplicates). Other candidate keys become **Alternate Keys**.
- **Foreign Key (FK):** Column referencing the PK/Unique key of another (or same) table to enforce **referential integrity**.

## 2. Relational Algebra to SQL Mapping
- **Selection (\`σ_condition(R)\`):** Picks horizontal rows -> \`WHERE condition\`
- **Projection (\`π_cols(R)\`):** Picks vertical columns -> \`SELECT col1, col2\`
- **Natural / Theta Join (\`R ⋈ S\`):** Combines matching rows across tables -> \`INNER JOIN S ON ...\`
- **Set Ops (\`∪, ∩, −\`):** \`UNION\`, \`INTERSECT\`, \`EXCEPT\` (require union-compatible schemas).

## 3. Normalization Step-by-Step (Fixing Redundancy & Update Anomalies)
\`\`\`
Unnormalized -> 1NF (No repeating groups / multi-valued cells)
             -> 2NF (In 1NF + NO Partial Dependency on part of composite PK)
             -> 3NF (In 2NF + NO Transitive Dependency NonKey -> NonKey)
             -> BCNF (Every determinant X -> Y has X as a Super Key)
\`\`\`
- **Quick Worked Check:** Suppose \`Enrollment(student_id, course_id, course_name)\` has composite PK \`(student_id, course_id)\`. Since \`course_id -> course_name\` depends only on *part* of the PK, it violates **2NF**! Split into \`Course(course_id, course_name)\` + \`Enrollment(student_id, course_id)\`.

## 4. ACID Properties & Transaction Isolation
- **A (Atomicity):** All-or-nothing execution via Undo logs / Rollback.
- **C (Consistency):** Constraints, triggers, and domain invariants hold before and after commits.
- **I (Isolation):** Concurrent transactions produce the same state as a serial schedule (locks or MVCC snapshots).
- **D (Durability):** Committed writes survive crashes via Write-Ahead Logging (WAL).

| Isolation Level | Dirty Read | Non-Repeatable Read | Phantom Read |
| :--- | :--- | :--- | :--- |
| **Read Uncommitted** | Allowed | Allowed | Allowed |
| **Read Committed** | Prevented | Allowed | Allowed |
| **Repeatable Read** | Prevented | Prevented | Allowed in ANSI (Prevented in PG MVCC) |
| **Serializable** | Prevented | Prevented | Prevented |

## 5. Indexing & Live SQL Logical Execution Order
- **B+Tree vs Hash Index:** B+Tree keeps keys sorted in linked leaf nodes (\`O(log N)\`, great for \`=\`, \`<\`, \`BETWEEN\`, \`ORDER BY\`). Hash Index only handles exact \`=\` lookups in \`O(1)\`.
- **Leftmost Prefix Rule:** Index \`(dept_id, salary)\` accelerates \`WHERE dept_id = 10\` and \`(dept_id, salary)\`, NOT \`WHERE salary > 80000\` alone.
- **SQL Evaluation Order (Crucial!):**
  \`FROM / JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT (Windows) -> DISTINCT -> ORDER BY -> LIMIT\`
- **Top 3 Interview Traps:**
  1. Never use \`= NULL\` (returns UNKNOWN); always write \`IS NULL\` / \`IS NOT NULL\`.
  2. Filtering a right-table column in \`WHERE\` silently turns a \`LEFT JOIN\` into an \`INNER JOIN\`.
  3. Use \`DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)\` inside a \`WITH\` CTE for Top-N per group with salary ties.`,
  },
  {
    id: 'lmn-cn',
    pillar_id: 'cn',
    domain: 'CN',
    title: 'Computer Networks & Web Protocols Atlas',
    subtitle:
      'OSI vs TCP/IP layers, MAC vs IP, DNS & DHCP flow, HTTP status codes, TCP handshake/congestion, subnetting & TLS 1.3.',
    domain_tag: 'Computer Networks',
    markdown: `# Computer Networks Concept & Protocol Atlas

## 1. OSI 7-Layer vs TCP/IP 4-Layer Architecture
| OSI Layer | Key Protocol / Device | Data Unit (PDU) | Core Responsibility |
| :--- | :--- | :--- | :--- |
| **7. Application** | HTTP, HTTPS, DNS, SMTP | Data | User-facing app protocols |
| **6. Presentation** | TLS, JSON, UTF-8 | Data | Encryption, compression, encoding |
| **5. Session** | RPC, NetBIOS | Data | Session setup & teardown |
| **4. Transport** | **TCP, UDP** | **Segment / Datagram** | End-to-end ports, reliability, congestion |
| **3. Network** | **IP, ICMP, Router** | **Packet** | Logical IP addressing & global routing |
| **2. Data Link** | **Ethernet, MAC, Switch** | **Frame** | Hop-to-hop LAN framing & error check |
| **1. Physical** | Fiber, Wi-Fi radio, Hub | Bits | Raw electrical/optical signals |

## 2. MAC vs IP Address (Hop-by-Hop vs End-to-End)
- **IP Address (L3):** Logical network address (\`32-bit IPv4\` / \`128-bit IPv6\`) identifying source and ultimate destination across routers. **Stays unchanged** end-to-end (unless rewritten by NAT).
- **MAC Address (L2):** Burned-in \`48-bit\` hardware NIC address (\`AA:BB:CC:11:22:33\`) used ONLY on the current local link. Every router strips the incoming L2 frame header and writes a new Source/Dest MAC for the next hop.

## 3. URL-to-Byte Flow: DHCP, ARP, DNS & HTTP
\`\`\`
1. DHCP (DORA): Client joins Wi-Fi -> Discover -> Offer -> Request -> Ack (gets local IP + DNS + Gateway)
2. DNS: Browser Cache -> OS hosts -> Recursive Resolver -> Root (.) -> .com TLD -> Authoritative NS -> IP
3. ARP: "Who has Gateway MAC for next hop?" -> Broadcast request -> Unicast ARP reply
4. TCP 3-Way Handshake: SYN -> SYN-ACK -> ACK (1 RTT)
5. TLS 1.3: Asymmetric ECDHE key exchange + Cert verification -> Symmetric AES-GCM session key
6. HTTP Request/Response: GET /api/orders -> 200 OK JSON
\`\`\`

## 4. TCP vs UDP & Congestion Control
- **TCP:** Connection-oriented, guaranteed ordered delivery via ACKs, **Flow Control** (Receiver advertised window \`rwnd\` so fast sender does not flood slow receiver), and **Congestion Control** (\`cwnd\` protects the network).
  - **Slow Start:** \`cwnd\` doubles every RTT (\`1 -> 2 -> 4 -> 8 MSS\`) until hitting \`ssthresh\`.
  - **Congestion Avoidance (AIMD):** \`cwnd\` grows linearly (\`+1 MSS/RTT\`); packet loss cuts window cleanly.
- **UDP:** Connectionless, zero handshake/retransmit overhead -> ideal for DNS queries, live audio/video, and QUIC (HTTP/3).

## 5. HTTP Status Codes, IPv4 CIDR Subnetting & Troubleshooting
- **Status Codes:** \`200 OK\`, \`201 Created\`, \`301 Moved Permanently\`, \`400 Bad Request\`, \`401 Unauthorized\` (missing/invalid login token), \`403 Forbidden\` (logged in, lacks role permission), \`404 Not Found\`, \`429 Too Many Requests\`, \`502 Bad Gateway\`, \`503 Service Unavailable\`.
- **CIDR Subnetting Formula:** For prefix \`/p\`, host bits = \`32 - p\`. Total IPs = \`2^(32 - p)\`. Usable host IPs = \`2^(32 - p) - 2\` (subtract network address and broadcast address).
  - \`/24 -> 2^8 - 2 = 254 hosts\` | \`/26 -> 2^6 - 2 = 62 hosts\` | \`/28 -> 2^4 - 2 = 14 hosts\`.
- **Switch vs Router & Quick Diagnostics:** Switch = L2 MAC table (+ STP loop guard); Router = L3 Longest-Prefix IP + TTL decrement (\`traceroute\`). Instant TCP \`RST\` (\`ECONNREFUSED\`) = host reachable, port closed; silent hang (\`ETIMEDOUT\`) = firewall drop / unreachable.`,
  },
  {
    id: 'lmn-os',
    pillar_id: 'os',
    domain: 'OS',
    title: 'Operating Systems Concept & Scheduling Guide',
    subtitle:
      'Processes vs threads, PCB states, CPU scheduling math, mutex/semaphores, deadlocks, paging, TLB, and page replacement.',
    domain_tag: 'Operating Systems',
    markdown: `# Operating Systems Concept & Interview Guide

## 1. Process vs Thread & Process Control Block (PCB)
- **Process:** Isolated program in execution with its own virtual address space. Stored in a kernel **PCB** (PID, Process State, Program Counter, Registers, Memory Limits, Open File Table).
- **Thread:** Lightweight execution unit inside a process. Threads of the same process **SHARE** Code, Data/Heap, and Open File Descriptors; each thread has its **OWN** Stack, Registers, and Program Counter.
- **Process States:** \`New -> Ready -> Running -> Waiting (I/O) -> Ready -> Terminated\`.
- **Context Switch:** Kernel saves old process registers/PC to its PCB and loads the next PCB state—pure overhead (no useful work during switch).

## 2. CPU Scheduling Metrics & Algorithms
- **Turnaround Time (TAT):** \`Completion Time (CT) - Arrival Time (AT)\`
- **Waiting Time (WT):** \`TAT - Burst Time (BT)\`
- **Algorithms:**
  - **FCFS:** Non-preemptive, simple queue; suffers from **Convoy Effect** (short jobs stuck behind one long CPU-bound job).
  - **SJF / SRTF (Preemptive SJF):** Provably minimizes average waiting time, but can starve long jobs.
  - **Round Robin:** Gives each Ready process a fixed **time quantum \`q\`**. Great response time; if \`q\` is too small, context-switch overhead spikes; if huge, degrades to FCFS.
  - **Priority Scheduling:** Solve starvation using **Aging** (gradually boost waiting process priority).

## 3. Synchronization & Deadlocks
- **Race Condition:** Final result depends on interleaving order of concurrent shared-memory updates -> protect inside a **Critical Section**.
- **Mutex vs Binary Semaphore:** Mutex has strict *ownership* (only the thread that locked it can unlock it). Counting Semaphore is a signaling counter (\`wait()\` decrements, \`signal()\` increments) usable across threads/processes (e.g., Producer-Consumer empty/full slots).
- **4 Coffman Deadlock Conditions (ALL 4 MUST hold simultaneously):**
  1. Mutual Exclusion  2. Hold & Wait  3. No Preemption  4. Circular Wait
- **Prevention vs Avoidance vs Recovery:**
  - *Prevention:* Statically break >=1 condition (e.g., Global Ascending Lock Ordering eliminates Circular Wait).
  - *Avoidance (Banker's Algorithm):* Only grant a request if a **safe sequence** exists (\`Available >= Need[i]\`).
  - *Detection & Recovery:* Let cycles occur, run a wait-for graph detector, and abort lowest-cost victim or roll back resources.

## 4. Virtual Memory, Paging, TLB & Page Replacement
- **Paging:** Splits logical memory into fixed-size **Pages** and RAM into equal-size **Frames** (eliminates External Fragmentation; leaves tiny Internal Fragmentation only in the last page).
- **Segmentation:** Variable-size logical units (Code, Stack, Heap); causes External Fragmentation.
- **Effective Access Time (TLB Hit Rate \`h\`):**
  \`EAT = h * (TLB + Mem) + (1 - h) * (TLB + 2 * Mem)\` (for single-level page table).
- **Page Replacement:**
  - **FIFO:** Replaces oldest loaded page; suffers **Belady's Anomaly** (more frames can cause *more* page faults!).
  - **LRU (Least Recently Used) & Optimal:** Stack algorithms -> strictly immune to Belady's Anomaly.
  - **Thrashing:** System spends more time swapping pages from disk than executing instructions when \`Working Set > Physical RAM\`.`,
  },
  {
    id: 'lmn-git',
    pillar_id: 'git',
    domain: 'Git',
    title: 'Git 3-Tree Model, Branching & DAG Recovery Guide',
    subtitle:
      'Working tree vs staging vs repo, fetch vs pull, fast-forward vs 3-way merge, conflicts, cherry-pick, reset & rebase.',
    domain_tag: 'Git & Workflows',
    markdown: `# Git Version Control & Visual DAG Field Guide

## 1. The 3 Local Trees + Remote Origin
\`\`\`
[Working Directory] --(git add)--> [Staging Area / Index] --(git commit)--> [Local Repo .git] --(git push)--> [origin/main]
\`\`\`
- \`git init\` creates \`.git/\`; \`git clone <url>\` downloads full history + sets remote \`origin\`.
- \`git status\` compares Working Tree vs Staging vs HEAD commit.
- \`.gitignore\` prevents untracked build artifacts (\`node_modules/\`, \`.env\`) from entering Git.

## 2. Branching & Merging (Fast-Forward vs 3-Way Merge)
- Every Git branch is simply a movable **40-character commit SHA pointer**. \`HEAD\` points to the active branch ref (or directly to a commit in *detached HEAD*).
- **Fast-Forward Merge:** When \`main\` has ZERO new commits since \`feature\` branched off, \`git merge feature\` simply moves the \`main\` pointer forward to \`feature\` tip (no merge commit needed!).
- **3-Way Merge:** When \`main\` and \`feature\` diverged, Git finds their common ancestor (merge base) and creates a **2-parent merge commit**.
- **Merge Conflicts:** Occur when both branches edit the same lines. Git pauses and marks \`<<<<<<< HEAD\` vs \`=======\` vs \`>>>>>>> branch\`. Edit the file to resolve, run \`git add <file>\`, then \`git commit\`.

## 3. Rebase vs Merge & Surgical Cherry-Pick
- \`git merge feature\`: Preserves exact branch topology with a 2-parent merge commit. Safe on shared history.
- \`git rebase main\` (while on \`feature\`): Replays local feature commits cleanly one-by-one on top of updated \`main\` tip -> linear history! **Golden Rule:** Never rebase commits already pushed to a shared \`main\` branch!
- \`git cherry-pick <commit>\`: Copies ONE specific commit from another branch as a brand-new commit onto your current \`HEAD\`.

## 4. Reset Modes vs Revert & Remote Sync
| Command | Moves Branch Ptr | Resets Staging Index | Overwrites Working Tree | Safe on Shared Remote? |
| :--- | :--- | :--- | :--- | :--- |
| \`git reset --soft HEAD~1\` | Yes | **No** (stays staged) | **No** | No (rewrites local history) |
| \`git reset --mixed HEAD~1\` (default) | Yes | **Yes** (unstaged) | **No** (edits kept) | No |
| \`git reset --hard HEAD~1\` | Yes | **Yes** | **Yes (DELETES edits!)** | No |
| \`git revert <sha>\` | Adds NEW commit | Clean inverse | Clean inverse | **YES (recommended!)** |

- **\`git fetch\` vs \`git pull\`:** \`fetch\` safely updates \`origin/*\` tracking refs without touching your local branch. \`pull\` executes \`fetch + merge\` (or \`fetch + rebase\`). When \`git push\` is rejected because \`origin/main\` moved ahead, run \`git pull\` first, then \`git push\`.`,
  },
  {
    id: 'lmn-system-design',
    pillar_id: 'system-design',
    domain: 'System Design',
    title: 'System Design Blueprints for Freshers (HLD & LLD)',
    subtitle:
      'Scaling laws, load balancers, caching, SQL vs NoSQL, REST APIs, sharding, consistent hashing, queues & URL Shortener / Rate Limiter.',
    domain_tag: 'System Design',
    markdown: `# System Design Fundamentals (HLD & LLD Blueprints)

## 1. Performance & Scaling Building Blocks
- **Latency vs Throughput:**
  - *Latency* = time for ONE request to finish (target: e.g., p95 < 100ms).
  - *Throughput* = total requests handled per second (QPS / RPS).
- **Vertical Scaling (Scale Up):** Bigger CPU/RAM on one machine. Simple, zero distributed bugs, but hits hard hardware limits + Single Point of Failure.
- **Horizontal Scaling (Scale Out):** Many stateless servers behind a **Load Balancer** (Round Robin, Least Connections, IP Hash). Scales almost indefinitely + high availability.
  - **L4 Load Balancer:** Routes packets by IP/Port (TCP/UDP, ultra-fast).
  - **L7 Load Balancer:** Inspects HTTP headers, URL path \`/api/video\`, and cookies (smart routing + SSL termination).

## 2. Caching, CDN & Storage Patterns
\`\`\`
Client -> CDN (static assets) -> Load Balancer -> App Server -> Redis Cache (RAM, sub-ms)
                                                        | (on Cache Miss)
                                                        v
                                              Primary / Read Replica DB
\`\`\`
- **Cache-Aside (Lazy Loading):** App checks Redis first -> on Miss, reads DB -> writes to Redis with a **TTL (Time-To-Live)** -> returns response.
- **Write-Through:** Writes go synchronously to Cache + DB together (low stale risk, slower write latency).
- **Eviction Policies:** **LRU** (evict Least Recently Used), **LFU** (Least Frequently Used).
- **Object Storage (S3) + CDN:** Never store videos/avatars in SQL BLOBs—store immutable blobs in S3 and cache them close to users via Edge CDN.

## 3. SQL vs NoSQL, Replication & Sharding
- **Choose SQL (PostgreSQL/MySQL):** Financial ledgers, ACID multi-row transactions, complex joins, structured relational data.
- **Choose NoSQL (MongoDB/Redis/DynamoDB):** Huge unstructured ingestion logs, millisecond key-value caching, flexible evolving schemas.
- **Leader-Follower Replication:** All writes go to Leader; reads scale horizontally across Followers (beware eventual *replication lag*).
- **Horizontal Sharding:** Splits large tables across DB nodes by shard key (e.g., \`user_id\`). Naively using \`hash(key) % N\` forces massive re-shuffling when adding nodes -> use **Consistent Hashing** so adding a server only moves \`~K/N\` keys!

## 4. API Design, Queues & Interview Case Studies
- **Pagination:** Avoid \`OFFSET 100000\` (DB scans and discards 100k rows!). Prefer **Cursor / Keyset Pagination** (\`WHERE id > last_seen_id LIMIT 20\`).
- **Async Message Queues (Kafka / RabbitMQ):** Decouple user-facing API speed from slow background work (emails, thumbnails, analytics) + configure **Dead-Letter Queues (DLQ)** for retries.
- **TinyURL Shortener Formula:** \`7 chars of Base62 (0-9, a-z, A-Z) = 62^7 ≈ 3.5 Trillion unique URLs\`. Cache hot redirects in Redis for 80/20 read-heavy traffic (100:1 read:write ratio)!
- **Entry-Level LLD Pattern (Parking Lot / Library / Rate Limiter):** Separate domain entities (\`ParkingLot -> Floor -> Spot -> Ticket\`, or \`Book\` vs \`BookCopy\`), inject strategies (\`PricingStrategy\`, \`DiscountStrategy\`), and protect concurrent claims via atomic locks or conditional DB \`UPDATE ... WHERE occupied = FALSE\`.`,
  },
  {
    id: 'lmn-oops',
    pillar_id: 'oops',
    domain: 'OOPs',
    title: 'OOPs Foundations, Polymorphism & SOLID Matrix',
    subtitle:
      'Class vs object memory, constructors, this/super, encapsulation, abstraction, diamond problem, vtables, and SOLID.',
    domain_tag: 'OOPs & SOLID',
    markdown: `# OOPs Foundations, Polymorphism & SOLID Matrix

## 1. Foundations: Class, Object, Constructors, \`this\` & \`super\`
- **Class vs Object:** A *Class* is a zero-memory logical blueprint (fields + methods). An *Object* is a runtime instance allocated on the **Heap**, referenced by a pointer variable on the **Stack**.
- **Constructor Rules:** Special initializer sharing the class name (or \`__init__\` in Python) with no return type. If omitted, compiler generates a default constructor—until you define a parameterized one.
- **\`this\` / \`self\` vs \`super\`:** \`this\` points to the *current* object instance (disambiguating shadowed parameters); \`super\` invokes the immediate *parent* class constructor or overridden method.

## 2. The 4 Pillars of OOP (With Clear Intuition)
1. **Encapsulation:** Bundle data + behavior inside a class, keep state fields private (\`_balance\`), and enforce domain invariants inside validated methods (\`withdraw()\`).
2. **Abstraction:** Expose *what* an object does while hiding *how*.
   - **Abstract Class:** Partial blueprint; can hold state fields, constructors, concrete helpers, and abstract methods. Single class inheritance (\`is-a\`).
   - **Interface:** Pure behavioral contract (\`PaymentGateway.pay()\`); a class can implement multiple interfaces (\`can-do\`).
3. **Inheritance (And the Diamond Problem):**
   - If \`B\` and \`C\` both inherit from \`A\`, and \`D\` inherits from both \`B\` and \`C\`, calling \`A\`'s method becomes ambiguous (*Diamond Problem*).
   - **Resolution:** C++ uses \`virtual\` base inheritance (\`class B : virtual public A\`); Python computes deterministic **C3 Linearization MRO**; Java avoids multi-class inheritance and requires overriding conflicting interface \`default\` methods explicitly.
4. **Polymorphism (Static vs Dynamic):**
   - **Compile-Time (Static / Overloading):** Same method name, different parameter count/types resolved at compile time.
   - **Runtime (Dynamic / Overriding):** Subclass overrides a parent method; at runtime the JVM/C++ **vtable** dispatches based on the actual heap object type (\`Base* p = new Derived()\`).
   - **C++ Trap:** Always declare \`virtual ~Base() = default;\` on polymorphic bases so \`delete basePtr\` runs \`~Derived()\` before \`~Base()\`.

## 3. SOLID Principles + Composition Over Inheritance
- **S — Single Responsibility:** A class should have ONE reason to change (separate Tax Calculation from Invoice Persistence).
- **O — Open/Closed:** Open for extension (add a \`SlackChannel\` subclass), closed for modifying existing tested \`NotificationService\` \`if/elif\` switches.
- **L — Liskov Substitution:** Subtypes must remain safely substitutable wherever the base type is expected (*Classic Violation:* \`Square\` inheriting \`Rectangle\` breaks \`setWidth()\` expectations).
- **I — Interface Segregation:** Split fat interfaces into small role contracts so classes do not implement dummy throwaway methods.
- **D — Dependency Inversion:** Depend on abstractions injected via constructor (\`OrderService(PaymentGateway)\`) instead of instantiating \`new RazorpayClient()\` inline.
- **Composition ("has-a") vs Inheritance ("is-a"):** Prefer composing small focused strategies unless true LSP substitutability holds.`,
  },
];

export const CORE_CS_LMN_MAP = new Map(
  CORE_CS_LMN_SHEETS.map((sheet) => [sheet.id, sheet])
);
