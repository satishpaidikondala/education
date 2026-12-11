import type { SupabaseClient } from '@supabase/supabase-js';

export async function recordAdminAuditLog(params: {
  db: SupabaseClient;
  actorId: string;
  action: string;
  targetTable: string;
  targetId: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await params.db.from('admin_audit_logs').insert({
      actor_id: params.actorId,
      action: params.action,
      target_table: params.targetTable,
      target_id: params.targetId,
      metadata: params.metadata ?? {},
    });
  } catch {
    // Do not break operator UX if migration 008 hasn't been applied yet
  }
}
