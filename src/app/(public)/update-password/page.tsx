import { getSupabaseEnv } from '@/lib/supabase/env';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

export default function UpdatePasswordPage() {
  const { isConfigured } = getSupabaseEnv();
  return <ResetPasswordForm isConfigured={isConfigured} isUpdateMode={true} />;
}
