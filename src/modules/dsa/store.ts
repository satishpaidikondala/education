import fs from 'node:fs';
import path from 'node:path';
import type {
  MentorDoubtSnapshot,
  ProblemStatus,
  StudentDashboardSummary,
  SupportedLanguage,
  UserProblemProgress,
} from '../../shared/types.js';
import { ALL_PROBLEMS, PROBLEM_MAP } from './data/problems.js';

export const REVISION_INTERVALS_DAYS = [3, 7, 21] as const;

interface DatabaseState {
  progress: Record<string, UserProblemProgress>;
  mentorQueue: MentorDoubtSnapshot[];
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
      const problem = PROBLEM_MAP.get(p.problem_id);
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
  mentorQueue: MentorDoubtSnapshot[];
  streakDays: number;
  lastActiveDate: string | null;
}): StudentDashboardSummary {
  const { userId, progressMap, mentorQueue, streakDays, lastActiveDate } = params;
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
    flagged_doubts_count: mentorQueue.filter((d) => d.status === 'queued').length,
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
      problem_id: 'dsa-w1-01',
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
      problem_id: 'dsa-w1-02',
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
      problem_id: 'dsa-w1-04',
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
      problem_id: 'dsa-w2-01',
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
      problem_id: 'dsa-w2-04',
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
      problem_id: 'dsa-sw-01',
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
      problem_id: 'dsa-w4-03',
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

  const mentorQueue: MentorDoubtSnapshot[] = [
    {
      id: 'doubt-seed-1',
      user_id: 'stu_1042',
      problem_id: 'dsa-w4-03',
      problem_title: 'Search in Rotated Sorted Array',
      week_number: 4,
      pattern_tag: 'Rotated Sorted Array Binary Search',
      language: 'python',
      code_snapshot: `def searchRotated(nums, target):\n    l, r = 0, len(nums) - 1\n    while l <= r:\n        m = (l + r) // 2\n        if nums[m] == target:\n            return m\n        if nums[l] < nums[m]:  # Bug: should be <= when l == m\n            if nums[l] <= target < nums[m]: r = m - 1\n            else: l = m + 1\n        else:\n            if nums[m] < target <= nums[r]: l = m + 1\n            else: r = m - 1\n    return -1`,
      failing_test_case: '[3, 1], target = 1 -> expected 1, got -1',
      error_output: 'Wrong Answer on 2-element rotated array',
      error_tag: 'Edge Case',
      upvotes: 11,
      student_note: 'Why does nums[l] < nums[m] fail on [3, 1] when l=0, r=1, m=0?',
      created_at: yesterday.toISOString(),
      status: 'queued',
    },
    {
      id: 'doubt-seed-2',
      user_id: 'stu_1018',
      problem_id: 'dsa-w1-01',
      problem_title: 'Two Sum',
      week_number: 1,
      pattern_tag: 'Hashing & Complement Lookup',
      language: 'python',
      code_snapshot: `def twoSum(nums, target):\n    seen = {x: i for i, x in enumerate(nums)}\n    for i, x in enumerate(nums):\n        if target - x in seen:\n            return [i, seen[target - x]]`,
      failing_test_case: '[3, 2, 4], target = 6 -> returned [0, 0]',
      error_output: 'Wrong Answer: reused index 0 twice',
      error_tag: 'Edge Case',
      upvotes: 14,
      student_note: 'Why do we insert into HashMap AFTER checking (target - nums[i]) instead of pre-populating?',
      created_at: twoDaysAgo.toISOString(),
      status: 'reviewed',
      mentor_reply:
        'Pre-populating or inserting before checking lets index i match with itself when target = 2 * nums[i]. Checking first and inserting after guarantees distinct indices.',
    },
  ];

  return {
    progress,
    mentorQueue,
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
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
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

export function getMentorQueue(): MentorDoubtSnapshot[] {
  return loadDb().mentorQueue;
}

export function addMentorDoubt(input: {
  problem_id: string;
  language: SupportedLanguage;
  code_snapshot: string;
  failing_test_case?: string;
  error_output?: string;
  error_tag?: string;
  student_note: string;
}): MentorDoubtSnapshot {
  const db = loadDb();
  const problem = PROBLEM_MAP.get(input.problem_id);
  const snapshot: MentorDoubtSnapshot = {
    id: `doubt-${Date.now()}`,
    user_id: 'stu_1042',
    problem_id: input.problem_id,
    problem_title: problem?.title ?? input.problem_id,
    week_number: problem?.week_number ?? 1,
    pattern_tag: problem?.pattern_tag ?? 'General DSA',
    language: input.language,
    code_snapshot: input.code_snapshot,
    failing_test_case: input.failing_test_case,
    error_output: input.error_output,
    error_tag: input.error_tag,
    upvotes: 1,
    student_note: input.student_note.trim() || 'Need help debugging this edge case.',
    created_at: new Date().toISOString(),
    status: 'queued',
  };

  db.mentorQueue.unshift(snapshot);
  const prev = db.progress[input.problem_id];
  if (prev) {
    prev.flagged_for_mentor = true;
  } else {
    db.progress[input.problem_id] = {
      user_id: 'stu_1042',
      problem_id: input.problem_id,
      status: 'needs_revision',
      hints_used: 0,
      time_taken_sec: 0,
      language: input.language,
      last_attempted_at: new Date().toISOString(),
      next_revision_due: addDaysIso(new Date(), 3),
      revision_stage: 1,
      flagged_for_mentor: true,
      saved_code: { [input.language]: input.code_snapshot },
    };
  }

  saveDb(db);
  return snapshot;
}

export function resolveMentorDoubt(id: string, mentor_reply: string): MentorDoubtSnapshot | null {
  const db = loadDb();
  const item = db.mentorQueue.find((d) => d.id === id);
  if (!item) return null;
  item.status = 'reviewed';
  item.mentor_reply = mentor_reply;
  saveDb(db);
  return item;
}

export function upvoteMentorDoubt(id: string): MentorDoubtSnapshot | null {
  const db = loadDb();
  const item = db.mentorQueue.find((d) => d.id === id);
  if (!item) return null;
  item.upvotes = (item.upvotes ?? 1) + 1;
  saveDb(db);
  return item;
}

export function getSpacedRepetitionQueue() {
  return buildSpacedRepetitionQueue(loadDb().progress);
}

export function getDashboardSummary(): StudentDashboardSummary {
  const db = loadDb();
  return buildDashboardSummary({
    userId: 'stu_1042',
    progressMap: db.progress,
    mentorQueue: db.mentorQueue,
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
