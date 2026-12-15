import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'CodeVerse — Placement-Ready Engineer in 12 Weeks',
  description:
    '12-week Track 01 DSA Mastery, Capstone Self-Verification, and Placement Readiness Platform.',
};

const THEME_INIT_SCRIPT = `(function(){try{var k='codeverse-theme';var s=localStorage.getItem(k);var t=(s==='light'||s==='dark')?s:'dark';var r=document.documentElement;r.classList.toggle('dark',t==='dark');r.dataset.theme=t;r.style.colorScheme=t;}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[#F8FAFC] text-slate-900 antialiased selection:bg-blue-100 selection:text-blue-900 dark:bg-[#090D16] dark:text-slate-100 dark:selection:bg-indigo-500/30 dark:selection:text-indigo-200">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
