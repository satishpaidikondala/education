import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import { ALL_PROBLEMS, getProblemById } from '@/modules/dsa/data/problems';
import type {
  DsaComparatorMode,
  DsaSignatureMeta,
  ProblemRecord,
  SupportedLanguage,
  TestCase,
  VisualizerType,
} from '@/shared/types';

interface DsaProblemDbRow {
  id: string;
  week_number: number;
  topic_title: string;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  is_core_120: boolean;
  is_top_100: boolean;
  pattern_tag: string;
  pattern_trigger: string;
  visualizer_type: string | null;
  statement_md: string;
  constraints_md: string | null;
  hints: unknown;
  approaches: unknown;
  starter_code?: unknown;
  driver_harness?: unknown;
  test_cases: unknown;
  company_tags: string[] | null;
  interview_followup: string | null;
  sheet_sources?: string[] | null;
  comparator_mode?: string | null;
  function_name?: string | null;
  signature_meta?: unknown;
  order_index?: number | null;
}

export function stripHiddenTestCases(problem: ProblemRecord): ProblemRecord {
  return {
    ...problem,
    test_cases: problem.test_cases.filter((tc) => !tc.isHidden),
  };
}

function normalizeComparatorMode(raw?: string | null): DsaComparatorMode {
  if (raw === 'unordered_array' || raw === 'float_tolerance') return raw;
  return 'exact';
}

function mapDbRowToProblemRecord(row: DsaProblemDbRow): ProblemRecord {
  const fallback = getProblemById(row.id);

  const hintsArr = Array.isArray(row.hints) ? row.hints.map(String) : [];
  const hints: [string, string, string] = [
    hintsArr[0] || fallback?.hints[0] || row.pattern_tag,
    hintsArr[1] || fallback?.hints[1] || 'Identify the invariant data structure.',
    hintsArr[2] || fallback?.hints[2] || 'Walk through sample input step by step.',
  ];

  const rawTestCases = Array.isArray(row.test_cases)
    ? (row.test_cases as TestCase[])
    : fallback?.test_cases ?? [];

  const driverHarness =
    row.driver_harness && typeof row.driver_harness === 'object'
      ? (row.driver_harness as Record<string, string>)
      : {};

  const fnName =
    row.function_name?.trim() ||
    driverHarness.python?.trim() ||
    fallback?.function_name ||
    'solve';

  const starterFromRow =
    row.starter_code && typeof row.starter_code === 'object'
      ? (row.starter_code as Partial<Record<SupportedLanguage, string>>)
      : {};

  const starter_code: Record<SupportedLanguage, string> = {
    python: starterFromRow.python || fallback?.starter_code.python || `def ${fnName}():\n    pass\n`,
    javascript:
      starterFromRow.javascript ||
      fallback?.starter_code.javascript ||
      `function ${fnName}() {\n  \n}\n`,
    cpp: starterFromRow.cpp || fallback?.starter_code.cpp || `class Solution {\npublic:\n};\n`,
    java: starterFromRow.java || fallback?.starter_code.java || `class Solution {\n}\n`,
  };

  const rawApproaches =
    row.approaches &&
    typeof row.approaches === 'object' &&
    'brute' in (row.approaches as Record<string, unknown>) &&
    'optimal' in (row.approaches as Record<string, unknown>)
      ? (row.approaches as ProblemRecord['approaches'])
      : fallback?.approaches ?? {
          brute: {
            time: 'O(N^2)',
            space: 'O(1)',
            summary: 'Check all candidate combinations.',
            code: { cpp: starter_code.cpp, java: starter_code.java, python: starter_code.python },
          },
          better: {
            time: 'O(N log N)',
            space: 'O(N)',
            summary: 'Sort or preprocess before scanning.',
            code: { cpp: starter_code.cpp, java: starter_code.java, python: starter_code.python },
          },
          optimal: {
            time: 'O(N)',
            space: 'O(N)',
            summary: row.pattern_trigger,
            code: { cpp: starter_code.cpp, java: starter_code.java, python: starter_code.python },
          },
        };

  const mergeTier = (tier: 'brute' | 'better' | 'optimal') => ({
    ...(fallback?.approaches[tier] ?? {}),
    ...(rawApproaches[tier] ?? {}),
    approachProse: rawApproaches[tier]?.approachProse ?? fallback?.approaches[tier]?.approachProse,
    algorithmSteps:
      rawApproaches[tier]?.algorithmSteps ?? fallback?.approaches[tier]?.algorithmSteps,
    timeReason: rawApproaches[tier]?.timeReason ?? fallback?.approaches[tier]?.timeReason,
    spaceReason: rawApproaches[tier]?.spaceReason ?? fallback?.approaches[tier]?.spaceReason,
    code: {
      ...(fallback?.approaches[tier]?.code ?? {}),
      ...(rawApproaches[tier]?.code ?? {}),
    },
  });

  const approaches: ProblemRecord['approaches'] = {
    brute: mergeTier('brute'),
    better: mergeTier('better'),
    optimal: mergeTier('optimal'),
  };

  const constraints = row.constraints_md
    ? row.constraints_md
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean)
    : fallback?.constraints ?? [];

  const examples =
    fallback?.examples ??
    rawTestCases
      .filter((tc) => !tc.isHidden)
      .slice(0, 2)
      .map((tc) => ({
        input: tc.inputDisplay,
        output: JSON.stringify(tc.expected),
      }));

  const signatureMeta =
    row.signature_meta &&
    typeof row.signature_meta === 'object' &&
    'params' in (row.signature_meta as Record<string, unknown>)
      ? (row.signature_meta as DsaSignatureMeta)
      : fallback?.signature_meta;

  const sheetSources =
    Array.isArray(row.sheet_sources) && row.sheet_sources.length > 0
      ? row.sheet_sources
      : fallback?.sheet_sources ?? [];

  return {
    problem_id: row.id,
    week_number: row.week_number,
    title: row.title,
    slug: fallback?.slug ?? row.id,
    difficulty: row.difficulty,
    is_must_do: Boolean(row.is_core_120),
    is_last_minute_100: Boolean(row.is_top_100),
    pattern_tag: row.pattern_tag,
    pattern_trigger: row.pattern_trigger,
    visualizer_type: (row.visualizer_type as VisualizerType) || fallback?.visualizer_type || 'two_pointers_array',
    video_walkthrough_url:
      fallback?.video_walkthrough_url ??
      `https://www.youtube.com/results?search_query=${encodeURIComponent(row.title + ' DSA explanation')}`,
    concept_summary: fallback?.concept_summary ?? row.pattern_trigger,
    description: row.statement_md,
    constraints,
    examples,
    hints,
    approaches,
    company_tags: Array.isArray(row.company_tags) ? row.company_tags : fallback?.company_tags ?? [],
    interview_followup: row.interview_followup ?? fallback?.interview_followup ?? '',
    interview_variations: fallback?.interview_variations ?? [
      `Handle streaming or memory-constrained inputs for ${row.title}`,
    ],
    faqs: fallback?.faqs,
    function_name: fnName,
    starter_code,
    test_cases: rawTestCases,
    sheet_sources: sheetSources,
    comparator_mode: normalizeComparatorMode(row.comparator_mode ?? fallback?.comparator_mode),
    signature_meta: signatureMeta,
    order_index: row.order_index ?? fallback?.order_index ?? 0,
  };
}

export async function getDsaCatalogProblems(options?: {
  includeHidden?: boolean;
}): Promise<ProblemRecord[]> {
  const includeHidden = Boolean(options?.includeHidden);
  const finalize = (list: ProblemRecord[]) =>
    includeHidden ? list : list.map(stripHiddenTestCases);

  if (!getSupabaseEnv().isConfigured) {
    return finalize(ALL_PROBLEMS);
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('dsa_problems')
      .select('*')
      .eq('is_active', true)
      .order('week_number', { ascending: true })
      .order('order_index', { ascending: true })
      .order('id', { ascending: true });

    if (error || !data || data.length === 0) {
      return finalize(ALL_PROBLEMS);
    }

    return finalize((data as DsaProblemDbRow[]).map(mapDbRowToProblemRecord));
  } catch {
    return finalize(ALL_PROBLEMS);
  }
}

export async function getDsaProblemById(
  problemId: string,
  options?: { includeHidden?: boolean }
): Promise<ProblemRecord | null> {
  const includeHidden = Boolean(options?.includeHidden);
  const sanitize = (prob: ProblemRecord | null) =>
    prob ? (includeHidden ? prob : stripHiddenTestCases(prob)) : null;

  if (!getSupabaseEnv().isConfigured) {
    return sanitize(getProblemById(problemId) ?? null);
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('dsa_problems')
      .select('*')
      .eq('id', problemId)
      .eq('is_active', true)
      .maybeSingle();

    if (!error && data) {
      return sanitize(mapDbRowToProblemRecord(data as DsaProblemDbRow));
    }
  } catch {
    // fallback to static bank below
  }

  return sanitize(getProblemById(problemId) ?? null);
}
