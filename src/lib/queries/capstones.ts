import { getSupabaseEnv } from '@/lib/supabase/env';
import { createClient } from '@/lib/supabase/server';
import {
  DEFAULT_CAPSTONE_BRIEFS,
  type CapstoneBriefItem,
  type CapstoneChecklistItem,
} from '@/modules/placement/catalog';
import {
  loadLocalCapstoneSubmissions,
  type StoredCapstoneSubmission,
} from '@/modules/placement/localSubmissions';

function normalizeChecklistItems(raw: unknown): CapstoneChecklistItem[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((item, idx) => {
    if (item && typeof item === 'object' && 'label' in item) {
      const obj = item as { id?: unknown; label?: unknown };
      return {
        id: typeof obj.id === 'string' && obj.id ? obj.id : `chk-${idx + 1}`,
        label: String(obj.label ?? ''),
      };
    }
    return { id: `chk-${idx + 1}`, label: String(item ?? '') };
  });
}

function slugifyBrief(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export async function getAllCapstoneBriefs(
  supabaseClient?: Awaited<ReturnType<typeof createClient>>
): Promise<CapstoneBriefItem[]> {
  if (!getSupabaseEnv().isConfigured) {
    return DEFAULT_CAPSTONE_BRIEFS;
  }

  const supabase = supabaseClient ?? (await createClient());
  const { data: dbBriefs } = await supabase
    .from('capstone_briefs')
    .select('*')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (!dbBriefs || dbBriefs.length === 0) {
    return DEFAULT_CAPSTONE_BRIEFS;
  }

  const defaultById = new Map(DEFAULT_CAPSTONE_BRIEFS.map((b) => [b.id, b]));
  return dbBriefs.map((row: Record<string, unknown>) => {
    const fallback = defaultById.get(String(row.id));
    const difficulty =
      row.difficulty === 'Beginner' ||
      row.difficulty === 'Intermediate' ||
      row.difficulty === 'Advanced'
        ? row.difficulty
        : fallback?.difficulty ?? 'Intermediate';

    return {
      id: String(row.id),
      slug:
        typeof row.slug === 'string' && row.slug
          ? row.slug
          : fallback?.slug ?? slugifyBrief(String(row.title)),
      title: String(row.title),
      target_role: String(row.target_role),
      difficulty,
      estimated_hours: Number(row.estimated_hours ?? fallback?.estimated_hours ?? 25),
      requires_live_url:
        typeof row.requires_live_url === 'boolean'
          ? row.requires_live_url
          : fallback?.requires_live_url ?? true,
      tech_stack:
        Array.isArray(row.tech_stack) && row.tech_stack.length > 0
          ? row.tech_stack.map((x: unknown) => String(x))
          : fallback?.tech_stack ?? [],
      summary: String(row.summary),
      requirements_md: String(row.requirements_md ?? fallback?.requirements_md ?? ''),
      specs_md:
        typeof row.specs_md === 'string' && row.specs_md
          ? row.specs_md
          : fallback?.specs_md ?? String(row.requirements_md ?? ''),
      milestones:
        Array.isArray(row.milestones) && row.milestones.length > 0
          ? (row.milestones as CapstoneBriefItem['milestones'])
          : fallback?.milestones ?? [],
      checklist_items: normalizeChecklistItems(row.checklist_items),
    };
  });
}

export async function getCapstonesPageBundle(): Promise<{
  briefs: CapstoneBriefItem[];
  targetRole: string | null;
  submissions: Record<string, StoredCapstoneSubmission>;
}> {
  if (!getSupabaseEnv().isConfigured) {
    return {
      briefs: DEFAULT_CAPSTONE_BRIEFS,
      targetRole: null,
      submissions: loadLocalCapstoneSubmissions(),
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const [briefs, studentRes, subRes] = await Promise.all([
    getAllCapstoneBriefs(supabase),
    user
      ? supabase.from('student_profiles').select('target_role').eq('user_id', user.id).maybeSingle()
      : Promise.resolve({ data: null }),
    user
      ? supabase.from('user_capstone_submissions').select('*').eq('user_id', user.id)
      : Promise.resolve({ data: null }),
  ]);

  const submissions: Record<string, StoredCapstoneSubmission> = {};
  for (const row of (subRes.data ?? []) as Array<Record<string, unknown>>) {
    const briefId = String(row.brief_id);
    const repoVerified = Boolean(row.repo_verified);
    const liveUrlVerified = Boolean(row.live_url_verified);
    const status =
      row.status === 'verified' ||
      row.status === 'audit_passed' ||
      row.status === 'audit_failed' ||
      row.status === 'in_progress'
        ? row.status
        : repoVerified
          ? 'audit_passed'
          : 'in_progress';

    submissions[briefId] = {
      brief_id: briefId,
      github_repo_url: String(row.github_repo_url ?? ''),
      live_demo_url: row.live_demo_url ? String(row.live_demo_url) : null,
      status,
      repo_verified: repoVerified,
      live_url_verified: liveUrlVerified,
      audit_report:
        row.audit_report && typeof row.audit_report === 'object' && 'checks' in row.audit_report
          ? (row.audit_report as StoredCapstoneSubmission['audit_report'])
          : null,
      checklist_completed: Array.isArray(row.checklist_completed)
        ? row.checklist_completed.map((x) => String(x))
        : [],
      verified_at: row.verified_at ? String(row.verified_at) : null,
      updated_at: String(row.updated_at ?? row.submitted_at ?? new Date().toISOString()),
    };
  }

  return {
    briefs,
    targetRole: (studentRes.data as { target_role?: string } | null)?.target_role ?? null,
    submissions,
  };
}
