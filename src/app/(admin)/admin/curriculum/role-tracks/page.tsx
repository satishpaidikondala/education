import { AdminRoleTracksClient } from '@/components/admin/AdminRoleTracksClient';
import { ROLE_MILESTONES } from '@/modules/role-tracks/data/milestones';
import { ROLE_TRACKS } from '@/modules/role-tracks/data/tracks';

export const dynamic = 'force-dynamic';

export default async function AdminRoleTracksPage() {
  return (
    <AdminRoleTracksClient
      tracks={ROLE_TRACKS}
      initialMilestones={ROLE_MILESTONES}
    />
  );
}
