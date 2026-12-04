import React from 'react';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';

export default function TermsOfService() {
  return (
    <Layout title="Terms of Service | Universal AI University Sports">
      <CinematicBackground tone="ops" />
      <div className="relative z-10 w-full min-h-screen pt-28 sm:pt-32 pb-20 sm:pb-24 px-4 sm:px-5">
        <div className="max-w-3xl mx-auto bg-[var(--bg-card)] p-5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl border border-[var(--border-subtle)] space-y-4 text-[var(--text-secondary)]">
          <h1 className="font-display text-3xl font-black uppercase tracking-widest text-[var(--accent-gold)]">
            Terms of Service
          </h1>
          <p className="text-xs text-[var(--text-muted)]">Last updated: December 2026</p>

          <p>
            Welcome to the Universal AI University Sports Club (Sporty) platform. By accessing our website, you agree to be bound by these Terms of Service.
          </p>

          <h2 className="font-display text-xl font-bold text-[var(--text-primary)] pt-2">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the platform, you agree to be bound by these Terms.
          </p>

          <h2 className="font-display text-xl font-bold text-[var(--text-primary)] pt-2">2. Accuracy of Standings &amp; Medals</h2>
          <p>
            Men&apos;s and Women&apos;s division standings, school medal tallies, and participation figures are computed from verified event records and maintained by the UAI Sports Committee.
          </p>
        </div>
      </div>
    </Layout>
  );
}
