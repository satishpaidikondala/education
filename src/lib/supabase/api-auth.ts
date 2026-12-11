import { NextResponse } from 'next/server';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppRole } from '@/lib/auth/route-guard';
import { getSupabaseEnv } from './env';
import { createClient } from './server';

export type ApiSessionResult =
  | { mode: 'local' }
  | { mode: 'supabase'; supabase: SupabaseClient; userId: string; role: AppRole }
  | { mode: 'error'; response: NextResponse };

export async function resolveApiSession(requireAdmin = false): Promise<ApiSessionResult> {
  if (!getSupabaseEnv().isConfigured) {
    return { mode: 'local' };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return {
      mode: 'error',
      response: NextResponse.json({ error: 'Authentication required.' }, { status: 401 }),
    };
  }

  const jwtRole: AppRole = user.app_metadata?.role === 'admin' ? 'admin' : 'student';
  const { data: profile } = await supabase
    .from('profiles')
    .select('role, is_active')
    .eq('id', user.id)
    .maybeSingle();

  if (profile?.is_active === false) {
    return {
      mode: 'error',
      response: NextResponse.json({ error: 'Account suspended.' }, { status: 403 }),
    };
  }

  const role: AppRole = jwtRole === 'admin' || profile?.role === 'admin' ? 'admin' : 'student';
  if (requireAdmin && role !== 'admin') {
    return {
      mode: 'error',
      response: NextResponse.json({ error: 'Admin permission required.' }, { status: 403 }),
    };
  }

  return { mode: 'supabase', supabase, userId: user.id, role };
}
