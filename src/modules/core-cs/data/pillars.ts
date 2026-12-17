import type {
  CoreCsDomain,
  CoreCsLmnSheetId,
  CoreCsPillarId,
  CoreCsPillarMeta,
  CoreCsProblem,
  CoreCsProgressionLevel,
} from '../types';

export const CORE_CS_PILLARS: CoreCsPillarMeta[] = [
  {
    id: 'dbms',
    domain: 'DBMS',
    week_number: 2,
    title: 'Database Management Systems & Live SQL',
    shortLabel: 'DBMS',
    description:
      'Build rock-solid relational foundations—from ER diagrams, keys, relational algebra, and 1NF–BCNF normalization to ACID isolation, B+Tree indexing, and multi-dialect SQL query practice.',
    interviewFocus:
      'Normalization anomalies, Super/Candidate/Foreign keys, ACID vs Isolation levels, B+Tree leftmost prefix, LEFT JOIN + IS NULL, GROUP BY/HAVING, and DENSE_RANK() CTEs.',
    lmn_sheet_id: 'lmn-dbms',
    foundationTopics: [
      'ER Diagrams & Cardinality',
      'Super, Candidate, Primary & Foreign Keys',
      'Relational Algebra (Select, Project, Join)',
      '1NF, 2NF, 3NF Normalization',
      'SQL Filtering & NULL Safety',
    ],
    coreTopics: [
      'BCNF Decomposition',
      'ACID Properties & Transaction States',
      'LEFT JOIN Anti-Join & COALESCE',
      'Self-Join Manager Hierarchy',
      'GROUP BY vs HAVING Pipelines',
      'B/B+Tree vs Hash Indexing',
    ],
    advancedTopics: [
      'Dirty, Non-Repeatable & Phantom Reads',
      'Isolation Levels & MVCC Snapshots',
      'Multi-Table Joins & Branch Credit Volume',
      'CTEs & DENSE_RANK() Window Functions',
    ],
  },
  {
    id: 'cn',
    domain: 'CN',
    week_number: 4,
    title: 'Computer Networks & Web Protocols',
    shortLabel: 'CN',
    description:
      'Understand how packets travel from your browser to a backend server—OSI vs TCP/IP layers, MAC vs IP, DNS & DHCP, HTTP/HTTPS, TCP reliability/congestion, CIDR subnetting, and TLS 1.3.',
    interviewFocus:
      'What happens when you type a URL, TCP 3-way handshake vs UDP, Slow Start congestion control, MAC vs IP across routers, HTTP status codes (401 vs 403), and CIDR host counts.',
    lmn_sheet_id: 'lmn-cn',
    foundationTopics: [
      'OSI 7-Layer vs TCP/IP Model',
      'MAC vs IP Address & Client-Server vs P2P',
      'DNS Recursive Resolution, ARP & DHCP',
      'HTTP Methods, Idempotency & Status Codes',
    ],
    coreTopics: [
      'TCP vs UDP, Flow Control & NAT',
      'TCP 3-Way Handshake & Slow Start',
      'IPv4 CIDR Subnetting Basics',
    ],
    advancedTopics: [
      'TLS 1.3 Handshake & Certificate Verification',
      'Routing vs Switching & Latency Troubleshooting',
    ],
  },
  {
    id: 'os',
    domain: 'OS',
    week_number: 3,
    title: 'Operating Systems & Concurrency',
    shortLabel: 'OS',
    description:
      'Master how the kernel runs programs safely and fast—Process vs Thread, PCB, CPU scheduling algorithms, Mutex/Semaphores, Deadlocks & Banker’s check, Virtual Memory, Paging & TLB.',
    interviewFocus:
      'Process vs Thread memory layout, Round Robin/SRTF calculations, Mutex vs Semaphore, 4 Coffman deadlock conditions, TLB Effective Access Time, and FIFO vs LRU Belady’s Anomaly.',
    lmn_sheet_id: 'lmn-os',
    foundationTopics: [
      'Process vs Thread, PCB & State Lifecycle',
      'Context Switching, System Calls & Convoy Effect / Aging',
      'Round Robin & SRTF Scheduling Math',
    ],
    coreTopics: [
      'Critical Section, Mutex & Counting Semaphores',
      'Deadlocks (4 Coffman Conditions & Banker’s Safety)',
      'Paging, Segmentation & Virtual Memory',
      'TLB Hit Ratio & Effective Access Time',
    ],
    advancedTopics: [
      'Page Replacement (FIFO, LRU, Optimal) & Thrashing',
      'fork(), Copy-on-Write, Zombie & Orphan Processes',
    ],
  },
  {
    id: 'git',
    domain: 'Git',
    week_number: 5,
    title: 'Git Version Control & DAG Workflows',
    shortLabel: 'Git',
    description:
      'Stop memorizing panic commands—understand Working Tree, Staging Index, Local Repo, and Remote refs visually with interactive DAG simulations covering branching, merge, rebase, cherry-pick, and reset.',
    interviewFocus:
      'Working Dir vs Staging vs Repo, git fetch vs git pull, fast-forward vs 3-way merge, resolving merge conflicts, rebase vs merge rules, cherry-pick, and reset (--soft/--mixed/--hard) vs revert.',
    lmn_sheet_id: 'lmn-git',
    foundationTopics: [
      '3-Tree Architecture & init/clone/status/add/commit',
      'Branching & Fast-Forward Merge (CLI Lab)',
      'git fetch vs git pull & Remote Tracking Refs',
    ],
    coreTopics: [
      '3-Way Merge & Conflict Resolution',
      'Surgical Cherry-Pick (CLI Lab)',
      '3-Way Merge & Safe Public Revert (CLI Lab)',
      'reset (--soft/--mixed/--hard) vs revert',
    ],
    advancedTopics: [
      'Linear Rebase + Fast-Forward Workflow (CLI Lab)',
      'Non-Fast-Forward Push Rejection Recovery (CLI Lab)',
    ],
  },
  {
    id: 'system-design',
    domain: 'System Design',
    week_number: 6,
    title: 'System Design (HLD & LLD Fundamentals)',
    shortLabel: 'System Design',
    description:
      'Fresher-friendly introduction to scalable backend architecture—latency vs throughput, load balancing, caching, SQL vs NoSQL, REST APIs, sharding, queues, plus hands-on URL Shortener & Rate Limiter design.',
    interviewFocus:
      'Vertical vs horizontal scaling, Cache-Aside & eviction (LRU/TTL), SQL vs NoSQL choice, Cursor pagination, Consistent Hashing, Kafka async decoupling, URL Shortener HLD, and Rate Limiter LLD.',
    lmn_sheet_id: 'lmn-system-design',
    foundationTopics: [
      'Latency vs Throughput & Scaling Basics',
      'Load Balancers & Caching (Cache-Aside, TTL, LRU)',
      'SQL vs NoSQL Trade-offs & CAP Intuition',
      'REST APIs, Cursor Pagination & Rate Limiting',
    ],
    coreTopics: [
      'DB Replication, Sharding & Consistent Hashing',
      'Message Queues (Async Workers), CDN & S3',
    ],
    advancedTopics: [
      'HLD Walkthrough: URL Shortener & Notification System',
      'LLD Code Lab: Token Bucket / Rate Limiter',
      'LLD Walkthrough: Parking Lot & Library System',
    ],
  },
  {
    id: 'oops',
    domain: 'OOPs',
    week_number: 1,
    title: 'Object-Oriented Programming & SOLID',
    shortLabel: 'OOPs',
    description:
      'Go from clean Class/Object & Constructor basics through Encapsulation, Abstraction, Inheritance (and the Diamond Problem), Runtime Polymorphism, all 5 SOLID principles, and executable OOP refactoring labs.',
    interviewFocus:
      'Class vs Object memory, Encapsulation invariants, Abstract Class vs Interface, Diamond Problem (virtual/MRO), Overloading vs Overriding & vtables, and SOLID + Composition over Inheritance.',
    lmn_sheet_id: 'lmn-oops',
    foundationTopics: [
      'Class vs Object, Constructors, this & super',
      'Encapsulation & Domain Invariants (Code Lab)',
      'Abstraction: Abstract Class vs Interface',
    ],
    coreTopics: [
      'Inheritance Types & Diamond Problem Resolution',
      'Overloading vs Overriding & Dynamic Dispatch (Code Lab)',
      'Open/Closed Principle Strategy Pattern (Code Lab)',
    ],
    advancedTopics: [
      'SOLID Complete Matrix & LSP Square/Rectangle Trap',
      'C++ Vtable & Virtual Destructor Contract',
      'Dependency Inversion & Composition Lab',
    ],
  },
];

export const CORE_CS_PILLAR_MAP = new Map<CoreCsPillarId, CoreCsPillarMeta>(
  CORE_CS_PILLARS.map((p) => [p.id, p])
);

export const CORE_CS_DOMAIN_TO_PILLAR: Record<CoreCsDomain, CoreCsPillarId> = {
  DBMS: 'dbms',
  CN: 'cn',
  OS: 'os',
  Git: 'git',
  'System Design': 'system-design',
  OOPs: 'oops',
};

export const CORE_CS_DOMAINS: CoreCsDomain[] = [
  'DBMS',
  'CN',
  'OS',
  'Git',
  'System Design',
  'OOPs',
];

export const CORE_CS_PROGRESSION_LEVELS: CoreCsProgressionLevel[] = [
  'Foundation',
  'Core',
  'Interview / Advanced',
];

export function normalizeCoreCsDomain(raw: string): CoreCsDomain {
  const cleaned = raw.trim().toLowerCase();
  if (cleaned === 'sql' || cleaned === 'dbms') return 'DBMS';
  if (cleaned === 'cn' || cleaned === 'computer networks') return 'CN';
  if (cleaned === 'os' || cleaned === 'operating systems') return 'OS';
  if (cleaned === 'git') return 'Git';
  if (cleaned === 'system design' || cleaned === 'system-design') return 'System Design';
  if (cleaned === 'oops' || cleaned === 'oop') return 'OOPs';
  return 'DBMS';
}

export function getPillarIdForDomain(domain: CoreCsDomain | string): CoreCsPillarId {
  const normalized = normalizeCoreCsDomain(domain);
  return CORE_CS_DOMAIN_TO_PILLAR[normalized];
}

export function getLmnSheetIdForDomain(domain: CoreCsDomain | string): CoreCsLmnSheetId {
  const pillarId = getPillarIdForDomain(domain);
  return CORE_CS_PILLAR_MAP.get(pillarId)?.lmn_sheet_id ?? 'lmn-dbms';
}

export function getProgressionLevelForProblem(
  problem: Pick<CoreCsProblem, 'progression_level' | 'difficulty'>
): CoreCsProgressionLevel {
  if (problem.progression_level) return problem.progression_level;
  if (problem.difficulty === 'Easy') return 'Foundation';
  if (problem.difficulty === 'Moderate') return 'Core';
  return 'Interview / Advanced';
}
