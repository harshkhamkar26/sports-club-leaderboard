import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { SportOverviewCard } from '@/lib/tournamentEngine';

interface SportsDirectoryGridProps {
  sports: SportOverviewCard[];
}

export default function SportsDirectoryGrid({ sports }: SportsDirectoryGridProps) {
  const [filterType, setFilterType] = useState<'ALL' | 'ACTIVE_EVENTS' | 'TEAM' | 'INDIVIDUAL'>('ALL');
  const [search, setSearch] = useState('');

  const filteredSports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sports.filter((item) => {
      if (filterType === 'ACTIVE_EVENTS' && item.totalParticipants === 0) return false;
      if (filterType === 'TEAM' && !item.sport.isTeamSport) return false;
      if (filterType === 'INDIVIDUAL' && item.sport.isTeamSport) return false;
      if (
        q &&
        !item.sport.name.toLowerCase().includes(q) &&
        !item.sport.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [sports, filterType, search]);

  return (
    <section className="w-full space-y-8">
      {/* Header & Controls */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[var(--accent-gold)] mb-1">
            <span className="material-symbols-outlined text-sm">sports_handball</span>
            Campus Disciplines ({sports.length} University Sports)
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-black uppercase text-[var(--text-primary)] tracking-tight">
            Sports Played at <span className="normal-case">UAi</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
            Hover any sport card for quick rules preview &bull; Click to view Match Highlights, Student Reels, Basic Rules, and Men&apos;s &amp; Women&apos;s Sport Champions.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <input
            type="text"
            placeholder="Search a sport..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)]"
          />
          <div className="inline-flex flex-wrap rounded-xl bg-[var(--bg-raised)] p-1 border border-[var(--border-subtle)] gap-1">
            {(
              [
                { id: 'ALL', label: `All (${sports.length})` },
                { id: 'ACTIVE_EVENTS', label: 'Results Live' },
                { id: 'TEAM', label: 'Team' },
                { id: 'INDIVIDUAL', label: 'Individual' },
              ] as const
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilterType(btn.id)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                  filterType === btn.id
                    ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      {filteredSports.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center text-sm text-[var(--text-muted)]">
          No campus sports matched your filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredSports.map((card, idx) => {
            const bgImage = card.sport.image || `/images/sports/${card.sport.slug}.jpg`;
            const hasActivity = card.totalParticipants > 0;
            return (
              <motion.div
                key={card.sport.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.3) }}
              >
                <Link
                  href={`/sports/${card.sport.slug}`}
                  className="group relative flex flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-lg hover:border-[var(--accent-gold-border)] hover:-translate-y-1 transition-all duration-300 h-full"
                >
                  {/* Visual Background Hero with Hover Description Overlay */}
                  <div className="relative h-56 w-full overflow-hidden">
                    <img
                      src={bgImage}
                      alt={`${card.sport.name} at Universal AI University`}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                      loading="lazy"
                    />
                    {/* Always-readable bottom gradient + Hover description reveal */}
                    <div
                      className="absolute inset-0 transition-opacity duration-300"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(14,20,36,0.22) 0%, rgba(14,20,36,0.65) 55%, rgba(14,20,36,0.92) 100%)',
                      }}
                    />

                    {/* Top Pills */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#141B2D]/80 backdrop-blur-md border border-[#DDE5F4]/20 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#DDE5F4]">
                        <span className="material-symbols-outlined text-xs text-[#E3C572]">
                          {card.sport.icon}
                        </span>
                        {card.sport.isTeamSport ? 'Team Sport' : 'Individual / Racket'}
                      </span>

                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider backdrop-blur-md border ${
                          hasActivity
                            ? 'bg-[#047857]/85 text-[#F8FAFC] border-[#6AD4A8]/40'
                            : 'bg-[#1E2740]/85 text-[#B4C0D8] border-[#DDE5F4]/20'
                        }`}
                      >
                        {hasActivity ? `${card.totalParticipants} Played` : 'Season Open'}
                      </span>
                    </div>

                    {/* Title + Hover Brief Description Reveal */}
                    <div className="absolute bottom-3.5 left-4 right-4 z-10">
                      <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-[#F8FAFC] drop-shadow-md">
                        {card.sport.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#DDE5F4]/95 leading-relaxed max-h-0 opacity-0 group-hover:max-h-20 group-hover:opacity-100 transition-all duration-300 overflow-hidden">
                        {card.sport.description}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-[#B4C0D8] group-hover:hidden truncate">
                        Hover for description &bull; Click for Highlights, Rules &amp; Champions
                      </p>
                    </div>
                  </div>

                  {/* Card Body: Participation Breakdown + Baadshah / Queen Preview */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="grid grid-cols-3 gap-2 text-center rounded-2xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] py-2.5 px-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Events
                        </p>
                        <p className="text-base font-black text-[var(--text-primary)] tabular-nums">
                          {card.eventsCount}
                        </p>
                      </div>
                      <div className="border-x border-[var(--border-subtle)]">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Men / Women
                        </p>
                        <p className="text-base font-black text-[var(--accent-blue)] tabular-nums">
                          {card.menParticipants} / {card.womenParticipants}
                        </p>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                          Medals
                        </p>
                        <p className="text-base font-black text-[var(--accent-gold)] tabular-nums">
                          {card.totalMedals}
                        </p>
                      </div>
                    </div>

                    {/* Separate Men & Women Sport Leaders Preview */}
                    <div className="space-y-2 text-xs">
                      {card.menLeader || card.womenLeader ? (
                        <>
                          {card.menLeader && (
                            <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--accent-blue-tint)] border border-[var(--accent-blue-border)] px-3 py-2">
                              <div className="min-w-0">
                                <span className="block text-[10px] font-black uppercase tracking-wider text-[var(--accent-blue)]">
                                  Men&apos;s Champion
                                </span>
                                <span className="font-bold text-[var(--text-primary)] truncate block">
                                  {card.menLeader.name}
                                </span>
                              </div>
                              <span className="font-black text-[var(--accent-blue)] shrink-0 tabular-nums">
                                {card.menLeader.sportPoints} pts
                              </span>
                            </div>
                          )}
                          {card.womenLeader && (
                            <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] px-3 py-2">
                              <div className="min-w-0">
                                <span className="block text-[10px] font-black uppercase tracking-wider text-[var(--accent-gold)]">
                                  Women&apos;s Champion
                                </span>
                                <span className="font-bold text-[var(--text-primary)] truncate block">
                                  {card.womenLeader.name}
                                </span>
                              </div>
                              <span className="font-black text-[var(--accent-gold)] shrink-0 tabular-nums">
                                {card.womenLeader.sportPoints} pts
                              </span>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] px-3 py-2.5 text-[11px] text-[var(--text-secondary)]">
                          0 tournament results logged yet — click to view <strong>Rules</strong>, upload <strong>Highlights</strong> &amp; track upcoming draws.
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-black uppercase tracking-wider text-[var(--accent-gold)]">
                      <span>Explore {card.sport.name} Hub</span>
                      <span className="material-symbols-outlined text-base group-hover:translate-x-1 transition-transform">
                        arrow_forward
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </section>
  );
}
