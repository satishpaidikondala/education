import { redirect } from 'next/navigation';
import { CommWorkspaceShell } from '@/components/tracks/comm/CommWorkspaceShell';
import { getCommWorkspaceData } from '@/lib/queries/comm';

export const dynamic = 'force-dynamic';

export default async function CommunicationTrackPage() {
  const data = await getCommWorkspaceData();
  if (!data) {
    redirect('/login?redirectTo=/tracks/communication');
  }
  return <CommWorkspaceShell initialData={data} />;
}
