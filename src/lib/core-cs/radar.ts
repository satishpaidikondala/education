import type {
  CoreCsDomain,
  CoreCsProblem,
  SixAxisRadarPoint,
  UserCoreCsProgress,
} from '../../modules/core-cs/types.js';

export interface CoreCsSummaryStats {
  totalProblems: number;
  masteredCount: number;
  withHintCount: number;
  needsRevisionCount: number;
  dueRevisionsCount: number;
  masteredPct: number;
  weakestDomain: SixAxisRadarPoint | null;
}

const SIX_DOMAINS: CoreCsDomain[] = ['OOPs', 'DBMS', 'SQL', 'OS', 'CN', 'Git'];

export function computeCoreCsRadarAndSummary(
  problems: CoreCsProblem[],
  progress: Record<string, UserCoreCsProgress>
): { radar: SixAxisRadarPoint[]; summary: CoreCsSummaryStats } {
  const nowMs = Date.now();

  const radar: SixAxisRadarPoint[] = SIX_DOMAINS.map((domain) => {
    const domProblems = problems.filter((p) => p.domain === domain);
    const mastered = domProblems.filter(
      (p) => progress[p.problem_id]?.status === 'mastered'
    ).length;
    const total = domProblems.length;
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
    return { domain, mastered, total, pct };
  });

  let masteredCount = 0;
  let withHintCount = 0;
  let needsRevisionCount = 0;
  let dueRevisionsCount = 0;

  for (const p of Object.values(progress)) {
    if (p.status === 'mastered') masteredCount++;
    else if (p.status === 'passed_with_hint') withHintCount++;
    else if (p.status === 'needs_revision') needsRevisionCount++;

    if (p.next_revision_due && new Date(p.next_revision_due).getTime() <= nowMs) {
      dueRevisionsCount++;
    }
  }

  const totalProblems = problems.length;
  const masteredPct =
    totalProblems > 0 ? Math.round((masteredCount / totalProblems) * 100) : 0;

  const nonZeroDomains = radar.filter((r) => r.total > 0);
  const weakestDomain =
    nonZeroDomains.length > 0
      ? [...nonZeroDomains].sort((a, b) => a.pct - b.pct)[0]!
      : null;

  return {
    radar,
    summary: {
      totalProblems,
      masteredCount,
      withHintCount,
      needsRevisionCount,
      dueRevisionsCount,
      masteredPct,
      weakestDomain,
    },
  };
}
