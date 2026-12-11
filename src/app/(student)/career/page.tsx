import { CareerHubShell } from '@/components/career/CareerHubShell';
import { getCareerHubData } from '@/lib/queries/career';

export const dynamic = 'force-dynamic';

export default async function CareerPage() {
  const data = await getCareerHubData();
  return <CareerHubShell data={data} />;
}
