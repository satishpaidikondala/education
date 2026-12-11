import { NextResponse } from 'next/server';
import { CHEAT_SHEETS } from '@/modules/dsa/data/cheatsheets';
import { CURRICULUM_WEEKS } from '@/modules/dsa/data/curriculum';

export async function GET() {
  return NextResponse.json({
    weeks: CURRICULUM_WEEKS,
    cheat_sheets: Object.values(CHEAT_SHEETS).map((c) => ({
      id: c.id,
      week_number: c.week_number,
      title: c.title,
      subtitle: c.subtitle,
    })),
  });
}
