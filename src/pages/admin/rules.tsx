import React from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';
import { SCORING_CONFIG, TIE_BREAK_RULE_TEXT } from '@/lib/tournamentEngine';

export default function AdminRules() {
  const { status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });
  const router = useRouter();

  if (status === 'loading') {
    return (
      <AdminLayout title="Point Rules | UAi Sports Club">
        <div className="py-20 text-center text-sm font-semibold text-[var(--text-muted)]">
          Loading scoring configuration...
        </div>
      </AdminLayout>
    );
  }

  const tiers = [
    {
      position: 1,
      badge: '1st',
      label: '1st Place — Gold Medal',
      desc: 'Championship winner for a sub-event.',
      points: SCORING_CONFIG.first.points,
      medal: SCORING_CONFIG.first.medal,
      accent: 'text-[var(--medal-gold)]',
      border: 'border-[var(--accent-gold-border)]',
    },
    {
      position: 2,
      badge: '2nd',
      label: '2nd Place — Silver Medal',
      desc: 'Runner-up finish in a sub-event.',
      points: SCORING_CONFIG.second.points,
      medal: SCORING_CONFIG.second.medal,
      accent: 'text-[var(--medal-silver)]',
      border: 'border-[var(--border-strong)]',
    },
    {
      position: 3,
      badge: '3rd',
      label: '3rd Place — Bronze Medal',
      desc: 'Third-place podium finish in a sub-event.',
      points: SCORING_CONFIG.third.points,
      medal: SCORING_CONFIG.third.medal,
      accent: 'text-[var(--medal-bronze)]',
      border: 'border-[var(--border-strong)]',
    },
    {
      position: 4,
      badge: '4th',
      label: '4th Place — Semi-Finalist / Qualifier',
      desc: 'Fourth-place finish (no medal awarded).',
      points: SCORING_CONFIG.fourth.points,
      medal: SCORING_CONFIG.fourth.medal,
      accent: 'text-[var(--accent-blue)]',
      border: 'border-[var(--accent-blue-border)]',
    },
    {
      position: 5,
      badge: 'Part.',
      label: 'Participation — Official Entry',
      desc: 'Awarded automatically to participants who did not finish in top 4.',
      points: SCORING_CONFIG.participation.points,
      medal: SCORING_CONFIG.participation.medal,
      accent: 'text-[var(--status-success)]',
      border: 'border-[var(--border-subtle)]',
    },
  ];

  return (
    <AdminLayout title="Point Rules Configuration | UAi Sports Club">
      <div className="space-y-8">
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-[var(--accent-gold)] mb-2">
              <span className="material-symbols-outlined text-sm">rule</span>
              Single Source Config (`src/data/scoring_config.json`)
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[var(--text-primary)]">
              Point Rules &amp; Tie-Break Policy
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Every leaderboard, athlete card, school tally, and medal audit reads directly from this configuration.
            </p>
          </div>
          <span className="px-4 py-2 rounded-xl bg-[var(--status-success-tint)] border border-[var(--status-success)]/30 text-xs font-bold text-[var(--status-success)]">
            Active Version: Unified 10 / 7 / 5 / 3 / 1
          </span>
        </header>

        <div className="rounded-2xl border border-[var(--accent-blue-border)] bg-[var(--accent-blue-tint)] p-4 flex items-start gap-3">
          <span className="material-symbols-outlined text-[var(--accent-blue)] shrink-0 mt-0.5">info</span>
          <div className="text-xs sm:text-sm text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">Division Isolation Rule: </strong>
            Men&apos;s and Women&apos;s championships are calculated strictly separately. Every sub-event applies this point table independently, and main-event totals equal the exact sum of sub-events.
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Scoring Table */}
          <div className="lg:col-span-2 space-y-3">
            {tiers.map((tier) => (
              <div
                key={tier.badge}
                className={`rounded-2xl bg-[var(--bg-card)] border ${tier.border} p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
                    <span className={`text-sm font-black ${tier.accent}`}>{tier.badge}</span>
                  </div>
                  <div>
                    <h2 className="text-base font-black text-[var(--text-primary)]">{tier.label}</h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">{tier.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--bg-raised)] text-[var(--text-muted)] border border-[var(--border-subtle)]">
                    Medal: {tier.medal}
                  </span>
                  <span className={`text-2xl font-black tabular-nums ${tier.accent}`}>
                    +{tier.points} pts
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Tie-Break & Governance Panel */}
          <div className="rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-6 shadow-sm flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-2xl text-[var(--accent-gold)]">functions</span>
                <h2 className="text-lg font-black text-[var(--text-primary)]">Tie-Break Order</h2>
              </div>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{TIE_BREAK_RULE_TEXT}</p>
              <ol className="space-y-2 text-xs font-semibold text-[var(--text-primary)]">
                {[
                  '1. Highest Total Points',
                  '2. Most Gold Medals',
                  '3. Most Silver Medals',
                  '4. Most Bronze Medals',
                  '5. Most Events Participated',
                  '6. Alphabetical Order (Final Tiebreaker)',
                ].map((step) => (
                  <li
                    key={step}
                    className="px-3 py-2 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)]"
                  >
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-4 text-xs text-[var(--text-secondary)]">
              <p className="font-black text-[var(--text-primary)] mb-1">Next-Batch Safe Editing</p>
              To adjust scoring weights for future academic years, update{' '}
              <code className="font-mono text-[11px]">src/data/scoring_config.json</code> once — every public leaderboard, athlete profile, and school rollup updates automatically.
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
