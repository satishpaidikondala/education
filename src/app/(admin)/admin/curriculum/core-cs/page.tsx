import { AdminCoreCsClient } from '@/components/admin/AdminCoreCsClient';
import { getCoreCsWorkspaceData } from '@/lib/queries/core-cs';
import { CORE_CS_PROBLEMS } from '@/modules/core-cs/data/problems';
import { CORE_CS_SQL_SCHEMAS } from '@/modules/core-cs/data/schemas';

export const dynamic = 'force-dynamic';

export default async function AdminCoreCsCurriculumPage() {
  const bundle = await getCoreCsWorkspaceData().catch(() => null);
  return (
    <AdminCoreCsClient
      initialProblems={bundle?.problems ?? CORE_CS_PROBLEMS}
      schemas={bundle?.schemas ?? CORE_CS_SQL_SCHEMAS}
    />
  );
}
