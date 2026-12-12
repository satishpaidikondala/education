import { redirect } from 'next/navigation';
import { CheatSheetsHubClient } from '@/components/tracks/aptitude/CheatSheetsHubClient';
import { getAptitudeWorkspaceData } from '@/lib/queries/aptitude';

export const dynamic = 'force-dynamic';

export default async function AptitudeCheatSheetsPage() {
  const data = await getAptitudeWorkspaceData();
  if (!data) {
    redirect('/login?redirectTo=/tracks/aptitude/cheat-sheets');
  }
  return <CheatSheetsHubClient puzzles={data.puzzles} />;
}
