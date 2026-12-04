import React, { useState } from 'react';
import Link from 'next/link';
import {
  getMainEventsRollup,
  SCORING_CONFIG,
  getRawStudents,
} from '@/lib/tournamentEngine';

export default function EventResultsBlock({
  initialEventId,
  showTitle = true,
}: {
  initialEventId?: string;
  showTitle?: boolean;
}) {
  const mainEventsRollup = getMainEventsRollup();
  const students = getRawStudents();
  const studentMap = new Map(students.map((s) => [s.id, s]));

  const [selectedMainEventId, setSelectedMainEventId] = useState<string>(
    initialEventId || (mainEventsRollup[0] ? mainEventsRollup[0].id : '')
  );

  const activeMainEvent =
    mainEventsRollup.find((me) => me.id === selectedMainEventId) || mainEventsRollup[0];

  const [selectedSubEventId, setSelectedSubEventId] = useState<string>(
    activeMainEvent && activeMainEvent.subEvents[0] ? activeMainEvent.subEvents[0].id : ''
  );

  const activeSubEvent =
    activeMainEvent?.subEvents.find((s) => s.id === selectedSubEventId) ||
    activeMainEvent?.subEvents[0];

  const [showParticipantsList, setShowParticipantsList] = useState(false);

  if (!activeMainEvent || !activeSubEvent) return null;

  return (
    <section className="w-full my-8">
      {showTitle && (
        <div className="text-center mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[var(--accent-gold)] mb-3">
            <span className="material-symbols-outlined text-sm">emoji_events</span>
            Official Tournament Results
          </div>
          <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-black uppercase text-[var(--text-primary)] tracking-tight">
            Championship Results &amp; Points Earned
          </h2>
          <p className="mt-2 font-sans text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mx-auto">
            Configured scoring scale:{' '}
            <strong className="text-[var(--medal-gold)]">1st = 10 PTS (Gold)</strong> •{' '}
            <strong className="text-[var(--medal-silver)]">2nd = 7 PTS (Silver)</strong> •{' '}
            <strong className="text-[var(--medal-bronze)]">3rd = 5 PTS (Bronze)</strong> •{' '}
            <strong className="text-[var(--accent-blue)]">4th = 3 PTS</strong> •{' '}
            <strong className="text-[var(--status-success)]">Participation = 1 PT</strong>.
          </p>
        </div>
      )}

      {/* Main Event Selector Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-6">
        {mainEventsRollup.map((evt) => {
          const isActive = evt.id === selectedMainEventId;
          return (
            <button
              key={evt.id}
              type="button"
              onClick={() => {
                setSelectedMainEventId(evt.id);
                if (evt.subEvents.length > 0) {
                  setSelectedSubEventId(evt.subEvents[0].id);
                }
              }}
              className={`flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-300 ${
                isActive
                  ? 'bg-[var(--accent-gold)] text-[var(--on-accent)] shadow-lg'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] border border-[var(--border-subtle)]'
              }`}
            >
              <span className="material-symbols-outlined text-base sm:text-lg">{evt.icon}</span>
              <span>{evt.name}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  isActive
                    ? 'bg-[var(--on-accent)] text-[var(--accent-gold)]'
                    : 'bg-[var(--bg-input)] text-[var(--text-muted)]'
                }`}
              >
                {evt.subEvents.length} EVENTS
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Event Rollup */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-7 mb-8 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-[var(--border-subtle)]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] text-[var(--accent-gold)] text-[11px] font-black uppercase tracking-wider">
                {activeMainEvent.sport}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-[var(--status-success-tint)] border border-[var(--status-success)]/30 text-[var(--status-success)] text-[11px] font-bold uppercase tracking-wider">
                {activeMainEvent.date}
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-[var(--text-primary)]">
              {activeMainEvent.name} — Events Rollup
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[var(--text-secondary)] mt-1 max-w-2xl">
              {activeMainEvent.summary}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="p-3 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-subtle)] text-center">
              <span className="font-display text-xl sm:text-2xl font-black text-[var(--accent-gold)] block">
                {activeMainEvent.totalPointsAwarded}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Points</span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-subtle)] text-center">
              <span className="font-display text-xl sm:text-2xl font-black text-[var(--text-primary)] block">
                {activeMainEvent.totalMedals.gold}G • {activeMainEvent.totalMedals.silver}S •{' '}
                {activeMainEvent.totalMedals.bronze}B
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Medals</span>
            </div>
            <div className="p-3 rounded-2xl bg-[var(--bg-input)] border border-[var(--border-subtle)] text-center">
              <span className="font-display text-xl sm:text-2xl font-black text-[var(--status-success)] block">
                {activeMainEvent.totalParticipants}
              </span>
              <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Participants</span>
            </div>
          </div>
        </div>

        {/* Top Performers */}
        {activeMainEvent.topPerformers.length > 0 && (
          <div className="mt-5">
            <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-gold)] block mb-2.5">
              Top Division Performers in {activeMainEvent.name}
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {activeMainEvent.topPerformers.map((tp) => (
                <Link
                  key={tp.studentId}
                  href={`/athlete/${tp.studentId}`}
                  className="p-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] hover:bg-[var(--bg-raised)] transition-colors flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <span className="block font-bold text-xs text-[var(--text-primary)] truncate">
                      {tp.studentName}
                    </span>
                    <span className="text-[10px] text-[var(--text-muted)] font-mono">
                      {tp.gender === 'FEMALE' ? 'Women' : 'Men'} • {tp.schoolCode} • 🥇{tp.medals.gold} 🥈
                      {tp.medals.silver} 🥉{tp.medals.bronze}
                    </span>
                  </div>
                  <span className="font-display text-sm font-black text-[var(--accent-gold)] shrink-0">
                    {tp.points} PTS
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sub-Event Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-6">
        {activeMainEvent.subEvents.map((sub) => {
          const isSubActive = sub.id === activeSubEvent.id;
          return (
            <button
              key={sub.id}
              type="button"
              onClick={() => {
                setSelectedSubEventId(sub.id);
                setShowParticipantsList(false);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all border ${
                isSubActive
                  ? 'bg-[var(--accent-gold-tint)] border-[var(--accent-gold-border)] text-[var(--accent-gold)]'
                  : 'bg-[var(--bg-card)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]'
              }`}
            >
              {sub.name}
            </button>
          );
        })}
      </div>

      {/* Active Sub-Event Details */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 mb-6 border-b border-[var(--border-subtle)]">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded bg-[var(--accent-blue-tint)] border border-[var(--accent-blue-border)] text-[var(--accent-blue)] text-[10px] font-bold uppercase">
                {activeSubEvent.category === 'MEN' ? "Men's Category" : "Women's Category"}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-[var(--text-secondary)] text-[10px] font-bold uppercase">
                {activeSubEvent.eventType}
              </span>
              <span className="px-2.5 py-0.5 rounded bg-[var(--status-success-tint)] text-[var(--status-success)] text-[10px] font-bold uppercase">
                {activeSubEvent.status}
              </span>
            </div>
            <h4 className="font-display text-2xl sm:text-3xl font-black uppercase text-[var(--text-primary)]">
              {activeSubEvent.name}
            </h4>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              {activeSubEvent.sport} • {activeSubEvent.date} • {activeSubEvent.venue}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowParticipantsList((prev) => !prev)}
            className="px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] hover:bg-[var(--bg-raised)] text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] self-start md:self-auto"
          >
            {showParticipantsList ? 'Hide Roster' : `Participants (${activeSubEvent.participantStudentIds.length})`}
          </button>
        </div>

        {/* Placements Grid */}
        {activeSubEvent.placements.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)] py-4 text-center">
            {activeSubEvent.status === 'COMPLETED'
              ? 'Participation division concluded (no top-4 placements recorded).'
              : `Status: ${activeSubEvent.status} — Matches upcoming / in progress.`}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {activeSubEvent.placements.map((plc, idx) => {
              const pts =
                plc.position === 1
                  ? SCORING_CONFIG.first.points
                  : plc.position === 2
                  ? SCORING_CONFIG.second.points
                  : plc.position === 3
                  ? SCORING_CONFIG.third.points
                  : SCORING_CONFIG.fourth.points;

              return (
                <div
                  key={idx}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span
                      className={
                        plc.position === 1
                          ? 'text-[var(--medal-gold)]'
                          : plc.position === 2
                          ? 'text-[var(--medal-silver)]'
                          : plc.position === 3
                          ? 'text-[var(--medal-bronze)]'
                          : 'text-[var(--accent-blue)]'
                      }
                    >
                      {plc.position === 1
                        ? '🥇 1st (Gold)'
                        : plc.position === 2
                        ? '🥈 2nd (Silver)'
                        : plc.position === 3
                        ? '🥉 3rd (Bronze)'
                        : '🎖️ 4th Place'}
                    </span>
                    <span className="font-mono text-[var(--accent-gold)]">+{pts} PTS</span>
                  </div>

                  <div className="space-y-1">
                    {plc.studentIds.map((sid) => {
                      const st = studentMap.get(sid);
                      return (
                        <Link
                          key={sid}
                          href={`/athlete/${sid}`}
                          className="block font-bold text-sm text-[var(--text-primary)] hover:text-[var(--accent-gold)]"
                        >
                          {st ? st.name : sid}{' '}
                          <span className="text-[10px] font-mono text-[var(--text-muted)]">
                            ({st?.school.code || ''})
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)]">{plc.note}</p>
                </div>
              );
            })}
          </div>
        )}

        {showParticipantsList && (
          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)]">
            <h5 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)] mb-3">
              Event Participants ({activeSubEvent.participantStudentIds.length})
            </h5>
            <div className="flex flex-wrap gap-1.5 max-h-60 overflow-y-auto">
              {activeSubEvent.participantStudentIds.map((sid) => {
                const st = studentMap.get(sid);
                return (
                  <Link
                    key={sid}
                    href={`/athlete/${sid}`}
                    className="px-2.5 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-input)] hover:border-[var(--accent-gold-border)] text-[11px] text-[var(--text-secondary)] hover:text-[var(--accent-gold)]"
                  >
                    {st ? `${st.name} (${st.school.code})` : sid}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
