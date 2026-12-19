import { cache } from 'react';
import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { CURRICULUM_WEEKS } from '@/modules/dsa/data/curriculum';
import { ALL_PROBLEMS, PROBLEM_MAP } from '@/modules/dsa/data/problems';
import { getAllProgress, getDashboardSummary } from '@/modules/dsa/store';
import { getSupabaseUserProgressBundle } from '@/modules/dsa/supabaseStore';
import { loadLocalCapstoneSubmissions } from '@/modules/placement/localSubmissions';
import type { UserProblemProgress } from '@/shared/types';
import { getAptitudeWorkspaceData } from './aptitude';
import { getCommWorkspaceData } from './comm';
import { getCoreCsWorkspaceData } from './core-cs';
import {
  buildCrossTrackDueQueue,
  buildMultiTrackCards,
  type CrossTrackDueItem,
  type MultiTrackSummaryCard,
} from './cross-track-summary';
import { getRoleTracksDashboardSummary } from './role-tracks';

export interface DashboardHeatmapCell {
  date: string; // YYYY-MM-DD in Asia/Kolkata
  count: number;
}

export interface WeakestPatternInfo {
  pattern_tag: string;
  week_number: number;
  independent_solved: number;
  total: number;
  pct: number;
}

export interface StudentNavbarSummary {
  full_name: string;
  email: string;
  daily_streak: number;
  solved_today: number;
  daily_problem_target: number;
  job_board_unlocked: boolean;
}

export interface StudentDashboardData {
  profile: {
    full_name: string;
    first_name: string;
    email: string;
    target_role: string;
    skill_level: string;
    pace_tier: string;
    weekly_study_hours: number;
    daily_problem_target: number;
    diagnostic_score: number;
    daily_streak: number;
    solved_today: number;
  };
  dsa_stats: {
    total_problems: number;
    core_total: number;
    stretch_total: number;
    solved_independent: number;
    solved_with_hint: number;
    core_solved: number;
    stretch_solved: number;
    independent_pct: number;
    milestone_target_count: number;
    job_board_unlocked: boolean;
  };
  weakest_pattern: WeakestPatternInfo | null;
  last_active_problem: {
    problem_id: string;
    title: string;
    topic_title: string;
    status: string;
  } | null;
  heatmap: DashboardHeatmapCell[];
  solved_last_30_days: number;
  capstones_verified: number;
  due_queue?: CrossTrackDueItem[];
  track_cards?: MultiTrackSummaryCard[];
}

const IST_FORMATTER = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function toIstDateKey(input: Date | string): string {
  const date = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) return '';
  return IST_FORMATTER.format(date);
}

function getIstDaysAgoKey(daysAgo: number, anchor = new Date()): string {
  const ms = anchor.getTime() - daysAgo * 24 * 60 * 60 * 1000;
  return toIstDateKey(new Date(ms));
}

function isIndependent(status: string | undefined): boolean {
  return status === 'solved_independently';
}

function isHintOrRevisit(status: string | undefined): boolean {
  return status === 'solved_with_hint' || status === 'needs_revision';
}

function computeEffectiveStreak(
  lastSolvedDate: string | null | undefined,
  storedStreak: number,
  todayIst: string,
  yesterdayIst: string
): number {
  if (!lastSolvedDate) return 0;
  return lastSolvedDate === todayIst || lastSolvedDate === yesterdayIst ? storedStreak : 0;
}

export function resolveUserDisplayName(
  profileFullName: string | null | undefined,
  user: { email?: string | null; user_metadata?: Record<string, unknown> }
): string {
  const fromProfile = profileFullName?.trim();
  if (fromProfile) return fromProfile;
  const metaName =
    typeof user.user_metadata?.full_name === 'string'
      ? user.user_metadata.full_name.trim()
      : typeof user.user_metadata?.name === 'string'
        ? user.user_metadata.name.trim()
        : '';
  if (metaName) return metaName;
  const emailPrefix = user.email?.split('@')[0]?.trim();
  return emailPrefix || 'Student';
}

function computeAggregateFromProgress(params: {
  progressMap: Record<string, UserProblemProgress>;
  profileMeta: {
    full_name: string;
    email: string;
    target_role: string;
    skill_level: string;
    pace_tier: string;
    weekly_study_hours: number;
    daily_problem_target: number;
    diagnostic_score: number;
    stored_streak: number;
    last_solved_date: string | null;
  };
  capstonesVerified: number;
}): StudentDashboardData {
  const { progressMap, profileMeta, capstonesVerified } = params;
  const weekThemeByNum = new Map(CURRICULUM_WEEKS.map((w) => [w.week_number, w.theme]));
  const now = new Date();
  const todayIst = getIstDaysAgoKey(0, now);
  const yesterdayIst = getIstDaysAgoKey(1, now);

  const effectiveStreak = computeEffectiveStreak(
    profileMeta.last_solved_date,
    profileMeta.stored_streak,
    todayIst,
    yesterdayIst
  );

  let solvedIndependent = 0;
  let solvedWithHint = 0;
  let coreSolved = 0;
  let stretchSolved = 0;
  let solvedToday = 0;
  let solvedLast30Days = 0;
  const thirtyDaysCutoff = getIstDaysAgoKey(29, now);

  const activityByDate = new Map<string, number>();
  let lastActiveProblem: StudentDashboardData['last_active_problem'] = null;
  let lastAttemptedAt = '';

  const patternAgg = new Map<
    string,
    { week_number: number; independent: number; attempted: number; total: number }
  >();

  for (const prob of ALL_PROBLEMS) {
    const pRec = progressMap[prob.problem_id];
    const patKey = `${prob.week_number}::${prob.pattern_tag}`;
    const existingPat = patternAgg.get(patKey) ?? {
      week_number: prob.week_number,
      independent: 0,
      attempted: 0,
      total: 0,
    };
    existingPat.total++;

    if (pRec) {
      if (isIndependent(pRec.status)) {
        solvedIndependent++;
        existingPat.independent++;
        existingPat.attempted++;
        if (prob.is_must_do) coreSolved++;
        else stretchSolved++;
      } else if (isHintOrRevisit(pRec.status)) {
        solvedWithHint++;
        existingPat.attempted++;
      }

      const solvedLike = isIndependent(pRec.status) || pRec.status === 'solved_with_hint';
      if (solvedLike && pRec.last_attempted_at) {
        const istDay = toIstDateKey(pRec.last_attempted_at);
        if (istDay) {
          activityByDate.set(istDay, (activityByDate.get(istDay) ?? 0) + 1);
          if (istDay === todayIst) solvedToday++;
          if (istDay >= thirtyDaysCutoff) solvedLast30Days++;
        }
      }

      if (pRec.last_attempted_at && pRec.last_attempted_at > lastAttemptedAt) {
        lastAttemptedAt = pRec.last_attempted_at;
        lastActiveProblem = {
          problem_id: prob.problem_id,
          title: prob.title,
          topic_title: weekThemeByNum.get(prob.week_number) ?? `Week ${prob.week_number}`,
          status: pRec.status,
        };
      }
    }

    patternAgg.set(patKey, existingPat);
  }

  // Weakest started pattern (lowest independent solve %), falling back to Week 1 primary pattern
  let weakestPattern: WeakestPatternInfo | null = null;
  for (const [key, stat] of patternAgg.entries()) {
    if (stat.attempted === 0) continue;
    const pct = Math.round((stat.independent / stat.total) * 100);
    const patternTag = key.split('::')[1] ?? key;
    if (!weakestPattern || pct < weakestPattern.pct) {
      weakestPattern = {
        pattern_tag: patternTag,
        week_number: stat.week_number,
        independent_solved: stat.independent,
        total: stat.total,
        pct,
      };
    }
  }
  if (!weakestPattern && ALL_PROBLEMS.length > 0) {
    const firstProb = ALL_PROBLEMS[0];
    const firstStat = patternAgg.get(`${firstProb.week_number}::${firstProb.pattern_tag}`);
    weakestPattern = {
      pattern_tag: firstProb.pattern_tag,
      week_number: firstProb.week_number,
      independent_solved: firstStat?.independent ?? 0,
      total: firstStat?.total ?? 4,
      pct: 0,
    };
  }

  // 84-day (12-week) heatmap grid ending today in Asia/Kolkata
  const heatmap: DashboardHeatmapCell[] = [];
  for (let i = 83; i >= 0; i--) {
    const dateKey = getIstDaysAgoKey(i, now);
    heatmap.push({
      date: dateKey,
      count: activityByDate.get(dateKey) ?? 0,
    });
  }

  const totalProblems = ALL_PROBLEMS.length || 240;
  const coreTotal = ALL_PROBLEMS.filter((p) => p.is_must_do).length || 120;
  const stretchTotal = totalProblems - coreTotal;
  const milestoneTargetCount = Math.ceil(totalProblems * 0.75); // 180 / 240
  const independentPct = Math.round((solvedIndependent / Math.max(1, totalProblems)) * 100);

  return {
    profile: {
      full_name: profileMeta.full_name,
      first_name: profileMeta.full_name.trim().split(/\s+/)[0] || 'Student',
      email: profileMeta.email,
      target_role: profileMeta.target_role,
      skill_level: profileMeta.skill_level,
      pace_tier: profileMeta.pace_tier,
      weekly_study_hours: profileMeta.weekly_study_hours,
      daily_problem_target: profileMeta.daily_problem_target,
      diagnostic_score: profileMeta.diagnostic_score,
      daily_streak: effectiveStreak,
      solved_today: solvedToday,
    },
    dsa_stats: {
      total_problems: totalProblems,
      core_total: coreTotal,
      stretch_total: stretchTotal,
      solved_independent: solvedIndependent,
      solved_with_hint: solvedWithHint,
      core_solved: coreSolved,
      stretch_solved: stretchSolved,
      independent_pct: independentPct,
      milestone_target_count: milestoneTargetCount,
      job_board_unlocked: solvedIndependent >= milestoneTargetCount,
    },
    weakest_pattern: weakestPattern,
    last_active_problem: lastActiveProblem,
    heatmap,
    solved_last_30_days: solvedLast30Days,
    capstones_verified: capstonesVerified,
  };
}

export const getStudentNavbarSummary = cache(
  async (): Promise<StudentNavbarSummary | null> => {
    const now = new Date();
    const todayIst = getIstDaysAgoKey(0, now);
    const yesterdayIst = getIstDaysAgoKey(1, now);
    const milestoneTargetCount = Math.ceil((ALL_PROBLEMS.length || 240) * 0.75);

    if (!getSupabaseEnv().isConfigured) {
      const demo = await getDemoSessionFromCookies();
      if (!demo) return null;

      const progressMap = getAllProgress();
      const localSummary = getDashboardSummary();
      let solvedIndependent = 0;
      let solvedToday = 0;

      for (const rec of Object.values(progressMap)) {
        if (isIndependent(rec.status)) solvedIndependent++;
        const solvedLike = isIndependent(rec.status) || rec.status === 'solved_with_hint';
        if (solvedLike && rec.last_attempted_at && toIstDateKey(rec.last_attempted_at) === todayIst) {
          solvedToday++;
        }
      }

      return {
        full_name: demo.fullName,
        email: demo.email,
        daily_streak: computeEffectiveStreak(
          localSummary.last_active_date,
          localSummary.streak_days,
          todayIst,
          yesterdayIst
        ),
        solved_today: solvedToday,
        daily_problem_target: demo.dailyProblemTarget,
        job_board_unlocked: solvedIndependent >= milestoneTargetCount,
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const [{ data: profileRow }, { data: spRow }, { data: progressRows }] = await Promise.all([
      supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
      supabase
        .from('student_profiles')
        .select('daily_problem_target, daily_streak, last_solved_date')
        .eq('user_id', user.id)
        .maybeSingle(),
      supabase
        .from('user_dsa_progress')
        .select('status, last_attempted_at')
        .eq('user_id', user.id),
    ]);

    let solvedIndependent = 0;
    let solvedToday = 0;
    for (const row of progressRows ?? []) {
      const status = row.status as string | undefined;
      if (isIndependent(status)) solvedIndependent++;
      const solvedLike = isIndependent(status) || status === 'solved_with_hint';
      if (
        solvedLike &&
        typeof row.last_attempted_at === 'string' &&
        toIstDateKey(row.last_attempted_at) === todayIst
      ) {
        solvedToday++;
      }
    }

    return {
      full_name: resolveUserDisplayName(profileRow?.full_name, user),
      email: profileRow?.email ?? user.email ?? '',
      daily_streak: computeEffectiveStreak(
        spRow?.last_solved_date ?? null,
        spRow?.daily_streak ?? 0,
        todayIst,
        yesterdayIst
      ),
      solved_today: solvedToday,
      daily_problem_target: spRow?.daily_problem_target ?? 2,
      job_board_unlocked: solvedIndependent >= milestoneTargetCount,
    };
  }
);

async function attachCrossTrackData(
  base: StudentDashboardData,
  dsaProgressMap: Record<string, UserProblemProgress>
): Promise<StudentDashboardData> {
  const [aptBundle, commBundle, coreCsBundle, roleSummary] = await Promise.all([
    getAptitudeWorkspaceData().catch(() => null),
    getCommWorkspaceData().catch(() => null),
    getCoreCsWorkspaceData().catch(() => null),
    getRoleTracksDashboardSummary(base.profile.target_role).catch(() => null),
  ]);

  const nowMs = Date.now();
  const dsaDueCount = Object.values(dsaProgressMap).filter(
    (rec) =>
      (rec.status === 'solved_with_hint' || rec.status === 'needs_revision') &&
      rec.next_revision_due &&
      Date.parse(rec.next_revision_due) <= nowMs
  ).length;

  const dueQueue = buildCrossTrackDueQueue({
    nowMs,
    dsaProblems: ALL_PROBLEMS,
    dsaProgress: dsaProgressMap,
    aptitudeQuestions: aptBundle?.questions ?? [],
    aptitudeProgress: aptBundle?.progress ?? {},
    commSrQueue: commBundle?.srQueue ?? {},
    coreCsProblems: coreCsBundle?.problems ?? [],
    coreCsProgress: coreCsBundle?.progress ?? {},
  });

  const trackCards = buildMultiTrackCards({
    dsa: {
      solvedIndependent: base.dsa_stats.solved_independent,
      totalProblems: base.dsa_stats.total_problems,
      dueCount: dsaDueCount,
      weakestPattern: base.weakest_pattern?.pattern_tag ?? null,
    },
    aptitude: aptBundle
      ? {
          fastAccurateCount: aptBundle.summary.fastAccurateCount,
          totalQuestions: aptBundle.summary.totalQuestions,
          accuracyPct: aptBundle.summary.accuracyPct,
          dueRevisionsCount: aptBundle.summary.dueRevisionsCount,
          weakestTopic: aptBundle.summary.weakestTopic?.topic ?? null,
        }
      : null,
    comm: commBundle
      ? {
          latestCefr: commBundle.summary.latestCefr,
          latestGse: commBundle.summary.latestGse,
          drillsSolvedCount: commBundle.summary.drillsSolvedCount,
          totalDrills: commBundle.summary.totalDrills,
          dueRulesCount: commBundle.summary.dueRulesCount,
        }
      : null,
    coreCs: coreCsBundle?.summary ?? null,
    roleTrack: roleSummary,
  });

  return {
    ...base,
    due_queue: dueQueue,
    track_cards: trackCards,
  };
}

export const getStudentDashboardData = cache(
  async (): Promise<StudentDashboardData | null> => {
  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) return null;

    const progressMap = getAllProgress();
    const localSummary = getDashboardSummary();
    const capstonesVerified = Object.values(loadLocalCapstoneSubmissions()).filter(
      (s) => s.status === 'verified'
    ).length;

    const base = computeAggregateFromProgress({
      progressMap,
      profileMeta: {
        full_name: demo.fullName,
        email: demo.email,
        target_role: demo.targetRole,
        skill_level: demo.skillLevel,
        pace_tier: demo.paceTier,
        weekly_study_hours: demo.weeklyStudyHours,
        daily_problem_target: demo.dailyProblemTarget,
        diagnostic_score: demo.diagnosticScore,
        stored_streak: localSummary.streak_days,
        last_solved_date: localSummary.last_active_date,
      },
      capstonesVerified,
    });
    return attachCrossTrackData(base, progressMap);
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: profileRow }, { data: spRow }, bundle, { count: capstonesCount }] =
    await Promise.all([
      supabase.from('profiles').select('full_name, email').eq('id', user.id).maybeSingle(),
      supabase
        .from('student_profiles')
        .select(
          'target_role, skill_level, pace_tier, weekly_study_hours, daily_problem_target, diagnostic_score, daily_streak, last_solved_date'
        )
        .eq('user_id', user.id)
        .maybeSingle(),
      getSupabaseUserProgressBundle(supabase, user.id).catch(() => null),
      supabase
        .from('user_capstone_submissions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', user.id)
        .eq('status', 'verified'),
    ]);

  const progressMap = bundle?.progress ?? {};
  const base = computeAggregateFromProgress({
    progressMap,
    profileMeta: {
      full_name: resolveUserDisplayName(profileRow?.full_name, user),
      email: profileRow?.email ?? user.email ?? '',
      target_role: spRow?.target_role ?? 'SDE-1 (Product / Core)',
      skill_level: spRow?.skill_level ?? 'beginner',
      pace_tier: spRow?.pace_tier ?? 'standard',
      weekly_study_hours: spRow?.weekly_study_hours ?? 15,
      daily_problem_target: spRow?.daily_problem_target ?? 2,
      diagnostic_score: spRow?.diagnostic_score ?? 0,
      stored_streak: spRow?.daily_streak ?? bundle?.summary.streak_days ?? 0,
      last_solved_date: spRow?.last_solved_date ?? bundle?.summary.last_active_date ?? null,
    },
    capstonesVerified: capstonesCount ?? 0,
  });
  return attachCrossTrackData(base, progressMap);
});

export function getFirstProblemFallback() {
  const first = PROBLEM_MAP.get('dsa-fnd-01') ?? ALL_PROBLEMS[0];
  return {
    problem_id: first.problem_id,
    title: first.title,
  };
}
