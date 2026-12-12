import { getDemoSessionFromCookies } from '@/lib/auth/demo-server';
import type { CefrLevel } from '@/lib/comm/speech-evaluator';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { COMM_DRILLS } from '@/modules/comm/data/drills';
import { COMM_PROMPTS } from '@/modules/comm/data/prompts';
import { VERSANT_MOCK_SETS } from '@/modules/comm/data/versantMocks';
import { COMM_WEEKS } from '@/modules/comm/data/weeks';
import { loadLocalCommDb } from '@/modules/comm/store';
import {
  getSupabaseCommAttempts,
  getSupabaseCommBenchmarks,
  getSupabaseCommSrQueue,
} from '@/modules/comm/supabaseStore';
import type {
  CefrBenchmarkRecord,
  CommAttemptRecord,
  CommDrill,
  CommPrompt,
  CommSrEntry,
  CommWeek,
  VersantMockSet,
} from '@/modules/comm/types';

export interface Track03SummaryStats {
  totalPrompts: number;
  totalDrills: number;
  spokenClipsCount: number;
  drillsSolvedCount: number;
  latestGse: number;
  latestCefr: CefrLevel;
  avgWpm: number;
  dueRulesCount: number;
  corporateCutoffCleared: boolean;
  efSetVerified: boolean;
}

export interface CommWorkspaceBundle {
  weeks: CommWeek[];
  prompts: CommPrompt[];
  drills: CommDrill[];
  versantMocks: VersantMockSet[];
  attempts: CommAttemptRecord[];
  benchmarks: CefrBenchmarkRecord[];
  srQueue: Record<string, CommSrEntry>;
  drillHistory: Record<string, { lastCorrect: boolean; attempts: number; lastAt: string }>;
  summary: Track03SummaryStats;
}

export function computeTrack03Summary(
  prompts: CommPrompt[],
  drills: CommDrill[],
  attempts: CommAttemptRecord[],
  benchmarks: CefrBenchmarkRecord[],
  srQueue: Record<string, CommSrEntry>,
  drillHistory: Record<string, { lastCorrect: boolean; attempts: number; lastAt: string }>
): Track03SummaryStats {
  const nowMs = Date.now();
  const latestAttempt = attempts[0];
  const latestBenchmark = benchmarks[0];

  const latestGse =
    latestBenchmark?.overall_gse ?? latestAttempt?.estimated_gse ?? 46;
  const latestCefr: CefrLevel =
    latestBenchmark?.estimated_cefr ?? latestAttempt?.estimated_cefr ?? 'B1';

  const pacedAttempts = attempts.filter((a) => a.wpm_pace > 0);
  const avgWpm =
    pacedAttempts.length > 0
      ? Math.round(
          pacedAttempts.reduce((sum, a) => sum + a.wpm_pace, 0) / pacedAttempts.length
        )
      : 0;

  const dueRulesCount = Object.values(srQueue).filter(
    (entry) =>
      entry.revision_stage > 0 &&
      entry.next_revision_due !== null &&
      new Date(entry.next_revision_due).getTime() <= nowMs
  ).length;

  const drillsSolvedCount = Object.values(drillHistory).filter((d) => d.lastCorrect).length;
  const efSetVerified = benchmarks.some((b) => b.benchmark_type === 'efset_cert');

  return {
    totalPrompts: prompts.length,
    totalDrills: drills.length,
    spokenClipsCount: attempts.length,
    drillsSolvedCount,
    latestGse,
    latestCefr,
    avgWpm,
    dueRulesCount,
    corporateCutoffCleared: latestGse >= 59,
    efSetVerified,
  };
}

export async function getCommWorkspaceData(): Promise<CommWorkspaceBundle | null> {
  if (!getSupabaseEnv().isConfigured) {
    const demo = await getDemoSessionFromCookies();
    if (!demo) return null;
    const db = loadLocalCommDb();
    return {
      weeks: COMM_WEEKS,
      prompts: COMM_PROMPTS,
      drills: COMM_DRILLS,
      versantMocks: VERSANT_MOCK_SETS,
      attempts: db.attempts,
      benchmarks: db.benchmarks,
      srQueue: db.sr_queue,
      drillHistory: db.drill_history,
      summary: computeTrack03Summary(
        COMM_PROMPTS,
        COMM_DRILLS,
        db.attempts,
        db.benchmarks,
        db.sr_queue,
        db.drill_history
      ),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [attempts, benchmarks, srQueue] = await Promise.all([
    getSupabaseCommAttempts(supabase, user.id),
    getSupabaseCommBenchmarks(supabase, user.id),
    getSupabaseCommSrQueue(supabase, user.id),
  ]);

  const drillHistory: Record<
    string,
    { lastCorrect: boolean; attempts: number; lastAt: string }
  > = {};

  return {
    weeks: COMM_WEEKS,
    prompts: COMM_PROMPTS,
    drills: COMM_DRILLS,
    versantMocks: VERSANT_MOCK_SETS,
    attempts,
    benchmarks,
    srQueue,
    drillHistory,
    summary: computeTrack03Summary(
      COMM_PROMPTS,
      COMM_DRILLS,
      attempts,
      benchmarks,
      srQueue,
      drillHistory
    ),
  };
}
