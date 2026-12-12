import { redirect } from 'next/navigation';
import { CoreCsWorkspaceShell } from '@/components/tracks/core-cs/CoreCsWorkspaceShell';
import { getCoreCsWorkspaceData } from '@/lib/queries/core-cs';

export const dynamic = 'force-dynamic';

export default async function CoreCsTrackPage() {
  const data = await getCoreCsWorkspaceData();
  if (!data) {
    redirect('/login?redirectTo=/tracks/core-cs');
  }
  return <CoreCsWorkspaceShell initialData={data} />;
}
