import { NextResponse } from 'next/server';
import { ALL_PROBLEMS } from '@/modules/dsa/data/problems';

export async function GET() {
  return NextResponse.json({
    ok: true,
    problems_count: ALL_PROBLEMS.length,
    last_minute_100_count: ALL_PROBLEMS.filter((p) => p.is_last_minute_100).length,
    execution_engine: process.env.JUDGE0_API_URL ? 'judge0-ce' : 'local-sandbox',
  });
}
