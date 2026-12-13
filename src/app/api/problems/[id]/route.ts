import { NextResponse } from 'next/server';
import { getDsaProblemById } from '@/lib/queries/dsa-problems';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const prob = await getDsaProblemById(id, { includeHidden: false });
  if (!prob) {
    return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
  }
  return NextResponse.json(prob);
}
