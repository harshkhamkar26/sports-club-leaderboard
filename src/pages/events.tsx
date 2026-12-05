import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import Reveal from '@/components/cinema/Reveal';
import AboutOurEventsSection from '@/components/events/AboutOurEventsSection';
import EventResultsBlock from '@/components/events/EventResultsBlock';

export default function EventsPage() {
  return (
    <Layout title="Championship Events & Results — UAi Sports Club">
      <Head>
        <meta
          name="description"
          content="Official Men's and Women's championship events, results, and tournament draws for Universal AI University Sports Club 2026–2027 season."
        />
      </Head>

      <CinematicBackground tone="arena" />

      <div className="relative z-10 w-full min-h-screen pt-28 sm:pt-32 pb-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-[1400px] mx-auto">
          <Reveal className="text-center mb-16">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.5em] text-[var(--accent-gold)] mb-3">
              <span className="normal-case">UAi</span> Sports Competition OS
            </p>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase text-[var(--text-primary)] tracking-tight">
              Events &amp; Championship Draws
            </h1>
            <p className="mt-4 font-sans text-xs sm:text-sm font-light text-[var(--text-secondary)] tracking-wider max-w-2xl mx-auto">
              Official tournament records across all campus sports in separate Men&apos;s and Women&apos;s divisions.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-[var(--on-accent)] transition-all"
              >
                <span>Men&apos;s &amp; Women&apos;s Standings</span>
                <span className="material-symbols-outlined text-sm">leaderboard</span>
              </Link>
              <Link
                href="/schools"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-gold-border)] hover:text-[var(--accent-gold)] transition-all"
              >
                <span>Schools &amp; Participation Drill-Down</span>
                <span className="material-symbols-outlined text-sm">school</span>
              </Link>
            </div>
          </Reveal>

          <AboutOurEventsSection className="mb-20" />

          <div id="results" className="scroll-mt-32">
            <EventResultsBlock />
          </div>
        </div>
      </div>
    </Layout>
  );
}
