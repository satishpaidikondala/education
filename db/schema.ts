/**
 * Unified PostgreSQL 16 (Supabase) + Drizzle ORM Schema
 * Aligned with supabase/migrations/001_core_platform_schema.sql & 002_track01_mentor_and_sync.sql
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
  varchar,
} from 'drizzle-orm/pg-core';

// --- Enums ---
export const userRoleEnum = pgEnum('user_role', ['student', 'admin']);

// --- Module A: Identity, Profiles & Onboarding ---
export const profiles = pgTable('profiles', {
  id: uuid('id').primaryKey(), // References auth.users(id)
  fullName: varchar('full_name', { length: 120 }).notNull(),
  email: varchar('email', { length: 180 }).notNull().unique(),
  role: userRoleEnum('role').default('student').notNull(),
  avatarUrl: text('avatar_url'),
  onboardingCompleted: boolean('onboarding_completed').default(false).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }).defaultNow().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const studentProfiles = pgTable('student_profiles', {
  userId: uuid('user_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .primaryKey(),
  collegeName: varchar('college_name', { length: 180 }).notNull(),
  graduationYear: integer('graduation_year').notNull(),
  skillLevel: varchar('skill_level', { length: 24 }).default('beginner').notNull(),
  targetRole: varchar('target_role', { length: 80 }).notNull(),
  weeklyStudyHours: integer('weekly_study_hours').default(15).notNull(),
  paceTier: varchar('pace_tier', { length: 32 }).default('standard').notNull(),
  dailyProblemTarget: integer('daily_problem_target').default(2).notNull(),
  diagnosticScore: integer('diagnostic_score').default(0).notNull(),
  diagnosticBreakdown: jsonb('diagnostic_breakdown').default({}).notNull(),
  lessonProgress: jsonb('lesson_progress').default({}).notNull(),
  dailyStreak: integer('daily_streak').default(0).notNull(),
  lastSolvedDate: date('last_solved_date'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// --- Track 01: DSA Catalog, 4-State Progress & Mentor Doubts ---
export const dsaProblems = pgTable('dsa_problems', {
  id: varchar('id', { length: 64 }).primaryKey(),
  weekNumber: integer('week_number').notNull(),
  topicTitle: varchar('topic_title', { length: 120 }).notNull(),
  title: varchar('title', { length: 200 }).notNull(),
  difficulty: varchar('difficulty', { length: 16 }).notNull(),
  isCore120: boolean('is_core_120').default(true).notNull(),
  isTop100: boolean('is_top_100').default(false).notNull(),
  patternTag: varchar('pattern_tag', { length: 100 }).notNull(),
  patternTrigger: text('pattern_trigger').notNull(),
  visualizerType: varchar('visualizer_type', { length: 64 }),
  statementMd: text('statement_md').notNull(),
  constraintsMd: text('constraints_md'),
  hints: jsonb('hints').default([]).notNull(),
  approaches: jsonb('approaches').default({}).notNull(),
  testCases: jsonb('test_cases').default([]).notNull(),
  companyTags: text('company_tags').array().default([]),
  interviewFollowup: text('interview_followup'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const userDsaProgress = pgTable(
  'user_dsa_progress',
  {
    userId: uuid('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    problemId: varchar('problem_id', { length: 64 })
      .references(() => dsaProblems.id, { onDelete: 'cascade' })
      .notNull(),
    status: varchar('status', { length: 24 }).default('unsolved').notNull(),
    hintsUsed: integer('hints_used').default(0).notNull(),
    revisionStage: integer('revision_stage').default(0).notNull(),
    attemptsCount: integer('attempts_count').default(0).notNull(),
    timeTakenSec: integer('time_taken_sec').default(0).notNull(),
    lastLanguage: varchar('last_language', { length: 16 }).default('python'),
    savedCode: text('saved_code'),
    savedCodeJson: jsonb('saved_code_json').default({}).notNull(),
    personalNotes: text('personal_notes'),
    lastErrorTag: varchar('last_error_tag', { length: 40 }),
    flaggedForMentor: boolean('flagged_for_mentor').default(false).notNull(),
    nextRevisionDue: timestamp('next_revision_due', { withTimezone: true }),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.problemId] })]
);

export const mentorDoubts = pgTable('mentor_doubts', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  problemId: varchar('problem_id', { length: 64 }).notNull(),
  problemTitle: varchar('problem_title', { length: 200 }).notNull(),
  weekNumber: integer('week_number').notNull(),
  language: varchar('language', { length: 24 }).default('python').notNull(),
  codeSnapshot: text('code_snapshot').default('').notNull(),
  failingTestCase: text('failing_test_case'),
  errorOutput: text('error_output'),
  errorTag: varchar('error_tag', { length: 40 }),
  studentNote: text('student_note').notNull(),
  status: varchar('status', { length: 24 }).default('queued').notNull(),
  upvotes: integer('upvotes').default(1).notNull(),
  mentorReply: text('mentor_reply'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
});

export const mentorDoubtUpvotes = pgTable(
  'mentor_doubt_upvotes',
  {
    doubtId: uuid('doubt_id')
      .references(() => mentorDoubts.id, { onDelete: 'cascade' })
      .notNull(),
    userId: uuid('user_id')
      .references(() => profiles.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.doubtId, t.userId] })]
);

// --- Track 05 & Career ---
export const capstoneBriefs = pgTable('capstone_briefs', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: varchar('title', { length: 160 }).notNull(),
  targetRole: varchar('target_role', { length: 80 }).notNull(),
  difficulty: varchar('difficulty', { length: 24 }).default('Intermediate'),
  summary: text('summary').notNull(),
  requirementsMd: text('requirements_md').notNull(),
  checklistItems: jsonb('checklist_items').default([]).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const userCapstoneSubmissions = pgTable('user_capstone_submissions', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => profiles.id, { onDelete: 'cascade' })
    .notNull(),
  briefId: uuid('brief_id')
    .references(() => capstoneBriefs.id, { onDelete: 'cascade' })
    .notNull(),
  githubRepoUrl: text('github_repo_url').notNull(),
  liveDemoUrl: text('live_demo_url'),
  repoVerified: boolean('repo_verified').default(false).notNull(),
  liveUrlVerified: boolean('live_url_verified').default(false).notNull(),
  checklistCompleted: jsonb('checklist_completed').default([]).notNull(),
  submittedAt: timestamp('submitted_at', { withTimezone: true }).defaultNow().notNull(),
});

export const jobListings = pgTable('job_listings', {
  id: uuid('id').defaultRandom().primaryKey(),
  companyName: varchar('company_name', { length: 120 }).notNull(),
  roleTitle: varchar('role_title', { length: 120 }).notNull(),
  requiredStack: text('required_stack').array().default([]),
  ctcLpaRange: varchar('ctc_lpa_range', { length: 50 }),
  location: varchar('location', { length: 100 }),
  applyUrl: text('apply_url').notNull(),
  minCompletionPct: integer('min_completion_pct').default(75).notNull(),
  deadline: date('deadline'),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});
