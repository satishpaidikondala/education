import { getSupabaseEnv } from '@/lib/supabase/env';
import { SignupForm } from '@/components/auth/SignupForm';

export default function SignupPage() {
  const { isConfigured } = getSupabaseEnv();
  return <SignupForm isConfigured={isConfigured} />;
}
