import { NextResponse } from 'next/server';
import { PROBLEM_MAP } from '@/modules/dsa/data/problems';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const prob = PROBLEM_MAP.get(id);
  if (!prob) {
    return NextResponse.json({ error: 'Problem not found' }, { status: 404 });
  }
  return NextResponse.json(prob);
}
