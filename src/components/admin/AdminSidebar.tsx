'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Briefcase,
  Code2,
  Database,
  FolderGit2,
  LayoutDashboard,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { SignOutButton } from '@/components/auth/SignOutButton';
import { ThemeToggle } from '@/components/theme/ThemeToggle';

const ADMIN_NAV = [
  { href: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/curriculum', label: 'Curriculum', icon: Code2 },
  { href: '/admin/curriculum/core-cs', label: 'Core CS CMS', icon: Database },
  { href: '/admin/curriculum/role-tracks', label: 'Role Tracks CMS', icon: FolderGit2 },
  { href: '/admin/projects', label: 'Projects', icon: FolderGit2 },
  { href: '/admin/jobs', label: 'Jobs & Mocks', icon: Briefcase },
] as const;

export function AdminSidebar({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <div className="flex min-h-screen flex-col md:flex-row">
        <aside className="flex shrink-0 flex-col justify-between border-b border-slate-200 bg-white p-4 md:w-60 md:border-b-0 md:border-r">
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 md:border-b md:border-slate-100">
              <Link href="/admin/dashboard" prefetch={false} className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-2xs">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Admin Console</div>
                  <span className="inline-block rounded bg-indigo-50 px-1.5 py-0.2 text-[10px] font-semibold text-indigo-700">
                    Operator RBAC
                  </span>
                </div>
              </Link>
              <ThemeToggle />
            </div>

            <nav className="mt-3 flex gap-1 overflow-x-auto md:mt-4 md:flex-col md:space-y-1">
              {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
                const active = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <Link
                    key={href}
                    href={href}
                    prefetch={false}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="mt-4 hidden border-t border-slate-100 pt-4 md:block">
            <SignOutButton className="w-full justify-center" />
          </div>
        </aside>

        <main className="min-w-0 flex-1 p-5 md:p-7">{children}</main>
      </div>
    </div>
  );
}
