import { NextResponse, type NextRequest } from 'next/server';
import { ALL_PROBLEMS } from '@/modules/dsa/data/problems';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const weekParam = searchParams.get('week') ? Number(searchParams.get('week')) : null;
  const lm100 = searchParams.get('last_minute_100') === 'true';
  const mustDoOnly = searchParams.get('must_do') === 'true';
  const difficulty = searchParams.get('difficulty');
  const search = (searchParams.get('q') ?? '').trim().toLowerCase();

  let filtered = ALL_PROBLEMS;
  if (weekParam && !Number.isNaN(weekParam)) {
    filtered = filtered.filter((p) => p.week_number === weekParam);
  }
  if (lm100) {
    filtered = filtered.filter((p) => p.is_last_minute_100);
  }
  if (mustDoOnly) {
    filtered = filtered.filter((p) => p.is_must_do);
  }
  if (difficulty) {
    filtered = filtered.filter((p) => p.difficulty === difficulty);
  }
  if (search) {
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.pattern_tag.toLowerCase().includes(search) ||
        p.company_tags.some((c) => c.toLowerCase().includes(search))
    );
  }

  return NextResponse.json({
    total: filtered.length,
    problems: filtered,
  });
}
