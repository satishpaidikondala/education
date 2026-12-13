import type { AppRole } from './route-guard';

export const DEMO_SESSION_COOKIE = 'pp_demo_session';

export interface DemoSession {
  userId: string;
  role: AppRole;
  onboardingCompleted: boolean;
  fullName: string;
  email: string;
  collegeName: string;
  graduationYear: number;
  skillLevel: string;
  targetRole: string;
  weeklyStudyHours: number;
  paceTier: 'foundation' | 'standard' | 'accelerated';
  dailyProblemTarget: number;
  diagnosticScore: number;
}

export function createDemoSessionForMode(mode: 'student' | 'admin'): DemoSession {
  if (mode === 'admin') {
    return {
      userId: 'demo-admin-001',
      role: 'admin',
      onboardingCompleted: true,
      fullName: 'Demo Admin',
      email: 'admin@demo.local',
      collegeName: 'PlacementPrep HQ',
      graduationYear: 2024,
      skillLevel: 'advanced',
      targetRole: 'Platform Admin',
      weeklyStudyHours: 20,
      paceTier: 'accelerated',
      dailyProblemTarget: 4,
      diagnosticScore: 12,
    };
  }

  return {
    userId: 'stu_1042',
    role: 'student',
    onboardingCompleted: true,
    fullName: 'Aarav Demo Student',
    email: 'student@demo.local',
    collegeName: 'NIT Demo Campus',
    graduationYear: 2026,
    skillLevel: 'intermediate',
    targetRole: 'SDE-1 (Product / Core)',
    weeklyStudyHours: 18,
    paceTier: 'standard',
    dailyProblemTarget: 3,
    diagnosticScore: 9,
  };
}

export function serializeDemoSession(session: DemoSession): string {
  return encodeURIComponent(JSON.stringify(session));
}

export function parseDemoSession(raw: string | undefined | null): DemoSession | null {
  if (!raw) return null;
  try {
    const decoded = decodeURIComponent(raw);
    const parsed = JSON.parse(decoded) as Partial<DemoSession>;
    if (
      !parsed ||
      typeof parsed.userId !== 'string' ||
      (parsed.role !== 'student' && parsed.role !== 'admin')
    ) {
      return null;
    }
    return {
      userId: parsed.userId,
      role: parsed.role,
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      fullName: parsed.fullName || 'Demo User',
      email: parsed.email || 'demo@demo.local',
      collegeName: parsed.collegeName || 'Demo Engineering College',
      graduationYear: Number(parsed.graduationYear) || 2026,
      skillLevel: parsed.skillLevel || 'intermediate',
      targetRole: parsed.targetRole || 'SDE-1 (Product / Core)',
      weeklyStudyHours: Number(parsed.weeklyStudyHours) || 15,
      paceTier:
        parsed.paceTier === 'foundation' ||
        parsed.paceTier === 'standard' ||
        parsed.paceTier === 'accelerated'
          ? parsed.paceTier
          : 'standard',
      dailyProblemTarget: Number(parsed.dailyProblemTarget) || 2,
      diagnosticScore: Number(parsed.diagnosticScore) || 8,
    };
  } catch {
    return null;
  }
}
