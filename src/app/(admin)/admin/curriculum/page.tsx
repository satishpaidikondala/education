import {
  AdminCurriculumClient,
  type AdminCurriculumProblemRow,
} from '@/components/admin/AdminCurriculumClient';
import { requireAdminPageContext } from '@/lib/admin/loadAdminPageData';
import { CURRICULUM_WEEKS } from '@/modules/dsa/data/curriculum';
import { ALL_PROBLEMS } from '@/modules/dsa/data/problems';

export const dynamic = 'force-dynamic';

export default async function AdminCurriculumPage() {
  const ctx = await requireAdminPageContext();
  const weekThemeMap = new Map(CURRICULUM_WEEKS.map((w) => [w.week_number, w.theme]));

  const dbRows = ctx.adminDb
    ? (
        await ctx.adminDb
          .from('dsa_problems')
          .select('*')
          .order('week_number', { ascending: true })
          .order('id', { ascending: true })
      ).data
    : null;

  const problems: AdminCurriculumProblemRow[] =
    dbRows && dbRows.length > 0
      ? (dbRows as AdminCurriculumProblemRow[])
      : ALL_PROBLEMS.map((p) => ({
          id: p.problem_id,
          week_number: p.week_number,
          topic_title: weekThemeMap.get(p.week_number) ?? `Week ${p.week_number}`,
          title: p.title,
          difficulty: p.difficulty,
          is_core_120: p.is_must_do,
          is_top_100: p.is_last_minute_100,
          pattern_tag: p.pattern_tag,
          pattern_trigger: p.pattern_trigger,
          statement_md: p.description,
          constraints_md: p.constraints.join('\n'),
          hints: p.hints,
          starter_code: p.starter_code,
          driver_harness: {
            cpp: p.function_name,
            java: p.function_name,
            python: p.function_name,
          },
          test_cases: p.test_cases,
          company_tags: p.company_tags,
          interview_followup: p.interview_followup,
          sheet_sources: p.sheet_sources ?? [],
          comparator_mode: p.comparator_mode ?? 'exact',
          function_name: p.function_name,
          signature_meta: p.signature_meta ?? {},
          is_active: true,
        }));

  return <AdminCurriculumClient weeks={CURRICULUM_WEEKS} initialProblems={problems} />;
}
