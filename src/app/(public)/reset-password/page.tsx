import { getSupabaseEnv } from '@/lib/supabase/env';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';

export const dynamic = 'force-dynamic';

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const { isConfigured } = getSupabaseEnv();

  return (
    <ResetPasswordForm
      isConfigured={isConfigured}
      isUpdateMode={params.mode === 'update'}
    />
  );
}
