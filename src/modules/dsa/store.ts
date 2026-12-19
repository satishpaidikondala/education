import fs from 'node:fs';
import path from 'node:path';
import { writeJsonAtomicSync } from '../../lib/fs/atomic-json';
import type {
  ProblemStatus,
  StudentDashboardSummary,
  SupportedLanguage,
  UserProblemProgress,
} from '../../shared/types';
import { ALL_PROBLEMS, getProblemById } from './data/problems';

export const REVISION_INTERVALS_DAYS = [3, 7, 21] as const;

interface DatabaseState {
  progress: Record<string, UserProblemProgress>;
  lessonProgress?: Record<string, boolean>;
  streakDays: number;
  lastActiveDate: string | null;
}

export function computeNextRevisionState(
  prev: UserProblemProgress | undefined,
  status: ProblemStatus,
  now = new Date()
): { revisionStage: number; nextRevisionDue: string | null } {
  if (status === 'solved_independently' || status === 'unsolved') {
    return { revisionStage: 0, nextRevisionDue: null };
  }
  const prevStage = prev?.revision_stage ?? 0;
  const wasInRevision = prev?.status === 'solved_with_hint' || prev?.status === 'needs_revision';
  const prevDueMs = prev?.next_revision_due ? new Date(prev.next_revision_due).getTime() : 0;
  const isCompletingDueReview = wasInRevision && prevDueMs > 0 && now.getTime() >= prevDueMs;
  const nextStage = isCompletingDueReview
    ? Math.min(prevStage + 1, REVISION_INTERVALS_DAYS.length)
    : Math.max(1, prevStage || 1);
  const intervalDays = REVISION_INTERVALS_DAYS[nextStage - 1];
  return {
    revisionStage: nextStage,
    nextRevisionDue: addDaysIso(now, intervalDays),
  };
}

export function buildSpacedRepetitionQueue(
  progressMap: Record<string, UserProblemProgress>
): Array<{
  problem_id: string;
  title: string;
  week_number: number;
  pattern_tag: string;
  difficulty: string;
  progress: UserProblemProgress;
  is_due_now: boolean;
}> {
  const nowMs = Date.now();
  const items: Array<{
    problem_id: string;
    title: string;
    week_number: number;
    pattern_tag: string;
    difficulty: string;
    progress: UserProblemProgress;
    is_due_now: boolean;
  }> = [];

  for (const p of Object.values(progressMap)) {
    if (p.status === 'solved_with_hint' || p.status === 'needs_revision') {
      const problem = getProblemById(p.problem_id);
      if (!problem) continue;
      const dueMs = p.next_revision_due ? new Date(p.next_revision_due).getTime() : 0;
      items.push({
        problem_id: problem.problem_id,
        title: problem.title,
        week_number: problem.week_number,
        pattern_tag: problem.pattern_tag,
        difficulty: problem.difficulty,
        progress: p,
        is_due_now: dueMs <= nowMs,
      });
    }
  }

  return items.sort((a, b) => {
    if (a.is_due_now !== b.is_due_now) return a.is_due_now ? -1 : 1;
    return (a.progress.next_revision_due ?? '').localeCompare(b.progress.next_revision_due ?? '');
  });
}

export function buildDashboardSummary(params: {
  userId: string;
  progressMap: Record<string, UserProblemProgress>;
  streakDays: number;
  lastActiveDate: string | null;
}): StudentDashboardSummary {
  const { userId, progressMap, streakDays, lastActiveDate } = params;
  let totalCore = 0;
  let totalSolvedCore = 0;
  let totalStretch = 0;
  let totalSolvedStretch = 0;

  const patternBuckets = new Map<
    string,
    { weekNumbers: Set<number>; mustDoTotal: number; solvedIndep: number; solvedHint: number }
  >();

  for (const prob of ALL_PROBLEMS) {
    const prog = progressMap[prob.problem_id];
    const isSolved =
      prog?.status === 'solved_independently' || prog?.status === 'solved_with_hint';

    if (prob.is_must_do) {
      totalCore++;
      if (isSolved) totalSolvedCore++;
    } else {
      totalStretch++;
      if (isSolved) totalSolvedStretch++;
    }

    const bucketKey = getBroadPatternName(prob.week_number);
    const bucket = patternBuckets.get(bucketKey) ?? {
      weekNumbers: new Set<number>(),
      mustDoTotal: 0,
      solvedIndep: 0,
      solvedHint: 0,
    };
    bucket.weekNumbers.add(prob.week_number);
    if (prob.is_must_do) {
      bucket.mustDoTotal++;
      if (prog?.status === 'solved_independently') bucket.solvedIndep++;
      if (prog?.status === 'solved_with_hint') bucket.solvedHint++;
    }
    patternBuckets.set(bucketKey, bucket);
  }

  const srQueue = buildSpacedRepetitionQueue(progressMap);
  const dueRevisionsCount = srQueue.filter((item) => item.is_due_now).length;

  const patternMastery = Array.from(patternBuckets.entries()).map(([pattern, b]) => ({
    pattern,
    week_numbers: Array.from(b.weekNumbers).sort((x, y) => x - y),
    must_do_total: b.mustDoTotal,
    solved_independently: b.solvedIndep,
    solved_with_hint: b.solvedHint,
    mastery_pct: b.mustDoTotal > 0 ? Math.round((b.solvedIndep / b.mustDoTotal) * 100) : 0,
  }));

  return {
    user_id: userId,
    streak_days: streakDays,
    last_active_date: lastActiveDate,
    total_solved_core: totalSolvedCore,
    total_core: totalCore,
    total_solved_stretch: totalSolvedStretch,
    total_stretch: totalStretch,
    due_revisions_count: dueRevisionsCount,
    pattern_mastery: patternMastery,
  };
}

const DB_PATH = path.resolve(process.cwd(), 'data', 'db.json');

function addDaysIso(baseDate: Date, days: number): string {
  const d = new Date(baseDate.getTime());
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

function createInitialSeed(): DatabaseState {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const fourDaysAgo = new Date(now.getTime() - 4 * 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const todayStr = now.toISOString().slice(0, 10);

  const seedEntries: UserProblemProgress[] = [
    {
      user_id: 'stu_1042',
      problem_id: 'dsa-fnd-01',
      status: 'solved_independently',
      hints_used: 0,
      time_taken_sec: 540,
      language: 'python',
      last_attempted_at: fourDaysAgo.toISOString(),
      next_revision_due: null,
      revision_stage: 0,
      flagged_for_mentor: false,
    },
    {
      user_id: 'stu_1042',
      problem_id: 'dsa-fnd-02',
      status: 'solved_independently',
      hints_used: 0,
      time_taken_sec: 320,
      language: 'cpp',
      last_attempted_at: fourDaysAgo.toISOString(),
      next_revision_due: null,
      revision_stage: 0,
      flagged_for_mentor: false,
    },
    {
      user_id: 'stu_1042',
      problem_id: 'dsa-fnd-04',
      status: 'solved_independently',
      hints_used: 1,
      time_taken_sec: 480,
      language: 'python',
      last_attempted_at: twoDaysAgo.toISOString(),
      next_revision_due: null,
      revision_stage: 0,
      flagged_for_mentor: false,
    },
    {
      user_id: 'stu_1042',
      problem_id: 'dsa-arr-01',
      status: 'solved_independently',
      hints_used: 0,
      time_taken_sec: 720,
      language: 'cpp',
      last_attempted_at: twoDaysAgo.toISOString(),
      next_revision_due: null,
      revision_stage: 0,
      flagged_for_mentor: false,
    },
    {
      user_id: 'stu_1042',
      problem_id: 'dsa-arr-04',
      status: 'solved_with_hint',
      hints_used: 2,
      time_taken_sec: 1410,
      language: 'python',
      last_attempted_at: fourDaysAgo.toISOString(),
      next_revision_due: addDaysIso(fourDaysAgo, 3), // Due now for 3-day spaced repetition!
      revision_stage: 1,
      flagged_for_mentor: false,
    },
    {
      user_id: 'stu_1042',
      problem_id: 'dsa-str-01',
      status: 'solved_with_hint',
      hints_used: 2,
      time_taken_sec: 1320,
      language: 'cpp',
      last_attempted_at: yesterday.toISOString(),
      next_revision_due: addDaysIso(yesterday, 3),
      revision_stage: 1,
      flagged_for_mentor: false,
    },
    {
      user_id: 'stu_1042',
      problem_id: 'dsa-bs-03',
      status: 'needs_revision',
      hints_used: 1,
      time_taken_sec: 980,
      language: 'python',
      last_attempted_at: fourDaysAgo.toISOString(),
      next_revision_due: addDaysIso(fourDaysAgo, 3), // Due now!
      revision_stage: 1,
      flagged_for_mentor: true,
    },
  ];

  const progress: Record<string, UserProblemProgress> = {};
  for (const item of seedEntries) {
    progress[item.problem_id] = item;
  }

  return {
    progress,
    streakDays: 5,
    lastActiveDate: todayStr,
  };
}

function loadDb(): DatabaseState {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf8');
      return JSON.parse(raw) as DatabaseState;
    }
  } catch {
    // Fall back to fresh seed if corrupted
  }
  const seed = createInitialSeed();
  saveDb(seed);
  return seed;
}

function saveDb(state: DatabaseState): void {
  writeJsonAtomicSync(DB_PATH, state);
}

export function getAllProgress(): Record<string, UserProblemProgress> {
  return loadDb().progress;
}

export function getLessonProgress(): Record<string, boolean> {
  return loadDb().lessonProgress ?? { 'w1-l1': true, 'w2-l1': true };
}

export function toggleLessonProgressLocal(lessonId: string, completed: boolean): Record<string, boolean> {
  const db = loadDb();
  const next = { ...(db.lessonProgress ?? { 'w1-l1': true, 'w2-l1': true }), [lessonId]: completed };
  db.lessonProgress = next;
  saveDb(db);
  return next;
}

export function upsertProgress(input: {
  problem_id: string;
  status: ProblemStatus;
  hints_used?: number;
  time_taken_sec?: number;
  language?: SupportedLanguage;
  code?: string;
  flagged_for_mentor?: boolean;
}): UserProblemProgress {
  const db = loadDb();
  const prev = db.progress[input.problem_id];
  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);

  const { revisionStage, nextRevisionDue } = computeNextRevisionState(prev, input.status, now);

  const savedCode: Partial<Record<SupportedLanguage, string>> = {
    ...(prev?.saved_code ?? {}),
  };
  if (input.language && typeof input.code === 'string') {
    savedCode[input.language] = input.code;
  }

  const record: UserProblemProgress = {
    user_id: 'stu_1042',
    problem_id: input.problem_id,
    status: input.status,
    hints_used: input.hints_used ?? prev?.hints_used ?? 0,
    time_taken_sec: input.time_taken_sec ?? prev?.time_taken_sec ?? 0,
    language: input.language ?? prev?.language ?? 'python',
    last_attempted_at: now.toISOString(),
    next_revision_due: nextRevisionDue,
    revision_stage: revisionStage,
    flagged_for_mentor: input.flagged_for_mentor ?? prev?.flagged_for_mentor ?? false,
    saved_code: savedCode,
    personal_notes: prev?.personal_notes ?? '',
    last_error_tag: prev?.last_error_tag,
    attempts_count: (prev?.attempts_count ?? 0) + 1,
  };

  db.progress[input.problem_id] = record;

  // Update daily consistency streak if solved
  if (input.status === 'solved_independently' || input.status === 'solved_with_hint') {
    if (db.lastActiveDate !== todayStr) {
      const yesterdayStr = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
      db.streakDays = db.lastActiveDate === yesterdayStr ? db.streakDays + 1 : 1;
      db.lastActiveDate = todayStr;
    }
  }

  saveDb(db);
  return record;
}

export function patchProblemDraftLocal(input: {
  problem_id: string;
  language?: SupportedLanguage;
  code?: string;
  personal_notes?: string;
  hints_used?: number;
  last_error_tag?: string;
}): UserProblemProgress {
  const db = loadDb();
  const prev = db.progress[input.problem_id];
  const savedCode: Partial<Record<SupportedLanguage, string>> = {
    ...(prev?.saved_code ?? {}),
  };
  if (input.language && typeof input.code === 'string') {
    savedCode[input.language] = input.code;
  }

  const record: UserProblemProgress = {
    user_id: prev?.user_id ?? 'stu_1042',
    problem_id: input.problem_id,
    status: prev?.status ?? 'unsolved',
    hints_used:
      typeof input.hints_used === 'number'
        ? prev?.status === 'solved_independently'
          ? 0
          : Math.max(prev?.hints_used ?? 0, input.hints_used)
        : prev?.hints_used ?? 0,
    time_taken_sec: prev?.time_taken_sec ?? 0,
    language: input.language ?? prev?.language ?? 'python',
    last_attempted_at: new Date().toISOString(),
    next_revision_due: prev?.next_revision_due ?? null,
    revision_stage: prev?.revision_stage ?? 0,
    flagged_for_mentor: prev?.flagged_for_mentor ?? false,
    saved_code: savedCode,
    personal_notes:
      typeof input.personal_notes === 'string'
        ? input.personal_notes
        : prev?.personal_notes ?? '',
    last_error_tag: input.last_error_tag ?? prev?.last_error_tag,
    attempts_count: prev?.attempts_count ?? 0,
  };

  db.progress[input.problem_id] = record;
  saveDb(db);
  return record;
}

export function getSpacedRepetitionQueue() {
  return buildSpacedRepetitionQueue(loadDb().progress);
}

export function getDashboardSummary(): StudentDashboardSummary {
  const db = loadDb();
  return buildDashboardSummary({
    userId: 'stu_1042',
    progressMap: db.progress,
    streakDays: db.streakDays,
    lastActiveDate: db.lastActiveDate,
  });
}

function getBroadPatternName(week: number): string {
  switch (week) {
    case 1:
      return 'Foundations, Hashing & Bits';
    case 2:
      return 'Arrays & Two Pointers';
    case 3:
      return 'Sliding Window & Strings';
    case 4:
      return 'Binary Search';
    case 5:
      return 'Linked Lists & Monotonic Stack';
    case 6:
      return 'Recursion & Backtracking';
    case 7:
      return 'Binary Trees & BSTs';
    case 8:
      return 'Heaps & Greedy';
    case 9:
      return 'Graphs (BFS / DFS / Topo)';
    case 10:
      return 'Shortest Path & DSU';
    case 11:
      return 'Dynamic Programming';
    case 12:
      return 'Tries & Intervals';
    default:
      return 'General DSA';
  }
}
