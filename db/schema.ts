/**
 * Tier 3: PostgreSQL 16 (Supabase) + Drizzle ORM Schema across Modules 1–6
 * Ready for Next.js 16 Modular Monolith Route Handlers (`apps/web`).
 */
import {
  boolean,
  date,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

// --- Enums ---
export const userRoleEnum = pgEnum('user_role', ['student', 'mentor', 'admin']);
export const targetTierEnum = pgEnum('target_tier', ['core_100', 'product_pro_180']);
export const problemStatusEnum = pgEnum('problem_status', [
  'unsolved',
  'solved_with_hint',
  'solved_independently',
  'needs_revision',
]);
export const trackCodeEnum = pgEnum('track_code', [
  'track_01_dsa',
  'track_02_aptitude',
  'track_03_english',
  'track_04_cs_sql_git',
  'track_05_capstones',
]);
export const doubtStatusEnum = pgEnum('doubt_status', ['queued', 'in_class', 'reviewed']);

// --- Module 1: Onboarding & Cohort Identity ---
export const cohorts = pgTable('cohorts', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  startDate: date('start_date').notNull(),
  weekendSessionUrl: text('weekend_session_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const users = pgTable('users', {
  id: uuid('id').primaryKey(), // Matches Supabase auth.users.id
  email: text('email').notNull().unique(),
  fullName: text('full_name').notNull(),
  role: userRoleEnum('role').default('student').notNull(),
  cohortId: uuid('cohort_id').references(() => cohorts.id),
  targetTier: targetTierEnum('target_tier').default('product_pro_180').notNull(),
  streakDays: integer('streak_days').default(0).notNull(),
  lastActiveDate: date('last_active_date'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Module 2: Curriculum, Problems, Spaced Repetition & Telemetry ---
export const curriculumProblems = pgTable('curriculum_problems', {
  problemId: text('problem_id').primaryKey(),
  track: trackCodeEnum('track').default('track_01_dsa').notNull(),
  weekNumber: integer('week_number').notNull(),
  title: text('title').notNull(),
  difficulty: text('difficulty').notNull(),
  isMustDo: boolean('is_must_do').default(true).notNull(),
  isLastMinute100: boolean('is_last_minute_100').default(false).notNull(),
  patternTag: text('pattern_tag').notNull(),
  patternTrigger: text('pattern_trigger').notNull(),
  visualizerType: text('visualizer_type').notNull(),
  approachesJson: jsonb('approaches_json').notNull(), // Brute / Better / Optimal in C++/Java/Py
  hintsJson: jsonb('hints_json').notNull(),
  testCasesJson: jsonb('test_cases_json').notNull(),
  companyTags: text('company_tags').array().default([]).notNull(),
  interviewFollowup: text('interview_followup').notNull(),
});

export const userProblemProgress = pgTable(
  'user_problem_progress',
  {
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    problemId: text('problem_id')
      .references(() => curriculumProblems.problemId, { onDelete: 'cascade' })
      .notNull(),
    status: problemStatusEnum('status').default('unsolved').notNull(),
    hintsUsed: integer('hints_used').default(0).notNull(),
    timeTakenSec: integer('time_taken_sec').default(0).notNull(),
    language: text('language').default('python').notNull(),
    revisionStage: integer('revision_stage').default(0).notNull(), // 0 -> 3d -> 7d -> 21d
    nextRevisionDue: timestamp('next_revision_due', { withTimezone: true }),
    flaggedForMentor: boolean('flagged_for_mentor').default(false).notNull(),
    savedCodeJson: jsonb('saved_code_json').default({}).notNull(),
    lastAttemptedAt: timestamp('last_attempted_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.problemId] })]
);

export const submissionAttempts = pgTable('submission_attempts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  problemId: text('problem_id')
    .references(() => curriculumProblems.problemId, { onDelete: 'cascade' })
    .notNull(),
  track: trackCodeEnum('track').default('track_01_dsa').notNull(),
  language: text('language').notNull(),
  codeOrPayload: text('code_or_payload').notNull(),
  verdict: text('verdict').notNull(),
  errorRootCause: text('error_root_cause'), // 'wrong_pattern' | 'edge_case' | 'tle' | 'syntax_bug'
  runtimeMs: integer('runtime_ms'),
  memoryKb: integer('memory_kb'),
  telemetryJson: jsonb('telemetry_json').default({}).notNull(), // Track 03 speech 4-pillar scores, etc.
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Module 3: Pre-Class Doubt Queue (Supabase Realtime + Upvotes) ---
export const mentorDoubts = pgTable('mentor_doubts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  cohortId: uuid('cohort_id').references(() => cohorts.id),
  problemId: text('problem_id')
    .references(() => curriculumProblems.problemId, { onDelete: 'cascade' })
    .notNull(),
  track: trackCodeEnum('track').default('track_01_dsa').notNull(),
  contextSnapshotJson: jsonb('context_snapshot_json').notNull(), // code, failing test, SQL rows, audio URL
  studentNote: text('student_note').notNull(),
  upvoteCount: integer('upvote_count').default(1).notNull(),
  status: doubtStatusEnum('status').default('queued').notNull(),
  mentorReply: text('mentor_reply'),
  resolvedBy: uuid('resolved_by').references(() => users.id),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const mentorDoubtUpvotes = pgTable(
  'mentor_doubt_upvotes',
  {
    doubtId: uuid('doubt_id')
      .references(() => mentorDoubts.id, { onDelete: 'cascade' })
      .notNull(),
    userId: uuid('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.doubtId, t.userId] })]
);

// --- Module 4: Capstones (Track 05A–05E) ---
export const capstoneSubmissions = pgTable('capstone_submissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  roleTrack: text('role_track').notNull(), // fullstack_next | java_spring | ai_fastapi | devops_aws | data_bi
  githubRepoUrl: text('github_repo_url').notNull(),
  liveDemoUrl: text('live_demo_url'),
  ciStatus: text('ci_status').default('pending').notNull(),
  rubricJson: jsonb('rubric_json').default({}).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Module 5: Career & Mock Interviews ---
export const mockInterviews = pgTable('mock_interviews', {
  id: uuid('id').defaultRandom().primaryKey(),
  studentId: uuid('student_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  mentorId: uuid('mentor_id').references(() => users.id),
  calBookingUid: text('cal_booking_uid'),
  meetingRoomUrl: text('meeting_room_url'),
  scheduledAt: timestamp('scheduled_at', { withTimezone: true }).notNull(),
  scorecardJson: jsonb('scorecard_json').default({}).notNull(),
  status: text('status').default('scheduled').notNull(),
});

// --- Module 6: Billing & Retention Alerts ---
export const payments = pgTable('payments', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  razorpayOrderId: text('razorpay_order_id').notNull().unique(),
  razorpayPaymentId: text('razorpay_payment_id'),
  amountPaise: integer('amount_paise').notNull(),
  currency: text('currency').default('INR').notNull(),
  status: text('status').default('created').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
