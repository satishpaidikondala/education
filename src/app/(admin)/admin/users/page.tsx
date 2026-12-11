import { UserManagementTable } from '@/components/admin/UserManagementTable';
import {
  DEMO_ADMIN_USERS,
  requireAdminPageContext,
} from '@/lib/admin/loadAdminPageData';
import { fetchAdminUsersDirectory } from '@/lib/admin/users';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const ctx = await requireAdminPageContext();
  if (!ctx.supabase) {
    return (
      <UserManagementTable
        currentAdminId={ctx.userId}
        initialUsers={DEMO_ADMIN_USERS}
        initialError={null}
      />
    );
  }

  const directory = await fetchAdminUsersDirectory(ctx.supabase);

  return (
    <UserManagementTable
      currentAdminId={ctx.userId}
      initialUsers={directory.users}
      initialError={directory.error ?? null}
    />
  );
}
