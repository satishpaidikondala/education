import { getSupabaseEnv } from '@/lib/supabase/env';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

export const dynamic = 'force-dynamic';

export default function UpdatePasswordPage() {
  const { isConfigured } = getSupabaseEnv();
  return <ResetPasswordForm isConfigured={isConfigured} isUpdateMode={true} />;
}
