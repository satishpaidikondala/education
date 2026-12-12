import { notFound, redirect } from 'next/navigation';
import { SectionalMockRunner } from '@/components/tracks/aptitude/simulator/SectionalMockRunner';
import {
  COMPANY_MOCK_BLUEPRINTS,
  type CompanyMockSlug,
} from '@/lib/aptitude/company-blueprints';
import { getAptitudeWorkspaceData } from '@/lib/queries/aptitude';

export const dynamic = 'force-dynamic';

export default async function AptitudeSimulatorPage({
  params,
}: {
  params: Promise<{ companySlug: string }>;
}) {
  const { companySlug } = await params;
  if (!(companySlug in COMPANY_MOCK_BLUEPRINTS)) {
    notFound();
  }

  const data = await getAptitudeWorkspaceData();
  if (!data) {
    redirect(`/login?redirectTo=/tracks/aptitude/simulator/${companySlug}`);
  }

  return <SectionalMockRunner companySlug={companySlug as CompanyMockSlug} />;
}
