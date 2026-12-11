import { notFound } from 'next/navigation';
import { ProjectWorkspaceShell } from '@/components/projects/ProjectWorkspaceShell';
import { getCapstonesPageBundle } from '@/lib/queries/capstones';

export const dynamic = 'force-dynamic';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bundle = await getCapstonesPageBundle();
  const brief = bundle.briefs.find((b) => b.slug === slug || b.id === slug);

  if (!brief) {
    notFound();
  }

  return (
    <ProjectWorkspaceShell
      brief={brief}
      initialSubmission={bundle.submissions[brief.id] ?? null}
    />
  );
}
