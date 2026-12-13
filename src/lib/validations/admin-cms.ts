import { z } from 'zod';

export const dsaTestCaseSchema = z.object({
  id: z.string().trim().min(1),
  label: z.string().trim().min(1),
  inputDisplay: z.string().trim().min(1),
  args: z.array(z.unknown()),
  expected: z.unknown(),
  isHidden: z.boolean().optional(),
});

export const dsaProblemCmsSchema = z.object({
  id: z.string().trim().min(2).max(64),
  week_number: z.number().int().min(1).max(12),
  topic_title: z.string().trim().min(2).max(120),
  title: z.string().trim().min(2).max(200),
  difficulty: z.enum(['Easy', 'Medium', 'Hard']),
  is_core_120: z.boolean().default(true),
  is_top_100: z.boolean().default(false),
  pattern_tag: z.string().trim().min(2).max(100),
  pattern_trigger: z.string().trim().min(2),
  visualizer_type: z.string().trim().optional().default('two_pointers_array'),
  statement_md: z.string().trim().min(5),
  constraints_md: z.string().optional().default(''),
  hints: z.tuple([z.string().min(1), z.string().min(1), z.string().min(1)]),
  approaches: z.record(z.string(), z.unknown()).optional().default({}),
  starter_code: z.object({
    cpp: z.string().min(1, 'C++ starter code is required'),
    java: z.string().min(1, 'Java starter code is required'),
    python: z.string().min(1, 'Python starter code is required'),
    javascript: z.string().optional(),
  }),
  driver_harness: z.object({
    cpp: z.string().min(1, 'C++ driver harness is required'),
    java: z.string().min(1, 'Java driver harness is required'),
    python: z.string().min(1, 'Python driver harness is required'),
  }),
  test_cases: z
    .array(dsaTestCaseSchema)
    .min(1, 'At least 1 test case is required')
    .refine(
      (cases) => cases.some((c) => !c.isHidden),
      'At least 1 non-hidden sample test case is required'
    ),
  company_tags: z.array(z.string()).default([]),
  interview_followup: z.string().optional().default(''),
  sheet_sources: z.array(z.string().trim().min(1)).optional().default([]),
  comparator_mode: z.enum(['exact', 'unordered_array', 'float_tolerance']).optional().default('exact'),
  function_name: z.string().trim().max(80).optional(),
  signature_meta: z.record(z.string(), z.unknown()).optional().default({}),
  order_index: z.number().int().min(0).optional().default(0),
  is_active: z.boolean().optional().default(true),
});

export const dsaProblemBulkSchema = z.object({
  problems: z.array(dsaProblemCmsSchema).min(1, 'Provide at least 1 DSA problem to import'),
});

export const capstoneBriefCmsSchema = z.object({
  slug: z.string().trim().min(3).max(120),
  title: z.string().trim().min(3).max(180),
  target_role: z.string().trim().min(2).max(80),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).default('Intermediate'),
  estimated_hours: z.number().int().min(1).max(200).default(25),
  requires_live_url: z.boolean().default(true),
  tech_stack: z.array(z.string().trim().min(1)).default([]),
  summary: z.string().trim().min(10),
  specs_md: z.string().trim().min(5),
  milestones: z
    .array(
      z.object({
        step: z.number().int().min(1),
        title: z.string().trim().min(2),
        tasks: z.array(z.string().trim().min(2)).min(1),
      })
    )
    .default([]),
  checklist_items: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        label: z.string().trim().min(2),
      })
    )
    .min(1, 'At least 1 checklist item is required'),
  is_active: z.boolean().optional().default(true),
});

export const jobListingCmsSchema = z.object({
  company_name: z.string().trim().min(2).max(120),
  role_title: z.string().trim().min(2).max(120),
  target_role: z.string().trim().max(80).optional().nullable(),
  required_stack: z.array(z.string().trim().min(1)).default([]),
  ctc_lpa_range: z.string().trim().min(2).max(50),
  location: z.string().trim().min(2).max(100),
  apply_url: z.string().trim().url('Valid apply URL is required'),
  min_completion_pct: z.number().int().min(0).max(100).default(75),
  deadline: z.string().trim().optional().nullable(),
  is_active: z.boolean().optional().default(true),
});

export const placementMockCmsSchema = z.object({
  title: z.string().trim().min(3).max(160),
  target_tier: z.string().trim().min(2).max(60),
  duration_minutes: z.number().int().min(10).max(180).default(75),
  mcq_questions: z
    .array(
      z.object({
        id: z.string().trim().min(1),
        prompt: z.string().trim().min(3),
        options: z.tuple([z.string(), z.string(), z.string(), z.string()]),
        correct_index: z.number().int().min(0).max(3),
      })
    )
    .min(1),
  coding_problem_ids: z.array(z.string().trim().min(2)).min(1),
  is_active: z.boolean().optional().default(true),
});

export function assertAdminSelfMutationAllowed(params: {
  actorId: string;
  targetUserId: string;
  is_active?: boolean;
  role?: 'student' | 'admin';
}): { ok: true } | { ok: false; error: string } {
  if (params.actorId === params.targetUserId) {
    if (params.is_active === false || params.role === 'student') {
      return {
        ok: false,
        error: 'Cannot modify your own admin access or suspend your own active account.',
      };
    }
  }
  return { ok: true };
}
