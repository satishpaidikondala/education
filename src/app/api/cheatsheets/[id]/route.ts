import { NextResponse } from 'next/server';
import type { CheatSheetId } from '@/shared/types';
import { CHEAT_SHEETS } from '@/modules/dsa/data/cheatsheets';

const LEGACY_SHEET_ALIASES: Record<string, CheatSheetId> = {
  'week-1': 'foundations',
  'week-6': 'core-patterns',
  'week-12': 'advanced-dp-graphs',
};

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const resolvedId = LEGACY_SHEET_ALIASES[id] ?? id;
  const sheet = CHEAT_SHEETS[resolvedId as keyof typeof CHEAT_SHEETS];
  if (!sheet) {
    return NextResponse.json({ error: 'Cheat sheet not found' }, { status: 404 });
  }
  return NextResponse.json(sheet);
}
