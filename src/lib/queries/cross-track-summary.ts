import type { AptitudeQuestion, UserAptitudeProgress } from '../../modules/aptitude/types';
import type { CommSrEntry } from '../../modules/comm/types';
import type { CoreCsProblem, UserCoreCsProgress } from '../../modules/core-cs/types';
import type { ProblemRecord, UserProblemProgress } from '../../shared/types';
import type { CoreCsSummaryStats } from '../core-cs/radar';

export interface CrossTrackDueItem {
  id: string;
  track_id: '01' | '02' | '03' | '04';
  track_label: string;
  title: string;
  subtitle: string;
  due_at: string;
  href: string;
}

export interface MultiTrackSummaryCard {
  track_id: '01' | '02' | '03' | '04' | '05';
  title: string;
  metric_label: string;
  progress_pct: number;
  due_count: number;
  highlight_text: string;
  href: string;
}

export function buildCrossTrackDueQueue(params: {
  nowMs?: number;
  dsaProblems: ProblemRecord[];
  dsaProgress: Record<string, UserProblemProgress>;
  aptitudeQuestions: AptitudeQuestion[];
  aptitudeProgress: Record<string, UserAptitudeProgress>;
  commSrQueue: Record<string, CommSrEntry>;
  coreCsProblems: CoreCsProblem[];
  coreCsProgress: Record<string, UserCoreCsProgress>;
  limit?: number;
}): CrossTrackDueItem[] {
  const nowMs = params.nowMs ?? Date.now();
  const limit = params.limit ?? 8;
  const items: CrossTrackDueItem[] = [];

  const dsaMap = new Map(params.dsaProblems.map((p) => [p.problem_id, p]));
  for (const rec of Object.values(params.dsaProgress)) {
    if (
      (rec.status === 'solved_with_hint' || rec.status === 'needs_revision') &&
      rec.next_revision_due &&
      Date.parse(rec.next_revision_due) <= nowMs
    ) {
      const prob = dsaMap.get(rec.problem_id);
      if (prob) {
        items.push({
          id: `dsa:${prob.problem_id}`,
          track_id: '01',
          track_label: 'DSA',
          title: prob.title,
          subtitle: `Stage ${rec.revision_stage || 1} • ${prob.pattern_tag}`,
          due_at: rec.next_revision_due,
          href: `/tracks/dsa?problemId=${encodeURIComponent(prob.problem_id)}`,
        });
      }
    }
  }

  const aptMap = new Map(params.aptitudeQuestions.map((q) => [q.id, q]));
  for (const rec of Object.values(params.aptitudeProgress)) {
    if (rec.next_revision_due && Date.parse(rec.next_revision_due) <= nowMs) {
      const q = aptMap.get(rec.question_id);
      if (q) {
        items.push({
          id: `apt:${q.id}`,
          track_id: '02',
          track_label: 'Aptitude',
          title: `${q.topic} (Week ${q.week_number})`,
          subtitle: `${rec.latest_quadrant.replace('_', ' ')} • Re-drill`,
          due_at: rec.next_revision_due,
          href: `/tracks/aptitude?questionId=${encodeURIComponent(q.id)}&week=${q.week_number}`,
        });
      }
    }
  }

  for (const entry of Object.values(params.commSrQueue)) {
    if (
      entry.consecutive_correct < 2 &&
      entry.next_revision_due &&
      Date.parse(entry.next_revision_due) <= nowMs
    ) {
      items.push({
        id: `comm:${entry.rule_tag}`,
        track_id: '03',
        track_label: 'English',
        title: entry.rule_tag.replace(/_/g, ' '),
        subtitle: `Stage ${entry.revision_stage} • Pass ${entry.consecutive_correct}/2 to graduate`,
        due_at: entry.next_revision_due,
        href: '/tracks/communication',
      });
    }
  }

  const csMap = new Map(params.coreCsProblems.map((p) => [p.problem_id, p]));
  for (const rec of Object.values(params.coreCsProgress)) {
    if (
      (rec.status === 'passed_with_hint' || rec.status === 'needs_revision') &&
      rec.next_revision_due &&
      Date.parse(rec.next_revision_due) <= nowMs
    ) {
      const prob = csMap.get(rec.problem_id);
      if (prob) {
        items.push({
          id: `cs:${prob.problem_id}`,
          track_id: '04',
          track_label: 'Core CS',
          title: prob.topic,
          subtitle: `${prob.domain} • Due review`,
          due_at: rec.next_revision_due,
          href: `/tracks/core-cs?problemId=${encodeURIComponent(prob.problem_id)}`,
        });
      }
    }
  }

  items.sort((a, b) => Date.parse(a.due_at) - Date.parse(b.due_at));
  return items.slice(0, limit);
}

export function buildMultiTrackCards(params: {
  dsa: {
    solvedIndependent: number;
    totalProblems: number;
    dueCount: number;
    weakestPattern: string | null;
  };
  aptitude?: {
    fastAccurateCount: number;
    totalQuestions: number;
    accuracyPct: number;
    dueRevisionsCount: number;
    weakestTopic: string | null;
  } | null;
  comm?: {
    latestCefr: string;
    latestGse: number;
    drillsSolvedCount: number;
    totalDrills: number;
    dueRulesCount: number;
  } | null;
  coreCs?: CoreCsSummaryStats | null;
  roleTrack?: {
    preferredSlug: string;
    preferredTitle: string;
    completedMilestones: number;
    totalMilestones: number;
    verifiedCapstonesCount: number;
  } | null;
}): MultiTrackSummaryCard[] {
  const dsaPct = Math.round(
    (params.dsa.solvedIndependent / Math.max(1, params.dsa.totalProblems)) * 100
  );

  const aptTotal = params.aptitude?.totalQuestions ?? 120;
  const aptFast = params.aptitude?.fastAccurateCount ?? 0;
  const aptPct = Math.round((aptFast / Math.max(1, aptTotal)) * 100);

  const commDrills = params.comm?.drillsSolvedCount ?? 0;
  const commTotal = params.comm?.totalDrills ?? 15;
  const commPct = Math.round((commDrills / Math.max(1, commTotal)) * 100);

  const csTotal = params.coreCs?.totalProblems ?? 60;
  const csMastered = params.coreCs?.masteredCount ?? 0;
  const csPct = params.coreCs?.masteredPct ?? 0;

  const roleDone = params.roleTrack?.completedMilestones ?? 0;
  const roleTotal = params.roleTrack?.totalMilestones ?? 8;
  const rolePct = Math.round((roleDone / Math.max(1, roleTotal)) * 100);

  return [
    {
      track_id: '01',
      title: 'DSA & Patterns',
      metric_label: `${params.dsa.solvedIndependent}/${params.dsa.totalProblems} Solo`,
      progress_pct: dsaPct,
      due_count: params.dsa.dueCount,
      highlight_text: params.dsa.weakestPattern
        ? `Focus: ${params.dsa.weakestPattern}`
        : 'Hybrid Code Studio',
      href: '/tracks/dsa',
    },
    {
      track_id: '02',
      title: 'Speed Aptitude',
      metric_label: `${aptFast}/${aptTotal} Fast`,
      progress_pct: aptPct,
      due_count: params.aptitude?.dueRevisionsCount ?? 0,
      highlight_text: params.aptitude?.weakestTopic
        ? `Slow/Gap: ${params.aptitude.weakestTopic}`
        : `${params.aptitude?.accuracyPct ?? 0}% drill accuracy`,
      href: '/tracks/aptitude',
    },
    {
      track_id: '03',
      title: 'English & Versant',
      metric_label: params.comm ? `${params.comm.latestCefr} (${params.comm.latestGse} GSE)` : 'B1 Target',
      progress_pct: commPct,
      due_count: params.comm?.dueRulesCount ?? 0,
      highlight_text: `${commDrills}/${commTotal} grammar drills`,
      href: '/tracks/communication',
    },
    {
      track_id: '04',
      title: 'Core CS & SQL',
      metric_label: `${csMastered}/${csTotal} Mastered`,
      progress_pct: csPct,
      due_count: params.coreCs?.dueRevisionsCount ?? 0,
      highlight_text: params.coreCs?.weakestDomain
        ? `Focus: ${params.coreCs.weakestDomain.domain}`
        : '6-Pillar Live Sandboxes',
      href: '/tracks/core-cs',
    },
    {
      track_id: '05',
      title: params.roleTrack?.preferredTitle ?? 'Role Labs + AI',
      metric_label: `${roleDone}/${roleTotal} Milestones`,
      progress_pct: rolePct,
      due_count: 0,
      highlight_text: params.roleTrack?.verifiedCapstonesCount
        ? `${params.roleTrack.verifiedCapstonesCount} verified role build`
        : 'Ship role-aligned capstone',
      href: `/tracks/${params.roleTrack?.preferredSlug ?? 'fullstack-ai'}`,
    },
  ];
}
