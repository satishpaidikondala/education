import { notFound, redirect } from 'next/navigation';
import { RoleTrackWorkspaceShell } from '@/components/tracks/role-tracks/RoleTrackWorkspaceShell';
import { getRoleTrackWorkspaceData } from '@/lib/queries/role-tracks';
import type { RoleTrackSlug } from '@/lib/role-tracks/repo-auditor';
import { ROLE_TRACK_BY_SLUG } from '@/modules/role-tracks/data/tracks';

export const dynamic = 'force-dynamic';

export default async function RoleTrackPage({
  params,
}: {
  params: Promise<{ roleSlug: string }>;
}) {
  const { roleSlug } = await params;
  if (!ROLE_TRACK_BY_SLUG.has(roleSlug as RoleTrackSlug)) {
    notFound();
  }

  const data = await getRoleTrackWorkspaceData(roleSlug as RoleTrackSlug);
  if (!data) {
    redirect(`/login?redirectTo=/tracks/${roleSlug}`);
  }

  return <RoleTrackWorkspaceShell initialData={data} />;
}
