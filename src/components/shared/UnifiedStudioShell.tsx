'use client';

import type { ReactNode } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { useStudioKeyboard } from '@/hooks/useStudioKeyboard';

export interface StudioNavItem<T extends string = string> {
  id: T;
  label: string;
  icon: LucideIcon;
}

interface UnifiedStudioShellProps<T extends string = string> {
  dialogLabel: string;
  backLabel: string;
  onBack: () => void;
  title: string;
  leadingBadge?: ReactNode;
  badges?: ReactNode;
  hasPrev?: boolean;
  hasNext?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  prevAriaLabel?: string;
  nextAriaLabel?: string;
  headerActions?: ReactNode;
  navItems?: ReadonlyArray<StudioNavItem<T>>;
  activeNav?: T;
  onSelectNav?: (id: T) => void;
  navLayout?: 'sidebar' | 'header-tabs';
  escapeEnabled?: boolean;
  mainClassName?: string;
  children: ReactNode;
}

export function UnifiedStudioShell<T extends string = string>({
  dialogLabel,
  backLabel,
  onBack,
  title,
  leadingBadge,
  badges,
  hasPrev = false,
  hasNext = false,
  onPrev,
  onNext,
  prevAriaLabel = 'Previous item',
  nextAriaLabel = 'Next item',
  headerActions,
  navItems,
  activeNav,
  onSelectNav,
  navLayout = 'sidebar',
  escapeEnabled = true,
  mainClassName = 'min-h-0 flex-1 overflow-y-auto',
  children,
}: UnifiedStudioShellProps<T>) {
  useStudioKeyboard({ enabled: escapeEnabled, onClose: onBack });

  const showPrevNext = Boolean(onPrev || onNext);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={dialogLabel}
      className="fixed inset-0 z-50 flex h-screen w-screen flex-col bg-[#F8FAFC] text-slate-900 dark:bg-[#090D16] dark:text-slate-100"
    >
      {/* Unified Top Control Bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-2.5 sm:px-5 dark:border-white/10 dark:bg-[#0F1624]">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{backLabel}</span>
            <span className="sm:hidden">Back</span>
          </button>

          {showPrevNext && (
            <div className="flex shrink-0 items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-white/10 dark:bg-white/5">
              <button
                type="button"
                disabled={!hasPrev}
                onClick={onPrev}
                aria-label={prevAriaLabel}
                title={prevAriaLabel}
                className="rounded-lg p-1.5 text-slate-700 transition hover:bg-white hover:text-slate-900 disabled:opacity-35 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={!hasNext}
                onClick={onNext}
                aria-label={nextAriaLabel}
                title={nextAriaLabel}
                className="rounded-lg p-1.5 text-slate-700 transition hover:bg-white hover:text-slate-900 disabled:opacity-35 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex min-w-0 flex-wrap items-center gap-2">
            {leadingBadge}
            <h2 className="truncate text-xs font-bold text-slate-900 sm:text-sm dark:text-white">
              {title}
            </h2>
            {badges}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {navLayout === 'header-tabs' && navItems && onSelectNav && (
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-white/10 dark:bg-white/5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectNav(item.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-blue-600 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {headerActions}
        </div>
      </header>

      {/* Studio Body: Optional Vertical Rail + Scrollable Arena Pane */}
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {navLayout === 'sidebar' && navItems && onSelectNav && (
          <aside className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white p-2.5 md:w-52 md:flex-col md:border-r md:border-b-0 dark:border-white/10 dark:bg-[#0F1624]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav(item.id)}
                  className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-500/15 dark:text-blue-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 ${
                      active
                        ? 'text-blue-600 dark:text-blue-400'
                        : 'text-slate-400 dark:text-slate-500'
                    }`}
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </aside>
        )}

        <main className={mainClassName}>{children}</main>
      </div>
    </div>
  );
}
