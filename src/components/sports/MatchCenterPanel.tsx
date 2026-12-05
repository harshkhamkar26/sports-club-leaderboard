import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { SportMatchFixture } from '@/pages/api/sports/fixtures';

interface MatchCenterPanelProps {
  sportName: string;
  fixtures: SportMatchFixture[];
}

export default function MatchCenterPanel({ sportName, fixtures }: MatchCenterPanelProps) {
  const [bucket, setBucket] = useState<'ALL' | 'TODAY_LIVE' | 'NEXT_WEEKEND' | 'COMPLETED'>('ALL');
  const [selectedMatch, setSelectedMatch] = useState<SportMatchFixture | null>(null);
  const [statsTab, setStatsTab] = useState<'TIMELINE' | 'PLAYERS'>('TIMELINE');

  const filteredFixtures = useMemo(() => {
    if (bucket === 'ALL') return fixtures;
    return fixtures.filter((f) => f.scheduleBucket === bucket);
  }, [fixtures, bucket]);

  const countToday = fixtures.filter((f) => f.scheduleBucket === 'TODAY_LIVE').length;
  const countWeekend = fixtures.filter((f) => f.scheduleBucket === 'NEXT_WEEKEND').length;
  const countDone = fixtures.filter((f) => f.scheduleBucket === 'COMPLETED').length;

  return (
    <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-md space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-blue-tint)] border border-[var(--accent-blue-border)] px-3 py-1 text-[10px] font-black uppercase tracking-widest text-[var(--accent-blue)] mb-2">
            <span className="w-2 h-2 rounded-full bg-[var(--status-live)] animate-pulse" />
            Interactive Match Center &bull; Schedule &amp; Live Box-Scores
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-black uppercase text-[var(--text-primary)]">
            {sportName} Match Schedule, Live Leads &amp; Player Stats
          </h2>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Click any match card to inspect who scored every goal/basket/point, Head Referee details, and full player stats for both squads.
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-[var(--bg-raised)] p-1 border border-[var(--border-subtle)] gap-1">
          {(
            [
              { id: 'ALL', label: `All (${fixtures.length})` },
              { id: 'TODAY_LIVE', label: `Today / Live (${countToday})` },
              { id: 'NEXT_WEEKEND', label: `Next Weekend / Sunday (${countWeekend})` },
              { id: 'COMPLETED', label: `Completed (${countDone})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setBucket(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                bucket === t.id
                  ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {filteredFixtures.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-10 text-center text-xs text-[var(--text-secondary)]">
          No {sportName} fixtures in this schedule filter yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredFixtures.map((fx) => {
            const diff = fx.teamA.score - fx.teamB.score;
            const aUp = diff > 0;
            const bUp = diff < 0;
            const absDiff = Math.abs(diff);

            return (
              <button
                key={fx.id}
                type="button"
                onClick={() => {
                  setSelectedMatch(fx);
                  setStatsTab('TIMELINE');
                }}
                className="group text-left rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-raised)] hover:border-[var(--accent-gold-border)] p-5 transition-all shadow-sm flex flex-col justify-between gap-4"
              >
                {/* Top Status & Schedule Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        fx.status === 'LIVE'
                          ? 'bg-[var(--status-live-tint)] text-[var(--status-live)] border border-[var(--status-live)]/30'
                          : fx.status === 'UPCOMING'
                          ? 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] border border-[var(--accent-blue-border)]'
                          : 'bg-[var(--status-success-tint)] text-[var(--status-success)] border border-[var(--status-success)]/30'
                      }`}
                    >
                      {fx.status === 'LIVE' && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[var(--status-live)] animate-ping" />
                      )}
                      {fx.status}
                    </span>
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--border-subtle)]">
                      {fx.division}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-[var(--text-muted)]">
                    {fx.dateLabel}
                  </span>
                </div>

                {/* Title */}
                <div>
                  <h3 className="text-sm font-black text-[var(--text-primary)] group-hover:text-[var(--accent-gold)] transition-colors">
                    {fx.title}
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {fx.venue} &bull; Referee: <strong className="text-[var(--text-secondary)]">{fx.referee}</strong>
                  </p>
                </div>

                {/* Scoreboard with Explicit UP / DOWN Delta */}
                <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-4 space-y-3 w-full">
                  {[
                    { team: fx.teamA, isUp: aUp, isDown: bUp },
                    { team: fx.teamB, isUp: bUp, isDown: aUp },
                  ].map((side) => (
                    <div key={side.team.name} className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)] shrink-0">
                          {side.team.schoolCode}
                        </span>
                        <span className="text-sm font-black text-[var(--text-primary)] truncate">
                          {side.team.name}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        {fx.status !== 'UPCOMING' && absDiff > 0 && (
                          <span
                            className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
                              side.isUp
                                ? 'bg-[var(--status-success-tint)] text-[var(--status-success)]'
                                : 'bg-[var(--status-live-tint)] text-[var(--status-live)]'
                            }`}
                          >
                            {side.isUp ? `+${absDiff} ${fx.unitLabel} UP` : `-${absDiff} ${fx.unitLabel} DOWN`}
                          </span>
                        )}
                        <span className="text-xl font-black tabular-nums text-[var(--text-primary)]">
                          {fx.status === 'UPCOMING' ? '-' : side.team.score}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Bottom Action */}
                <div className="flex items-center justify-between text-[11px] font-bold text-[var(--accent-blue)] pt-1">
                  <span>
                    {fx.keyHighlights[0] || 'Open full box-score, scorer log & referee info'}
                  </span>
                  <span className="inline-flex items-center gap-1 shrink-0 ml-2">
                    Inspect Match
                    <span className="material-symbols-outlined text-sm group-hover:translate-x-0.5 transition-transform">
                      open_in_new
                    </span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* MATCH BOX-SCORE, REFEREE, SCORER TIMELINE & PLAYER STATS MODAL */}
      <AnimatePresence>
        {selectedMatch && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--bg-overlay)] backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-[var(--bg-card)] border border-[var(--border-strong)] rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl my-auto max-h-[90vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="p-5 sm:p-6 border-b border-[var(--border-subtle)] bg-[var(--bg-raised)] flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                    {sportName} &bull; {selectedMatch.division} &bull; {selectedMatch.dateLabel}
                  </span>
                  <h3 className="font-display text-xl sm:text-2xl font-black uppercase text-[var(--text-primary)] mt-1">
                    {selectedMatch.teamA.name} vs {selectedMatch.teamB.name}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    {selectedMatch.venue} &bull; <strong>Head Referee:</strong> {selectedMatch.referee} ({selectedMatch.assistantOfficials})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedMatch(null)}
                  className="w-9 h-9 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-black text-lg flex items-center justify-center shrink-0"
                >
                  &times;
                </button>
              </div>

              <div className="p-5 sm:p-6 overflow-y-auto space-y-6">
                {/* Big Scoreboard Header */}
                <div className="grid grid-cols-3 items-center gap-3 rounded-2xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-4 sm:p-5 text-center">
                  <div>
                    <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      {selectedMatch.teamA.schoolCode}
                    </span>
                    <p className="text-sm sm:text-base font-black text-[var(--text-primary)]">
                      {selectedMatch.teamA.name}
                    </p>
                    <p className="text-3xl sm:text-4xl font-black text-[var(--accent-blue)] tabular-nums mt-1">
                      {selectedMatch.status === 'UPCOMING' ? 'TBD' : selectedMatch.teamA.score}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-block px-3 py-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[10px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                      {selectedMatch.status}
                    </span>
                    {selectedMatch.teamA.periodScores.length > 0 && (
                      <p className="text-[11px] font-mono text-[var(--text-muted)]">
                        Splits: {selectedMatch.teamA.periodScores.join(' / ')} vs{' '}
                        {selectedMatch.teamB.periodScores.join(' / ')}
                      </p>
                    )}
                  </div>

                  <div>
                    <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      {selectedMatch.teamB.schoolCode}
                    </span>
                    <p className="text-sm sm:text-base font-black text-[var(--text-primary)]">
                      {selectedMatch.teamB.name}
                    </p>
                    <p className="text-3xl sm:text-4xl font-black text-[var(--accent-gold)] tabular-nums mt-1">
                      {selectedMatch.status === 'UPCOMING' ? 'TBD' : selectedMatch.teamB.score}
                    </p>
                  </div>
                </div>

                {/* Key Match Highlights */}
                {selectedMatch.keyHighlights.length > 0 && (
                  <div className="rounded-2xl bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] p-4 space-y-2">
                    <h4 className="text-xs font-black uppercase tracking-wider text-[var(--accent-gold)]">
                      Key Highlights &amp; Turning Points
                    </h4>
                    <ul className="space-y-1 text-xs text-[var(--text-primary)] list-disc list-inside">
                      {selectedMatch.keyHighlights.map((kp, idx) => (
                        <li key={idx}>{kp}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Modal View Switcher: Play-by-Play vs Both Team Player Stats */}
                <div className="inline-flex rounded-xl bg-[var(--bg-raised)] p-1 border border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() => setStatsTab('TIMELINE')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold ${
                      statsTab === 'TIMELINE'
                        ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Play-by-Play Scorers ({selectedMatch.timeline.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setStatsTab('PLAYERS')}
                    className={`px-4 py-2 rounded-lg text-xs font-bold ${
                      statsTab === 'PLAYERS'
                        ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Both Teams&apos; Player Stats
                  </button>
                </div>

                {statsTab === 'TIMELINE' ? (
                  <div className="space-y-2.5">
                    {selectedMatch.timeline.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)] py-4">
                        Live play-by-play scorer log will populate once play begins.
                      </p>
                    ) : (
                      selectedMatch.timeline.map((ev) => (
                        <div
                          key={ev.id}
                          className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] px-4 py-3 text-xs"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="font-mono font-black text-[var(--accent-gold)] shrink-0">
                              {ev.timeLabel}
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold text-[var(--text-primary)] truncate">
                                {ev.playerName}{' '}
                                <span className="font-normal text-[var(--text-muted)]">({ev.teamName})</span>
                              </p>
                              <p className="text-[11px] text-[var(--accent-blue)] font-semibold">{ev.action}</p>
                            </div>
                          </div>
                          <span className="font-mono font-black text-[var(--text-primary)] shrink-0">
                            {ev.runningScore}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[selectedMatch.teamA, selectedMatch.teamB].map((team) => (
                      <div
                        key={team.name}
                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-4 space-y-3"
                      >
                        <h5 className="text-xs font-black uppercase tracking-wider text-[var(--accent-gold)]">
                          {team.name} ({team.schoolCode})
                        </h5>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-[var(--border-subtle)] text-[10px] font-bold uppercase text-[var(--text-muted)]">
                                <th className="py-2 pr-2">Player</th>
                                <th className="py-2 px-2">Primary</th>
                                <th className="py-2 pl-2 text-right">Secondary</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--border-subtle)]">
                              {team.players.map((pl) => (
                                <tr key={pl.name}>
                                  <td className="py-2 pr-2">
                                    <p className="font-bold text-[var(--text-primary)]">{pl.name}</p>
                                    <p className="text-[10px] text-[var(--text-muted)]">{pl.roleOrPos}</p>
                                  </td>
                                  <td className="py-2 px-2 font-bold text-[var(--accent-blue)]">
                                    {pl.primaryStatValue} {pl.primaryStatLabel}
                                  </td>
                                  <td className="py-2 pl-2 text-right font-semibold text-[var(--text-secondary)]">
                                    {pl.secondaryStatValue} {pl.secondaryStatLabel}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
