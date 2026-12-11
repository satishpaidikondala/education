import { z } from 'zod';

export const SKILL_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;

export const TARGET_ROLES = [
  'SDE-1 (Product / Core)',
  'Full-Stack Web',
  'Java Backend',
  'Python & GenAI',
  'Cloud & DevOps',
  'Data Analyst',
] as const;

export const GRADUATION_YEARS = [2025, 2026, 2027, 2028, 2029] as const;

export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Include at least one uppercase letter')
  .regex(/[0-9]/, 'Include at least one number');

export const signupSchema = z.object({
  full_name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Enter a valid email address'),
  password: passwordSchema,
});

export const onboardingAnswerSchema = z.object({
  question_id: z.string().min(1),
  selected_index: z.number().int().min(-1).max(3).nullable(),
});

export const onboardingSchema = z.object({
  college_name: z
    .string()
    .trim()
    .min(3, 'College name must be at least 3 characters')
    .max(150, 'College name must be under 150 characters'),
  graduation_year: z.number().int().min(2020).max(2032),
  skill_level: z.enum(SKILL_LEVELS),
  target_role: z.enum(TARGET_ROLES),
  weekly_study_hours: z.number().int().min(5).max(40),
  answers: z.array(onboardingAnswerSchema).max(12),
});

export type OnboardingPayload = z.infer<typeof onboardingSchema>;
