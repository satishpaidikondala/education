import { notFound } from 'next/navigation';
import { LockedMockRunner } from '@/components/career/LockedMockRunner';
import { getMockTestWithProblems } from '@/lib/queries/career';

export const dynamic = 'force-dynamic';

export default async function CareerMockRunnerPage({
  params,
}: {
  params: Promise<{ mockId: string }>;
}) {
  const { mockId } = await params;
  const found = getMockTestWithProblems(mockId);
  if (!found) {
    notFound();
  }

  return <LockedMockRunner mock={found.mock} codingProblems={found.codingProblems} />;
}
