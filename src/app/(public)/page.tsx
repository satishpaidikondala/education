import type { Metadata } from 'next';
import { Footer } from '@/components/landing/Footer';
import { Hero } from '@/components/landing/Hero';
import { Navbar } from '@/components/landing/Navbar';
import { PlatformPreview } from '@/components/landing/PlatformPreview';
import { RoadmapCarousel } from '@/components/landing/RoadmapCarousel';
import { SuccessStories } from '@/components/landing/SuccessStories';

export const metadata: Metadata = {
  title: 'CodeVerse — Placement-Ready Engineer in 12 Weeks',
  description:
    'Built for final-year engineering & degree students: 240 curated DSA problems, 5-check GitHub capstone audits, 75-minute locked placement mocks, and milestone-gated hiring access.',
  alternates: {
    canonical: '/',
  },
};

export default function LandingPage() {
  return (
    <div className="cv-landing min-h-screen bg-[#F8FAFC] text-slate-900 transition-colors duration-200 selection:bg-indigo-500/20 selection:text-indigo-900 dark:bg-[#090D16] dark:text-slate-100 dark:selection:bg-indigo-500/30 dark:selection:text-indigo-200">
      <Navbar />
      <main>
        <Hero />
        <RoadmapCarousel />
        <PlatformPreview />
        <SuccessStories />
      </main>
      <Footer />
    </div>
  );
}
