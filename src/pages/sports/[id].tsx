import React from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import Reveal from '@/components/cinema/Reveal';
import { getSchoolsDrillDownSummary, EventDetailSummary, SportCatalogItem } from '@/lib/tournamentEngine';
import { readSportsCatalogLive, readEventRecordsLive } from '@/lib/dataStore';

export async function getServerSideProps(context: any) {
  const sportId = String(context.params?.id || '').toLowerCase();
  const sports = readSportsCatalogLive();
  const events = readEventRecordsLive();
  const summary = getSchoolsDrillDownSummary(sports, events);

  const sport = sports.find((s) => s.id.toLowerCase() === sportId || s.slug.toLowerCase() === sportId);
  if (!sport) {
    return { notFound: true };
  }

  const allEvents = summary.schools[0]?.sports.find((sp) => sp.sport.id === sport.id)?.events || [];
  const menEvents = allEvents.filter((e) => e.category === 'MEN');
  const womenEvents = allEvents.filter((e) => e.category === 'WOMEN');

  return {
    props: {
      sport: JSON.parse(JSON.stringify(sport)),
      menEvents: JSON.parse(JSON.stringify(menEvents)),
      womenEvents: JSON.parse(JSON.stringify(womenEvents)),
    },
  };
}

export default function SportDetail({
  sport,
  menEvents,
  womenEvents,
}: {
  sport: SportCatalogItem;
  menEvents: EventDetailSummary[];
  womenEvents: EventDetailSummary[];
}) {
  return (
    <Layout title={`${sport.name} — Men & Women Events | UAI Sports`}>
      <CinematicBackground tone="arena" />

      <div className="relative z-10 w-full min-h-screen pt-32 pb-24 px-5 md:px-10">
        <div className="mx-auto max-w-[1300px]">
          <Reveal className="text-center mb-12">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.4em] text-[var(--accent-gold)] mb-3">
              Discipline Overview
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-black uppercase text-[var(--text-primary)] tracking-tight">
              <span className="mr-3 material-symbols-outlined align-middle text-[var(--accent-gold)]">
                {sport.icon}
              </span>
              {sport.name}
            </h1>
            <p className="mt-3 font-sans text-sm text-[var(--text-secondary)] max-w-2xl mx-auto">
              {sport.description}
            </p>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[
              { title: "Men's Division Events", events: menEvents, accent: 'var(--accent-blue)' },
              { title: "Women's Division Events", events: womenEvents, accent: 'var(--accent-gold)' },
            ].map((group) => (
              <div
                key={group.title}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4"
              >
                <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]" style={{ color: group.accent }}>
                  {group.title} ({group.events.length})
                </h2>

                {group.events.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">No events recorded yet in this division.</p>
                ) : (
                  group.events.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-lg font-bold uppercase text-[var(--text-primary)]">
                          {ev.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded bg-[var(--bg-raised)] text-[10px] font-bold uppercase text-[var(--text-secondary)]">
                          {ev.status}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)]">
                        {ev.date} • {ev.venue} • {ev.totalParticipantsCount} participants
                      </p>
                      {ev.results.length > 0 && (
                        <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                          {ev.results.map((r, i) => (
                            <div key={i} className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-[var(--text-secondary)]">
                                {r.position === 1 ? '🥇' : r.position === 2 ? '🥈' : r.position === 3 ? '🥉' : '4th'}{' '}
                                {r.winners.map((w) => w.name).join(' & ')}
                              </span>
                              <span className="font-mono text-[var(--accent-gold)]">{r.schoolCode}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              href="/schools"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold)] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[var(--on-accent)]"
            >
              <span>Inspect in Schools Hub</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
