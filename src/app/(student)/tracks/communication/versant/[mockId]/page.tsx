import { notFound, redirect } from 'next/navigation';
import { VersantMockRunner } from '@/components/tracks/comm/VersantMockRunner';
import { getCommWorkspaceData } from '@/lib/queries/comm';
import { VERSANT_MOCK_MAP } from '@/modules/comm/data/versantMocks';

export const dynamic = 'force-dynamic';

export default async function VersantMockPage({
  params,
}: {
  params: Promise<{ mockId: string }>;
}) {
  const { mockId } = await params;
  const mockSet = VERSANT_MOCK_MAP.get(mockId);
  if (!mockSet) {
    notFound();
  }

  const data = await getCommWorkspaceData();
  if (!data) {
    redirect(`/login?redirectTo=/tracks/communication/versant/${mockId}`);
  }

  return <VersantMockRunner mockSet={mockSet} />;
}
