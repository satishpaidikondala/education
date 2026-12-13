import { NextResponse, type NextRequest } from 'next/server';
import { getJudge0Headers } from '@/lib/judge0/harness';
import { ALL_PROBLEMS } from '@/modules/dsa/data/problems';

export async function GET(request: NextRequest) {
  const checkJudge0 = request.nextUrl?.searchParams.get('check') === 'judge0';
  const judge0Url = process.env.JUDGE0_API_URL?.trim();

  const basePayload = {
    ok: true,
    problems_count: ALL_PROBLEMS.length,
    last_minute_100_count: ALL_PROBLEMS.filter((p) => p.is_last_minute_100).length,
    execution_engine: judge0Url ? 'judge0-ce' : 'local-sandbox',
  };

  if (!checkJudge0) {
    return NextResponse.json(basePayload);
  }

  if (!judge0Url) {
    return NextResponse.json({
      ...basePayload,
      judge0_reachable: false,
      judge0_note: 'JUDGE0_API_URL is not configured; using local Python/JS fallback.',
    });
  }

  try {
    const resp = await fetch(`${judge0Url.replace(/\/$/, '')}/about`, {
      headers: getJudge0Headers(),
      signal: AbortSignal.timeout(4000),
    });
    if (!resp.ok) {
      return NextResponse.json({
        ...basePayload,
        judge0_reachable: false,
        judge0_status: resp.status,
      });
    }
    const about = (await resp.json().catch(() => ({}))) as { version?: string };
    return NextResponse.json({
      ...basePayload,
      judge0_reachable: true,
      judge0_version: about.version ?? 'unknown',
    });
  } catch (err) {
    return NextResponse.json({
      ...basePayload,
      judge0_reachable: false,
      judge0_error: err instanceof Error ? err.message : 'Unable to reach Judge0 CE.',
    });
  }
}
