'use client';

import { Moon, Sun } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface ThemeToggleProps {
  className?: string;
  showLabel?: boolean;
}

export function ThemeToggle({ className = '', showLabel = false }: ThemeToggleProps) {
  const { toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      title="Switch between light and dark theme"
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-white/20 dark:hover:bg-white/10 dark:hover:text-white ${className}`}
    >
      <Sun className="hidden h-3.5 w-3.5 text-amber-400 dark:block" />
      <Moon className="block h-3.5 w-3.5 text-indigo-600 dark:hidden" />
      {showLabel && (
        <>
          <span className="hidden dark:inline">Light</span>
          <span className="inline dark:hidden">Dark</span>
        </>
      )}
    </button>
  );
}
