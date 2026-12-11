import { NextResponse } from 'next/server';
import { CHEAT_SHEETS } from '@/modules/dsa/data/cheatsheets';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const sheet = CHEAT_SHEETS[id as keyof typeof CHEAT_SHEETS];
  if (!sheet) {
    return NextResponse.json({ error: 'Cheat sheet not found' }, { status: 404 });
  }
  return NextResponse.json(sheet);
}
