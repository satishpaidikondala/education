import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import { Providers } from './providers';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://codeverse.dev';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'CodeVerse — Placement-Ready Engineer in 12 Weeks',
    template: '%s | CodeVerse',
  },
  description:
    '12-week Track 01 DSA Mastery (240 problems), Core CS sandboxes, Capstone Self-Verification, and Placement Readiness Platform.',
  openGraph: {
    type: 'website',
    siteName: 'CodeVerse',
    title: 'CodeVerse — Placement-Ready Engineer in 12 Weeks',
    description:
      'Self-paced campus & off-campus placement readiness across 240 DSA problems, Core CS sandboxes, verified capstones, and placement mocks.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CodeVerse — Placement-Ready Engineer in 12 Weeks',
    description:
      'Structured 12-week DSA mastery, Core CS sandboxes, GitHub capstone verification, and placement mocks.',
  },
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
