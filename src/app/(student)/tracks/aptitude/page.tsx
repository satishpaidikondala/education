import { redirect } from 'next/navigation';
import { AptitudeWorkspaceShell } from '@/components/tracks/aptitude/AptitudeWorkspaceShell';
import { getAptitudeWorkspaceData } from '@/lib/queries/aptitude';

export const dynamic = 'force-dynamic';

export default async function AptitudeTrackPage() {
  const data = await getAptitudeWorkspaceData();
  if (!data) {
    redirect('/login?redirectTo=/tracks/aptitude');
  }
  return <AptitudeWorkspaceShell initialData={data} />;
}
