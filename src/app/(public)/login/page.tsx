import { getSupabaseEnv } from '@/lib/supabase/env';
import { LoginForm } from '@/components/auth/LoginForm';

export const dynamic = 'force-dynamic';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; redirectTo?: string }>;
}) {
  const params = await searchParams;
  const { isConfigured } = getSupabaseEnv();

  return (
    <LoginForm
      isConfigured={isConfigured}
      initialError={params.error}
      initialRedirectTo={params.redirectTo}
    />
  );
}
