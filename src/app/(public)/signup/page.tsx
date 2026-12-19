import type { Metadata } from 'next';
import { getSupabaseEnv } from '@/lib/supabase/env';
import { SignupForm } from '@/components/auth/SignupForm';

export const metadata: Metadata = {
  title: 'Create Account',
  description: 'Create your CodeVerse account for structured 12-week DSA & placement mastery.',
  alternates: {
    canonical: '/signup',
  },
};

export const dynamic = 'force-dynamic';

export default function SignupPage() {
  const { isConfigured } = getSupabaseEnv();
  return <SignupForm isConfigured={isConfigured} />;
}
