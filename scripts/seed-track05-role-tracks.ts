import { z } from 'zod';
import { ROLE_MILESTONES } from '../src/modules/role-tracks/data/milestones';
import { ROLE_TRACKS } from '../src/modules/role-tracks/data/tracks';

const TrackSeedSchema = z.object({
  track_id: z.string().min(1),
  role_slug: z.string().min(1),
  title: z.string().min(3),
  demo_layer_requirement: z.string().min(5),
});

const MilestoneSeedSchema = z.object({
  milestone_id: z.string().min(1),
  track_id: z.string().min(1),
  week_number: z.number().int().min(1).max(8),
  title: z.string().min(3),
  milestone_type: z.enum(['micro_lab', 'feature_build', 'capstone_audit']),
  interview_pitch: z.string().min(5),
});

async function main() {
  const validTracks = ROLE_TRACKS.map((t) => TrackSeedSchema.parse(t));
  const validMilestones = ROLE_MILESTONES.map((m) => MilestoneSeedSchema.parse(m));

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    console.log(
      `Validated ${validTracks.length} role tracks and ${validMilestones.length} weekly milestones cleanly (Supabase env not set, dry-run only).`
    );
    return;
  }

  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: tErr } = await supabase.from('role_tracks').upsert(
    ROLE_TRACKS.map((t) => ({
      track_id: t.track_id,
      role_slug: t.role_slug,
      title: t.title,
      target_roles: t.target_roles,
      demo_layer_requirement: t.demo_layer_requirement,
      duration_weeks: t.duration_weeks,
      rollout_wave: t.rollout_wave,
      capstone_briefs: t.capstone_briefs,
    })),
    { onConflict: 'track_id' }
  );
  if (tErr) throw tErr;

  const { error: mErr } = await supabase.from('role_milestones').upsert(
    ROLE_MILESTONES.map((m) => ({
      milestone_id: m.milestone_id,
      track_id: m.track_id,
      week_number: m.week_number,
      title: m.title,
      milestone_type: m.milestone_type,
      interview_pitch: m.interview_pitch,
      architecture_mermaid: m.architecture_mermaid,
      api_or_schema_spec: m.api_or_schema_spec,
      walkthrough_diff: m.walkthrough_diff,
      acceptance_checklist: m.acceptance_checklist,
      hints: m.hints,
      grill_questions: m.grill_questions,
      company_tags: m.company_tags,
    })),
    { onConflict: 'milestone_id' }
  );
  if (mErr) throw mErr;

  console.log(
    `Seeded ${validTracks.length} role tracks and ${validMilestones.length} weekly milestones into Supabase.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
