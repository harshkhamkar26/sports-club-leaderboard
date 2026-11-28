import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { OFFICIAL_EVENTS } from '@/lib/eventsData';

export default function AboutOurEventsSection({
  className = '',
}: {
  className?: string;
}) {
  return (
    <section className={`w-full ${className}`}>
      {/* Section Header */}
      <div className="text-center mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-4">
          <span className="material-symbols-outlined text-sm">stadium</span>
          Championship Spotlight
        </div>
        <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-black uppercase text-white tracking-tight">
          About Our Events
        </h2>
        <p className="mt-3 font-sans text-sm sm:text-base text-white/60 max-w-2xl mx-auto leading-relaxed">
          Explore the official competitive calendar of Universal AI University. Every tournament awards points toward the 2026–2027 Sports Person of the Year leaderboard.
        </p>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-7xl mx-auto">
        {OFFICIAL_EVENTS.map((event, idx) => {
          const isCarnival = Boolean(event.subEvents && event.subEvents.length > 0);

          return (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.15 }}
              className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c1220]/95 via-[#080d17]/95 to-black/95 p-6 sm:p-8 flex flex-col justify-between shadow-2xl backdrop-blur-xl group hover:border-[#D4AF37]/40 transition-all duration-300"
            >
              {/* Top Accent Line */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#D4AF37]/50 to-transparent" />

              <div>
                {/* Event Tag & Status */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    <span className="p-2 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center">
                      <span className="material-symbols-outlined text-xl">
                        {event.icon}
                      </span>
                    </span>
                    <div>
                      <span className="font-sans text-[11px] font-bold uppercase tracking-widest text-[#D4AF37] block">
                        {isCarnival ? 'Multi-Sport Festival' : 'Official Championship'}
                      </span>
                      <span className="font-sans text-xs text-white/50">
                        {event.sport}
                      </span>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    CONCLUDED
                  </span>
                </div>

                {/* Event Title */}
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-white tracking-wide group-hover:text-[#D4AF37] transition-colors">
                  {event.title}
                </h3>
                <p className="font-sans text-xs sm:text-sm font-semibold text-[#D4AF37]/80 mt-1 mb-3">
                  {event.tagline}
                </p>

                {/* Engaging 2-3 line summary */}
                <p className="font-sans text-sm text-white/70 leading-relaxed mb-6">
                  {event.summary}
                </p>

                {/* Carnival Sub-Events Section */}
                {isCarnival && event.subEvents && (
                  <div className="mb-6 space-y-3 pt-4 border-t border-white/10">
                    <div className="flex items-center justify-between">
                      <span className="font-sans text-xs font-bold uppercase tracking-wider text-white/80">
                        3 Championship Sub-Events
                      </span>
                      <span className="text-[11px] text-[#D4AF37] font-semibold">
                        Points Awarded Separately
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {event.subEvents.map((sub) => (
                        <div
                          key={sub.id}
                          className="rounded-xl border border-white/10 bg-white/[0.03] p-3 flex flex-col justify-between hover:border-[#D4AF37]/30 transition-colors"
                        >
                          <div>
                            <div className="flex items-center gap-1.5 text-[#D4AF37] mb-1">
                              <span className="material-symbols-outlined text-sm">
                                {sub.icon}
                              </span>
                              <span className="font-sans text-[11px] font-black uppercase tracking-wide truncate">
                                {sub.sport}
                              </span>
                            </div>
                            <p className="font-sans text-[11px] text-white/60 line-clamp-2">
                              {sub.summary}
                            </p>
                          </div>
                          <span className="mt-2 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full inline-block text-center border border-emerald-500/20">
                            1st = 5 PTS • 2nd = 3 PTS
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Event Highlights & Points Rule */}
                <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs">
                  <span className="font-sans text-white/50 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm text-[#D4AF37]">
                      award_star
                    </span>
                    <strong className="text-white">Scoring Scheme:</strong>{' '}
                    {event.pointsScheme}
                  </span>
                  <span className="font-sans text-[#D4AF37] font-bold shrink-0">
                    {event.date}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                <span className="font-sans text-xs text-white/40 flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">
                    location_on
                  </span>
                  {event.venue}
                </span>

                <Link
                  href="/leaderboard#results"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#D4AF37] text-black font-sans text-xs font-black uppercase tracking-wider hover:bg-[#FFF2B2] transition-colors"
                >
                  <span>View Event Results</span>
                  <span className="material-symbols-outlined text-sm">
                    arrow_forward
                  </span>
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
