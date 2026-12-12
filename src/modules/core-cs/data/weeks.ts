import type { CoreCsWeek } from '../types.js';

export const CORE_CS_WEEKS: CoreCsWeek[] = [
  {
    week_number: 1,
    title: 'OOPs, Memory Model & SOLID Labs',
    subtitle: 'Virtual dispatch, encapsulation invariants, composition vs inheritance, and SOLID refactors.',
    domains: ['OOPs'],
    lmn_sheet_id: 'lmn-oops-solid',
  },
  {
    week_number: 2,
    title: 'DBMS Normalization, B+Trees & ACID',
    subtitle: '1NF->3NF->BCNF decompositions, dirty/phantom reads, MVCC, and composite index selectivity.',
    domains: ['DBMS'],
    lmn_sheet_id: 'lmn-sql-dbms',
  },
  {
    week_number: 3,
    title: 'Live SQL Part 1: Joins, NULLs & Aggregates',
    subtitle: 'SQLZoo-style ramp-up drills covering INNER/LEFT JOINs, IS NULL traps, and GROUP BY + HAVING.',
    domains: ['SQL'],
    lmn_sheet_id: 'lmn-sql-dbms',
  },
  {
    week_number: 4,
    title: 'Live SQL Part 2: CTEs, Windows & Query Plans',
    subtitle: 'SQL-50 interview problems using WITH CTEs, DENSE_RANK(), ROW_NUMBER(), and EXPLAIN scans.',
    domains: ['SQL'],
    lmn_sheet_id: 'lmn-sql-dbms',
  },
  {
    week_number: 5,
    title: 'Operating Systems & Computer Networks',
    subtitle: 'CPU scheduling, virtual memory paging, deadlocks, TCP/TLS handshakes, and DNS/HTTP internals.',
    domains: ['OS', 'CN'],
    lmn_sheet_id: 'lmn-os-cn',
  },
  {
    week_number: 6,
    title: 'Git DAG Workflows & Engineering Hygiene',
    subtitle: 'Branching, fast-forward vs 3-way merge, linear rebasing, cherry-pick, reset, and origin sync.',
    domains: ['Git'],
    lmn_sheet_id: 'lmn-git-dag',
  },
];
