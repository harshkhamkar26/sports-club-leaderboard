import React from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import Reveal from '@/components/cinema/Reveal';

export default function Custom404() {
  return (
    <Layout
      title="404 - Page Not Found | Universal AI University"
      description="The page you are looking for does not exist on the UAi Sports Sporty platform."
    >
      <CinematicBackground tone="arena" />

      <div className="relative z-10 w-full min-h-screen flex items-center justify-center px-5">
        <Reveal className="text-center">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] mb-8">
            <span className="material-symbols-outlined text-5xl text-[var(--text-muted)]">sports_score</span>
          </div>

          <h1 className="font-display text-6xl md:text-8xl font-black uppercase text-[var(--text-primary)] tracking-tight mb-4">
            404
          </h1>

          <p className="font-sans text-xl text-[var(--text-secondary)] mb-10 max-w-md mx-auto">
            Out of bounds! The page you&apos;re looking for doesn&apos;t exist or has been moved.
          </p>

          <Link
            href="/sporty"
            className="inline-flex items-center gap-2 bg-[var(--accent-gold)] text-[var(--on-accent)] font-sans text-sm font-bold uppercase tracking-widest px-8 py-4 rounded-full hover:bg-[var(--accent-gold-hover)] transition-colors"
          >
            <span className="material-symbols-outlined text-xl">arrow_back</span>
            Return to Sporty Home
          </Link>
        </Reveal>
      </div>
    </Layout>
  );
}
