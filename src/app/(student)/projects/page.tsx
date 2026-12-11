import { ProjectsCatalogClient } from '@/components/projects/ProjectsCatalogClient';
import { getCapstonesPageBundle } from '@/lib/queries/capstones';

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const bundle = await getCapstonesPageBundle();

  return (
    <ProjectsCatalogClient
      briefs={bundle.briefs}
      targetRole={bundle.targetRole}
      submissions={bundle.submissions}
    />
  );
}
