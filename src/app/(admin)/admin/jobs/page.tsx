import { AdminJobsClient, type AdminJobRow } from '@/components/admin/AdminJobsClient';
import { requireAdminPageContext } from '@/lib/admin/loadAdminPageData';
import { PLACEMENT_MOCK_TESTS, type MockAssessmentSpec } from '@/modules/career/catalog';
import { DEFAULT_JOB_LISTINGS } from '@/modules/placement/catalog';

export const dynamic = 'force-dynamic';

export default async function AdminJobsPage() {
  const ctx = await requireAdminPageContext();
  const [dbJobs, dbMocks] = ctx.adminDb
    ? await Promise.all([
        ctx.adminDb
          .from('job_listings')
          .select('*')
          .order('created_at', { ascending: false })
          .then((r) => r.data),
        ctx.adminDb
          .from('placement_mock_tests')
          .select('*')
          .order('created_at', { ascending: false })
          .then((r) => r.data),
      ])
    : [null, null];

  const jobs: AdminJobRow[] =
    dbJobs && dbJobs.length > 0
      ? dbJobs.map((j: Record<string, unknown>) => ({
          id: String(j.id),
          company_name: String(j.company_name),
          role_title: String(j.role_title),
          required_stack: Array.isArray(j.required_stack)
            ? j.required_stack.map((s: unknown) => String(s))
            : [],
          ctc_lpa_range: String(j.ctc_lpa_range ?? ''),
          location: String(j.location ?? ''),
          apply_url: String(j.apply_url),
          min_completion_pct: Number(j.min_completion_pct ?? 75),
          deadline: j.deadline ? String(j.deadline) : null,
          is_active: Boolean(j.is_active),
        }))
      : DEFAULT_JOB_LISTINGS.map((j) => ({ ...j, is_active: true }));

  const mocks: MockAssessmentSpec[] =
    dbMocks && dbMocks.length > 0
      ? (dbMocks as MockAssessmentSpec[])
      : PLACEMENT_MOCK_TESTS;

  return <AdminJobsClient initialJobs={jobs} initialMocks={mocks} />;
}
