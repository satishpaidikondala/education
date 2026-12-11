import { NextResponse } from 'next/server';
import { getStudentDashboardData } from '@/lib/queries/student-dashboard';

export async function GET() {
  const data = await getStudentDashboardData();
  if (!data) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  return NextResponse.json(data);
}
