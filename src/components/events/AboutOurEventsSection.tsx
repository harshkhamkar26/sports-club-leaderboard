import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { getMainEventsRollup } from '@/lib/tournamentEngine';

export default function AboutOurEventsSection({ className = '' }: { className?: string }) {
  const mainEvents = getMainEventsRollup();

  return (
    <section className={`w-full ${className}`}>
      <div className="text-center mb-12 sm:mb-16">
        <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[var(--accent-gold)] mb-4">
          <span className="material-symbols-outlined text-sm">stadium</span>
          Championship Spotlight
        </div>
        <h2 className="font-display text-3xl sm:text-5xl md:text-6xl font-black uppercase text-[var(--text-primary)] tracking-tight">
          About Our Events
        </h2>
        <p className="mt-3 font-sans text-sm sm:text-base text-[var(--text-secondary)] max-w-2xl mx-auto leading-relaxed">
          Official Men&apos;s and Women&apos;s sports calendar for Universal AI University. Scoring scale:{' '}
          <strong className="text-[var(--medal-gold)]">1st = 10 PTS</strong>,{' '}
          <strong className="text-[var(--medal-silver)]">2nd = 7 PTS</strong>,{' '}
          <strong className="text-[var(--medal-bronze)]">3rd = 5 PTS</strong>,{' '}
          <strong className="text-[var(--accent-blue)]">4th = 3 PTS</strong>, and{' '}
          <strong className="text-[var(--status-success)]">Participation = 1 PT</strong>.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-5xl mx-auto">
        {mainEvents.map((event, idx) => (
          <motion.div
            key={event.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, delay: idx * 0.1 }}
            className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-7 flex flex-col justify-between shadow-xl hover:border-[var(--accent-gold-border)] transition-all"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2.5">
                  <span className="p-2.5 rounded-xl bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] text-[var(--accent-gold)] flex items-center justify-center">
                    <span className="material-symbols-outlined text-xl">{event.icon}</span>
                  </span>
                  <div>
                    <span className="font-sans text-[10px] font-bold uppercase tracking-widest text-[var(--accent-gold)] block">
                      Championship Festival
                    </span>
                    <span className="font-sans text-xs text-[var(--text-muted)]">{event.sport}</span>
                  </div>
                </div>
              </div>

              <h3 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]">
                {event.name}
              </h3>
              <p className="font-sans text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed my-3">
                {event.summary}
              </p>

              <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs font-mono">
                <span className="text-[var(--text-muted)]">{event.subEvents.length} Category Events</span>
                <span className="text-[var(--accent-gold)] font-bold">
                  {event.totalParticipants} Athletes
                </span>
              </div>
            </div>

            <Link
              href="/schools"
              className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] hover:bg-[var(--bg-raised)] py-2.5 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]"
            >
              <span>Inspect in Schools Hub</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
