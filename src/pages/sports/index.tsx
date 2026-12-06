import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import TornPaperSportsBackdrop from '@/components/events/TornPaperSportsBackdrop';
import Reveal from '@/components/cinema/Reveal';
import SportsDirectoryGrid from '@/components/sports/SportsDirectoryGrid';
import { getAllSportsOverview, SportOverviewCard } from '@/lib/tournamentEngine';
import { readEventRecordsLive, readSportsCatalogLive } from '@/lib/dataStore';

export async function getServerSideProps() {
  try {
    const sports = readSportsCatalogLive();
    const events = readEventRecordsLive();
    const sportsOverview = getAllSportsOverview(sports, events);
    return {
      props: {
        sportsOverview: JSON.parse(JSON.stringify(sportsOverview)),
      },
    };
  } catch (error) {
    console.error('Failed to load sports directory:', error);
    return {
      props: {
        sportsOverview: getAllSportsOverview(),
      },
    };
  }
}

export default function SportsDirectory({
  sportsOverview,
}: {
  sportsOverview: SportOverviewCard[];
}) {
  return (
    <Layout title="Campus Sports Directory — UAi Sports Club">
      <Head>
        <meta
          name="description"
          content="Explore all official university sports at Universal AI University — match highlights, basic rules, student reels, and Men's & Women's champions."
        />
      </Head>

      <TornPaperSportsBackdrop />

      <div className="relative z-10 w-full min-h-screen pt-28 sm:pt-32 pb-24 px-4 sm:px-6 md:px-10 pointer-events-none">
        <div className="max-w-[1180px] mx-auto pointer-events-auto">
          <Reveal className="text-center mb-10">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.45em] text-[var(--accent-gold)] mb-3">
              <span className="normal-case">UAi</span> Sports Club Disciplines
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-black uppercase text-[var(--text-primary)] tracking-tight">
              University Sports Hub
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mx-auto">
              Every sport played on campus with dedicated highlight reels, student gameplay clips, rules, and verified Men&apos;s &amp; Women&apos;s athletes.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/events"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-2.5 text-xs font-black uppercase tracking-wider text-[var(--on-accent)]"
              >
                <span className="material-symbols-outlined text-sm">emoji_events</span>
                Switch to Tournaments Held (Events)
              </Link>
            </div>
          </Reveal>

          <SportsDirectoryGrid sports={sportsOverview} />
        </div>
      </div>
    </Layout>
  );
}
