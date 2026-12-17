import type { CoreCsWeek } from '../types';

export const CORE_CS_WEEKS: CoreCsWeek[] = [
  {
    week_number: 1,
    pillar_id: 'oops',
    title: 'Week 1 · OOPs Foundations, Polymorphism & SOLID',
    subtitle:
      'Class/object memory, encapsulation invariants, abstraction, diamond problem, vtables, and SOLID refactoring labs.',
    domains: ['OOPs'],
    lmn_sheet_id: 'lmn-oops',
  },
  {
    week_number: 2,
    pillar_id: 'dbms',
    title: 'Week 2 · DBMS Foundations, Normalization & Live SQL',
    subtitle:
      'ER modeling, keys, relational algebra, 1NF–BCNF, ACID isolation, B+Tree indexes, JOINs, GROUP BY & CTE window functions.',
    domains: ['DBMS'],
    lmn_sheet_id: 'lmn-dbms',
  },
  {
    week_number: 3,
    pillar_id: 'os',
    title: 'Week 3 · Operating Systems & Concurrency',
    subtitle:
      'Process vs thread, PCB & CPU scheduling, mutex/semaphores, Coffman deadlocks, Banker’s check, paging & page replacement.',
    domains: ['OS'],
    lmn_sheet_id: 'lmn-os',
  },
  {
    week_number: 4,
    pillar_id: 'cn',
    title: 'Week 4 · Computer Networks & Web Protocols',
    subtitle:
      'OSI vs TCP/IP, MAC vs IP, DNS & HTTP, TCP handshake & Slow Start, UDP/ARP/DHCP/NAT, CIDR subnetting & TLS 1.3.',
    domains: ['CN'],
    lmn_sheet_id: 'lmn-cn',
  },
  {
    week_number: 5,
    pillar_id: 'git',
    title: 'Week 5 · Git Version Control & Visual DAG CLI',
    subtitle:
      'Working tree vs index vs repo, fetch vs pull, fast-forward vs 3-way merge, conflicts, cherry-pick, reset vs revert & linear rebase.',
    domains: ['Git'],
    lmn_sheet_id: 'lmn-git',
  },
  {
    week_number: 6,
    pillar_id: 'system-design',
    title: 'Week 6 · System Design Fundamentals (HLD & LLD)',
    subtitle:
      'Latency vs throughput, load balancing, caching, SQL vs NoSQL, consistent hashing, queues, URL Shortener & Rate Limiter LLD.',
    domains: ['System Design'],
    lmn_sheet_id: 'lmn-system-design',
  },
];
