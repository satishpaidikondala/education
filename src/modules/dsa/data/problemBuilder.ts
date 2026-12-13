import type {
  Difficulty,
  DsaComparatorMode,
  DsaSignatureMeta,
  ProblemRecord,
  SupportedLanguage,
  TestCase,
  VisualizerType,
} from '../../../shared/types';

export interface CompactProblemInput {
  problem_id: string;
  week_number: number;
  title: string;
  difficulty: Difficulty;
  is_must_do: boolean;
  is_last_minute_100: boolean;
  pattern_tag: string;
  pattern_trigger: string;
  visualizer_type: VisualizerType;
  video_walkthrough_url?: string;
  concept_summary: string;
  description: string;
  constraints: string[];
  examples: Array<{ input: string; output: string; explanation?: string }>;
  hints: [string, string, string];
  approaches: {
    brute: { time: string; space: string; summary: string; cpp?: string; java?: string; python?: string };
    better: { time: string; space: string; summary: string; cpp?: string; java?: string; python?: string };
    optimal: { time: string; space: string; summary: string; cpp?: string; java?: string; python?: string };
  };
  company_tags: string[];
  interview_followup: string;
  interview_variations?: string[];
  function_name: string;
  params: Array<{ name: string; jsType?: string; pyType?: string; cppType: string; javaType: string }>;
  returnType: { cpp: string; java: string };
  starter_code?: Partial<Record<SupportedLanguage, string>>;
  test_cases: TestCase[];
  sheet_sources?: string[];
  comparator_mode?: DsaComparatorMode;
  order_index?: number;
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function buildStarterCode(input: CompactProblemInput): Record<SupportedLanguage, string> {
  const jsParams = input.params.map((p) => p.name).join(', ');
  const pyParams = input.params.map((p) => (p.pyType ? `${p.name}: ${p.pyType}` : p.name)).join(', ');
  const cppParams = input.params.map((p) => `${p.cppType} ${p.name}`).join(', ');
  const javaParams = input.params.map((p) => `${p.javaType} ${p.name}`).join(', ');

  return {
    javascript:
      input.starter_code?.javascript ??
      `/**\n * ${input.title}\n * Pattern: ${input.pattern_tag}\n */\nfunction ${input.function_name}(${jsParams}) {\n  // Write your solution here\n  \n}\n`,
    python:
      input.starter_code?.python ??
      `# ${input.title}\n# Pattern: ${input.pattern_tag}\ndef ${input.function_name}(${pyParams}):\n    # Write your solution here\n    pass\n`,
    cpp:
      input.starter_code?.cpp ??
      `#include <bits/stdc++.h>\nusing namespace std;\n\nclass Solution {\npublic:\n    ${input.returnType.cpp} ${input.function_name}(${cppParams}) {\n        // Write your solution here\n        \n    }\n};\n`,
    java:
      input.starter_code?.java ??
      `import java.util.*;\n\nclass Solution {\n    public ${input.returnType.java} ${input.function_name}(${javaParams}) {\n        // Write your solution here\n        \n    }\n}\n`,
  };
}

function fallbackApproachCode(
  title: string,
  tier: 'Brute Force' | 'Better' | 'Optimal',
  summary: string,
  fn: string,
  cppSig: string,
  javaSig: string,
  pySig: string
): { cpp: string; java: string; python: string } {
  return {
    cpp: `// ${title} — ${tier}\n// ${summary}\n${cppSig} {\n    // Core ${tier.toLowerCase()} implementation\n}`,
    java: `// ${title} — ${tier}\n// ${summary}\n${javaSig} {\n    // Core ${tier.toLowerCase()} implementation\n}`,
    python: `# ${title} — ${tier}\n# ${summary}\ndef ${fn}(${pySig}):\n    pass`,
  };
}

export function makeProblem(input: CompactProblemInput): ProblemRecord {
  const cppParams = input.params.map((p) => `${p.cppType} ${p.name}`).join(', ');
  const javaParams = input.params.map((p) => `${p.javaType} ${p.name}`).join(', ');
  const pyParams = input.params.map((p) => p.name).join(', ');
  const cppSig = `${input.returnType.cpp} ${input.function_name}(${cppParams})`;
  const javaSig = `public ${input.returnType.java} ${input.function_name}(${javaParams})`;

  const makeTier = (
    tierName: 'Brute Force' | 'Better' | 'Optimal',
    src: CompactProblemInput['approaches']['brute']
  ) => {
    const fb = fallbackApproachCode(
      input.title,
      tierName,
      src.summary,
      input.function_name,
      cppSig,
      javaSig,
      pyParams
    );
    return {
      time: src.time,
      space: src.space,
      summary: src.summary,
      code: {
        cpp: src.cpp ?? fb.cpp,
        java: src.java ?? fb.java,
        python: src.python ?? fb.python,
      },
    };
  };

  const defaultSheets = [
    ...(input.is_must_do ? ['striver-a2z', 'neetcode-150'] : []),
    ...(input.is_last_minute_100 ? ['risingbrain-100'] : []),
  ];
  const signatureMeta: DsaSignatureMeta = {
    params: input.params.map((p) => ({
      name: p.name,
      cppType: p.cppType,
      javaType: p.javaType,
      pyType: p.pyType,
    })),
    returnType: input.returnType,
  };

  return {
    problem_id: input.problem_id,
    week_number: input.week_number,
    title: input.title,
    slug: slugify(input.title),
    difficulty: input.difficulty,
    is_must_do: input.is_must_do,
    is_last_minute_100: input.is_last_minute_100,
    pattern_tag: input.pattern_tag,
    pattern_trigger: input.pattern_trigger,
    visualizer_type: input.visualizer_type,
    video_walkthrough_url:
      input.video_walkthrough_url ??
      `https://www.youtube.com/results?search_query=${encodeURIComponent(input.title + ' DSA explanation')}`,
    concept_summary: input.concept_summary,
    description: input.description,
    constraints: input.constraints,
    examples: input.examples,
    hints: input.hints,
    approaches: {
      brute: makeTier('Brute Force', input.approaches.brute),
      better: makeTier('Better', input.approaches.better),
      optimal: makeTier('Optimal', input.approaches.optimal),
    },
    company_tags: input.company_tags,
    interview_followup: input.interview_followup,
    interview_variations: input.interview_variations ?? [
      `Handle streaming or memory-bounded input for ${input.title}`,
      `Return all indices/paths instead of only the optimal scalar value`,
    ],
    function_name: input.function_name,
    starter_code: buildStarterCode(input),
    test_cases: input.test_cases,
    sheet_sources: input.sheet_sources ?? defaultSheets,
    comparator_mode: input.comparator_mode ?? 'exact',
    signature_meta: signatureMeta,
    order_index: input.order_index ?? 0,
  };
}
