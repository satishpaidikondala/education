/**
 * Privacy-safe analytics contract (SRS v3 SEO-03 / ANA-01).
 * Emits structured telemetry without ever capturing email, full_name,
 * source code, SQL queries, GitHub URLs, HR STAR drafts, or audio transcripts.
 */

export type ProductAnalyticsEventMap = {
  track_problem_opened: {
    track_id: '01' | '02' | '03' | '04' | '05';
    week_number: number;
    difficulty: string;
    pattern_or_pillar: string;
  };
  submission_evaluated: {
    track_id: '01' | '02' | '03' | '04' | '05';
    mode: 'run' | 'submit';
    language_or_dialect: string;
    verdict: string;
    hints_used: number;
  };
  spaced_rep_completed: {
    track_id: '01' | '02' | '03' | '04' | '05';
    revision_stage: number;
    graduated: boolean;
  };
  capstone_audit_run: {
    target_role: string;
    checks_passed_count: number;
    final_status: string;
  };
  milestone_job_unlocked: {
    mastery_pct: number;
    unlocked: boolean;
  };
  mock_submitted: {
    mock_kind: 'placement' | 'aptitude' | 'versant';
    score_pct: number;
  };
};

export type ProductAnalyticsEventName = keyof ProductAnalyticsEventMap;

const ALLOWED_FIELDS: Record<ProductAnalyticsEventName, ReadonlyArray<string>> = {
  track_problem_opened: ['track_id', 'week_number', 'difficulty', 'pattern_or_pillar'],
  submission_evaluated: ['track_id', 'mode', 'language_or_dialect', 'verdict', 'hints_used'],
  spaced_rep_completed: ['track_id', 'revision_stage', 'graduated'],
  capstone_audit_run: ['target_role', 'checks_passed_count', 'final_status'],
  milestone_job_unlocked: ['mastery_pct', 'unlocked'],
  mock_submitted: ['mock_kind', 'score_pct'],
};

export function sanitizeAnalyticsPayload<K extends ProductAnalyticsEventName>(
  event: K,
  rawPayload: Record<string, unknown>
): Partial<ProductAnalyticsEventMap[K]> {
  const allowList = ALLOWED_FIELDS[event];
  const sanitized: Record<string, unknown> = {};
  for (const key of allowList) {
    if (Object.prototype.hasOwnProperty.call(rawPayload, key) && rawPayload[key] !== undefined) {
      sanitized[key] = rawPayload[key];
    }
  }
  return sanitized as Partial<ProductAnalyticsEventMap[K]>;
}

export function trackSafeEvent<K extends ProductAnalyticsEventName>(
  event: K,
  payload: ProductAnalyticsEventMap[K]
): { event: K; properties: Partial<ProductAnalyticsEventMap[K]>; timestamp: string } {
  const sanitized = sanitizeAnalyticsPayload(event, payload as unknown as Record<string, unknown>);
  return {
    event,
    properties: sanitized,
    timestamp: new Date().toISOString(),
  };
}
