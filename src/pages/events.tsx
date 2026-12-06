import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import Layout from '@/components/Layout';
import TornPaperSportsBackdrop from '@/components/events/TornPaperSportsBackdrop';
import Reveal from '@/components/cinema/Reveal';
import AboutOurEventsSection from '@/components/events/AboutOurEventsSection';
import EventResultsBlock from '@/components/events/EventResultsBlock';
import SportsDirectoryGrid from '@/components/sports/SportsDirectoryGrid';
import { getAllSportsOverview, SportOverviewCard } from '@/lib/tournamentEngine';
import { readEventRecordsLive, readSportsCatalogLive } from '@/lib/dataStore';

export async function getServerSideProps(context: any) {
  const initialTab = context.query?.tab === 'sports' ? 'sports' : 'events';
  try {
    const sports = readSportsCatalogLive();
    const events = readEventRecordsLive();
    const sportsOverview = getAllSportsOverview(sports, events);
    return {
      props: {
        initialTab,
        sportsOverview: JSON.parse(JSON.stringify(sportsOverview)),
      },
    };
  } catch (error) {
    console.error('Failed to load events & sports:', error);
    return {
      props: {
        initialTab,
        sportsOverview: getAllSportsOverview(),
      },
    };
  }
}

export default function EventsAndSportsPage({
  initialTab = 'events',
  sportsOverview,
}: {
  initialTab?: 'events' | 'sports';
  sportsOverview: SportOverviewCard[];
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'events' | 'sports'>(initialTab);

  const switchTab = (next: 'events' | 'sports') => {
    setActiveTab(next);
    router.replace(next === 'sports' ? '/events?tab=sports' : '/events', undefined, {
      shallow: true,
    });
  };

  return (
    <Layout title="Events & Sports Directory — UAi Sports Club">
      <Head>
        <meta
          name="description"
          content="Explore all campus tournaments held (Events) and all 16 official university sports disciplines (Sports) at Universal AI University."
        />
      </Head>

      <TornPaperSportsBackdrop />

      <div className="relative z-10 w-full min-h-screen pt-28 sm:pt-32 pb-24 px-4 sm:px-6 md:px-10 pointer-events-none">
        <div className="max-w-[1180px] mx-auto pointer-events-auto">
          <Reveal className="text-center mb-10 sm:mb-12">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.45em] text-[var(--accent-gold)] mb-3">
              <span className="normal-case">UAi</span> Sports Competition OS
            </p>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase text-[var(--text-primary)] tracking-tight">
              Events &amp; Sports
            </h1>
            <p className="mt-4 font-sans text-xs sm:text-sm font-light text-[var(--text-secondary)] tracking-wider max-w-2xl mx-auto">
              Switch between <strong>Tournaments Held (Events)</strong> and the <strong>{sportsOverview.length} Official University Sports</strong> with match highlights, rules, student videos &amp; sport champions.
            </p>

            {/* Primary Two-Way Bifurcation Toggle: Events vs Sports */}
            <div className="mt-8 inline-flex flex-wrap items-center justify-center rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-1.5 shadow-xl gap-1.5">
              <button
                type="button"
                onClick={() => switchTab('events')}
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs sm:text-sm font-black uppercase tracking-wider transition-all ${
                  activeTab === 'events'
                    ? 'bg-[var(--accent-gold)] text-[var(--on-accent)] shadow-md'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="material-symbols-outlined text-lg">emoji_events</span>
                <span>Events (Tournaments Held)</span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('sports')}
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 text-xs sm:text-sm font-black uppercase tracking-wider transition-all ${
                  activeTab === 'sports'
                    ? 'bg-[var(--accent-blue)] text-[var(--on-accent)] shadow-md'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="material-symbols-outlined text-lg">sports_cricket</span>
                <span>Sports ({sportsOverview.length} Disciplines)</span>
              </button>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-gold-border)] hover:text-[var(--accent-gold)] transition-all"
              >
                <span className="material-symbols-outlined text-sm">leaderboard</span>
                <span>Men&apos;s &amp; Women&apos;s Standings</span>
              </Link>
              <Link
                href="/schools"
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-5 py-2 font-sans text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] hover:border-[var(--accent-gold-border)] hover:text-[var(--accent-gold)] transition-all"
              >
                <span className="material-symbols-outlined text-sm">school</span>
                <span>Schools Drill-Down</span>
              </Link>
            </div>
          </Reveal>

          {activeTab === 'events' ? (
            <>
              <AboutOurEventsSection className="mb-20" />
              <div id="results" className="scroll-mt-32">
                <EventResultsBlock />
              </div>
            </>
          ) : (
            <SportsDirectoryGrid sports={sportsOverview} />
          )}
        </div>
      </div>
    </Layout>
  );
}
