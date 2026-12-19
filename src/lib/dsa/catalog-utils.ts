import type {
  CheatSheetId,
  Difficulty,
  ProblemRecord,
  SupportedLanguage,
  UserProblemProgress,
} from '../../shared/types';

export type { CheatSheetId };

export const SIDEBAR_PHASES: ReadonlyArray<{
  id: string;
  title: string;
  topicNumbers: number[];
}> = [
  { id: 'phase-1', title: 'Foundations & Search', topicNumbers: [1, 2, 3, 4] },
  { id: 'phase-2', title: 'Structures & Greedy', topicNumbers: [5, 6, 7, 8] },
  { id: 'phase-3', title: 'Graphs, DP & Tries', topicNumbers: [9, 10, 11, 12] },
];

export const CHEAT_SHEET_META: ReadonlyArray<{
  id: CheatSheetId;
  tabLabel: string;
  title: string;
}> = [
  {
    id: 'foundations',
    tabLabel: 'Part 1: Foundations',
    title: 'Foundations & Complexity Cheat Sheet',
  },
  {
    id: 'core-patterns',
    tabLabel: 'Part 2: Core Patterns',
    title: 'Core Patterns & Templates Cheat Sheet',
  },
  {
    id: 'advanced-dp-graphs',
    tabLabel: 'Part 3: Trees, Graphs & DP',
    title: 'Trees, Graphs & DP Cheat Sheet',
  },
];

export function getCheatSheetIdForTopic(topicNumber: number): CheatSheetId {
  if (topicNumber >= 11) return 'advanced-dp-graphs';
  if (topicNumber >= 6) return 'core-patterns';
  return 'foundations';
}

export function getLessonStorageKey(userId?: string): string {
  return `dsa_lesson_progress_v2:${userId?.trim() || 'demo-local'}`;
}

export function getDraftStorageKey(
  userId: string | undefined,
  problemId: string,
  language: SupportedLanguage
): string {
  return `dsa_code_draft_v1:${userId?.trim() || 'demo-local'}:${problemId}:${language}`;
}

export function getDifficultyBadgeClass(difficulty: Difficulty): string {
  switch (difficulty) {
    case 'Easy':
      return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
    case 'Medium':
      return 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
    case 'Hard':
    default:
      return 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
  }
}

export function estimateProblemMinutes(difficulty: Difficulty): number {
  switch (difficulty) {
    case 'Easy':
      return 10;
    case 'Medium':
      return 15;
    case 'Hard':
    default:
      return 25;
  }
}

export interface TopicProblemStage {
  id: 'core' | 'stretch';
  title: string;
  subtitle: string;
  problems: ProblemRecord[];
}

export function groupTopicProblemsIntoStages(
  problems: ProblemRecord[]
): TopicProblemStage[] {
  const core = problems.filter((p) => p.is_must_do);
  const stretch = problems.filter((p) => !p.is_must_do);

  const stages: TopicProblemStage[] = [];
  if (core.length > 0) {
    stages.push({
      id: 'core',
      title: 'Core Pattern Essentials',
      subtitle: 'Build foundational invariants & interview baseline first',
      problems: core,
    });
  }
  if (stretch.length > 0) {
    stages.push({
      id: 'stretch',
      title: 'Advanced & Stretch Mastery',
      subtitle: 'Edge-case twists, multi-pattern combinations & hard follow-ups',
      problems: stretch,
    });
  }
  return stages;
}

export function isProblemDueForRevision(
  item?: UserProblemProgress,
  now: Date = new Date()
): boolean {
  if (!item) return false;
  if (item.status === 'needs_revision') return true;
  if (item.status === 'solved_with_hint') {
    if (!item.next_revision_due) return true;
    const dueTime = new Date(item.next_revision_due).getTime();
    return Number.isNaN(dueTime) || dueTime <= now.getTime();
  }
  return false;
}

export interface DsaFilterCriteria {
  selectedTopic: number;
  top100Only: boolean;
  unsolvedOnly: boolean;
  dueRevisionOnly: boolean;
  quotaFilter: 'core' | 'stretch' | null;
  difficultyFilter: Difficulty | null;
  searchQuery: string;
}

export function hasActiveGlobalFilter(criteria: DsaFilterCriteria): boolean {
  return Boolean(
    criteria.top100Only ||
      criteria.unsolvedOnly ||
      criteria.dueRevisionOnly ||
      criteria.quotaFilter ||
      criteria.difficultyFilter ||
      criteria.searchQuery.trim()
  );
}

export function filterDsaProblems(params: {
  problems: ProblemRecord[];
  progress: Record<string, UserProblemProgress>;
  topicThemeMap: Map<number, string>;
  criteria: DsaFilterCriteria;
  now?: Date;
}): ProblemRecord[] {
  const { problems, progress, topicThemeMap, criteria, now } = params;
  const globalActive = hasActiveGlobalFilter(criteria);
  const sourceList = globalActive
    ? problems
    : problems.filter((p) => p.week_number === criteria.selectedTopic);

  const normalizedQuery = criteria.searchQuery.trim().toLowerCase();

  return sourceList.filter((p) => {
    const item = progress[p.problem_id];
    const st = item?.status ?? 'unsolved';

    if (criteria.top100Only && !p.is_last_minute_100) return false;
    if (criteria.unsolvedOnly && st !== 'unsolved') return false;
    if (criteria.dueRevisionOnly && !isProblemDueForRevision(item, now)) return false;
    if (criteria.quotaFilter === 'core' && !p.is_must_do) return false;
    if (criteria.quotaFilter === 'stretch' && p.is_must_do) return false;
    if (criteria.difficultyFilter && p.difficulty !== criteria.difficultyFilter) return false;

    if (normalizedQuery) {
      const topicName = (topicThemeMap.get(p.week_number) ?? '').toLowerCase();
      const companyHit = p.company_tags.some((company) =>
        company.toLowerCase().includes(normalizedQuery)
      );
      const hit =
        p.title.toLowerCase().includes(normalizedQuery) ||
        p.pattern_tag.toLowerCase().includes(normalizedQuery) ||
        p.pattern_trigger.toLowerCase().includes(normalizedQuery) ||
        topicName.includes(normalizedQuery) ||
        companyHit;
      if (!hit) return false;
    }

    return true;
  });
}
