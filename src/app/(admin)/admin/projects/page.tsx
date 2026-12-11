import { AdminProjectsClient, type AdminCapstoneRow } from '@/components/admin/AdminProjectsClient';
import { requireAdminPageContext } from '@/lib/admin/loadAdminPageData';
import { DEFAULT_CAPSTONE_BRIEFS } from '@/modules/placement/catalog';

export const dynamic = 'force-dynamic';

export default async function AdminProjectsPage() {
  const ctx = await requireAdminPageContext();
  const dbBriefs = ctx.adminDb
    ? (
        await ctx.adminDb
          .from('capstone_briefs')
          .select('*')
          .order('created_at', { ascending: false })
      ).data
    : null;

  const briefs: AdminCapstoneRow[] =
    dbBriefs && dbBriefs.length > 0
      ? dbBriefs.map((b: Record<string, unknown>) => ({
          id: String(b.id),
          slug: b.slug ? String(b.slug) : undefined,
          title: String(b.title),
          target_role: String(b.target_role),
          difficulty: String(b.difficulty ?? 'Intermediate'),
          estimated_hours: Number(b.estimated_hours ?? 25),
          requires_live_url: typeof b.requires_live_url === 'boolean' ? b.requires_live_url : true,
          tech_stack: Array.isArray(b.tech_stack) ? b.tech_stack.map(String) : [],
          summary: String(b.summary),
          specs_md: String(b.specs_md ?? b.requirements_md ?? ''),
          requirements_md: String(b.requirements_md ?? ''),
          checklist_items: Array.isArray(b.checklist_items)
            ? b.checklist_items.map((x: unknown) =>
                x && typeof x === 'object' && 'label' in x
                  ? String((x as { label: unknown }).label)
                  : String(x)
              )
            : [],
          is_active: Boolean(b.is_active),
        }))
      : DEFAULT_CAPSTONE_BRIEFS.map((b) => ({
          ...b,
          checklist_items: b.checklist_items.map((c) => c.label),
          is_active: true,
        }));

  return <AdminProjectsClient initialBriefs={briefs} />;
}
