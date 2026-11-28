import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  getMainEventsRollup,
  MainEventRollup,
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
          <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-3">
            <span className="material-symbols-outlined text-sm">emoji_events</span>
            Official Tournament Results
          </div>
          <h2 className="font-display text-2xl sm:text-4xl md:text-5xl font-black uppercase text-white tracking-tight">
            Championship Results & Points Earned
          </h2>
          <p className="mt-2 font-sans text-xs sm:text-sm text-white/60 max-w-xl mx-auto">
            Configured scoring scale: <strong className="text-[#D4AF37]">1st = 10 PTS (Gold)</strong> •{' '}
            <strong className="text-slate-200">2nd = 7 PTS (Silver)</strong> •{' '}
            <strong className="text-amber-500">3rd = 5 PTS (Bronze)</strong> •{' '}
            <strong className="text-indigo-400">4th = 3 PTS</strong> •{' '}
            <strong className="text-emerald-400">Participation = 1 PT</strong>.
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
              onClick={() => {
                setSelectedMainEventId(evt.id);
                if (evt.subEvents.length > 0) {
                  setSelectedSubEventId(evt.subEvents[0].id);
                }
              }}
              className={`flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-300 active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-r from-[#D4AF37] via-[#FFF2B2] to-[#D4AF37] text-black shadow-[0_0_25px_rgba(212,175,55,0.35)] scale-105'
                  : 'bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white border border-white/10'
              }`}
            >
              <span className="material-symbols-outlined text-base sm:text-lg">{evt.icon}</span>
              <span>{evt.name}</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  isActive ? 'bg-black text-[#D4AF37]' : 'bg-white/10 text-white/60'
                }`}
              >
                {evt.subEvents.length} SUB-EVENTS
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Event Rollup Summary Card (Task 3: top performers & total medals) */}
      <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c1220]/95 via-[#080d17]/95 to-black/95 p-5 sm:p-7 mb-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] font-black uppercase tracking-wider">
                {activeMainEvent.sport}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
                COMPLETED
              </span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-white">
              {activeMainEvent.name} — Tournament Rollup
            </h3>
            <p className="font-sans text-xs sm:text-sm text-white/60 mt-1 max-w-2xl">
              {activeMainEvent.summary}
            </p>
          </div>

          {/* Rollup Metrics */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-center">
              <span className="font-display text-xl sm:text-2xl font-black text-[#D4AF37] block">
                {activeMainEvent.totalPointsAwarded}
              </span>
              <span className="font-sans text-[9px] uppercase tracking-widest text-white/40">
                Points Pool
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-center">
              <span className="font-display text-xl sm:text-2xl font-black text-white block">
                {activeMainEvent.totalParticipants}
              </span>
              <span className="font-sans text-[9px] uppercase tracking-widest text-white/40">
                Competitors
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-black/50 border border-white/10 text-center">
              <div className="flex items-center justify-center gap-1 font-display text-sm sm:text-base font-bold text-white">
                <span className="text-[#D4AF37]">🥇{activeMainEvent.totalMedals.gold}</span>
                <span className="text-slate-300">🥈{activeMainEvent.totalMedals.silver}</span>
              </div>
              <span className="font-sans text-[9px] uppercase tracking-widest text-white/40">
                Medals Tally
              </span>
            </div>
          </div>
        </div>

        {/* Top Performers in this Main Event */}
        {activeMainEvent.topPerformers.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="font-sans text-[11px] font-bold uppercase tracking-wider text-[#D4AF37] mr-1">
              Top Performers:
            </span>
            {activeMainEvent.topPerformers.map((tp, idx) => (
              <Link
                key={tp.studentId}
                href={`/athlete/${tp.studentId}`}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#D4AF37]/50 text-white font-sans text-xs font-semibold transition-all group"
              >
                <span className="text-[#D4AF37] font-bold">#{idx + 1}</span>
                <span className="group-hover:text-[#D4AF37] transition-colors">{tp.studentName}</span>
                <span className="text-[#D4AF37] font-bold font-display text-xs">
                  ({tp.points} PTS)
                </span>
                <span className="material-symbols-outlined text-xs opacity-40 group-hover:opacity-100">
                  open_in_new
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Sub-Event Selector Tabs (Task 2: tabs/accordion for clean mobile navigation) */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-8 p-1.5 max-w-3xl mx-auto rounded-2xl bg-white/[0.02] border border-white/5">
        {activeMainEvent.subEvents.map((sub) => {
          const isSubActive = sub.id === activeSubEvent.id;
          return (
            <button
              key={sub.id}
              onClick={() => {
                setSelectedSubEventId(sub.id);
                setShowParticipantsList(false);
              }}
              className={`flex-1 min-w-[140px] flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold tracking-wider transition-all ${
                isSubActive
                  ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)] font-bold'
                  : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <span>{sub.name.replace('Carnival: ', '')}</span>
            </button>
          );
        })}
      </div>

      {/* Active Sub-Event Info Banner */}
      <div
        id={activeSubEvent.id}
        className="scroll-mt-32 relative overflow-hidden rounded-2xl border border-white/10 bg-black/70 p-5 sm:p-6 mb-6 backdrop-blur-xl flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2 py-0.5 rounded bg-white/10 text-white/70 text-[10px] font-bold uppercase tracking-wider">
              {activeSubEvent.division || activeSubEvent.sport}
            </span>
            <span className="text-white/40 text-xs">•</span>
            <span className="text-white/50 text-xs font-mono">
              {activeSubEvent.participantStudentIds.length} Registered Competitors
            </span>
          </div>
          <h4 className="font-display text-xl sm:text-2xl font-black uppercase text-white">
            {activeSubEvent.name}
          </h4>
          <p className="mt-1 font-sans text-xs sm:text-sm text-white/60 max-w-2xl">
            {activeSubEvent.summary}
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
          <button
            onClick={() => setShowParticipantsList(!showParticipantsList)}
            className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-sans text-xs font-bold uppercase tracking-wider transition-colors flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-sm">groups</span>
            <span>
              {showParticipantsList
                ? 'Hide Participants'
                : `View All ${activeSubEvent.participantStudentIds.length} Participants`}
            </span>
            <span className="material-symbols-outlined text-sm">
              {showParticipantsList ? 'expand_less' : 'expand_more'}
            </span>
          </button>
        </div>
      </div>

      {/* Participants Drawer (Accordion on click) */}
      <AnimatePresence>
        {showParticipantsList && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden mb-8 rounded-2xl border border-white/10 bg-black/90 p-5"
          >
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
              <span className="font-sans text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
                Official Participant Roster ({activeSubEvent.participantStudentIds.length} athletes)
              </span>
              <span className="font-sans text-[10px] text-white/40">
                All participants receive +1 PT participation credit toward leaderboard.
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {activeSubEvent.participantStudentIds.map((sid) => {
                const s = studentMap.get(sid);
                if (!s) return null;
                return (
                  <Link
                    key={sid}
                    href={`/athlete/${sid}`}
                    className="p-2 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/5 hover:border-[#D4AF37]/40 transition-colors group flex flex-col"
                  >
                    <span className="font-display text-xs font-bold uppercase text-white group-hover:text-[#D4AF37] truncate">
                      {s.name}
                    </span>
                    <span className="font-mono text-[9px] text-white/40 truncate">
                      {s.rollNumber}
                    </span>
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Podium Cards Grid (1st, 2nd, 3rd, 4th Place) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {activeSubEvent.placements.map((plc, idx) => {
          const isGold = plc.position === 1;
          const isSilver = plc.position === 2;
          const isBronze = plc.position === 3;
          const isFourth = plc.position === 4;

          const pointsAwarded = isGold
            ? SCORING_CONFIG.first.points
            : isSilver
            ? SCORING_CONFIG.second.points
            : isBronze
            ? SCORING_CONFIG.third.points
            : SCORING_CONFIG.fourth.points;

          const medalTheme = isGold
            ? {
                border: 'border-[#D4AF37]/60 ring-1 ring-[#D4AF37]/30',
                glow: 'shadow-[0_0_25px_rgba(212,175,55,0.25)]',
                bgGradient: 'from-[#D4AF37]/20 via-[#D4AF37]/5 to-transparent',
                badgeBg: 'bg-[#D4AF37] text-black',
                badgeText: 'GOLD MEDAL',
                ptsColor: 'text-[#D4AF37]',
                ptsBorder: 'border-[#D4AF37]/40 bg-[#D4AF37]/10',
              }
            : isSilver
            ? {
                border: 'border-slate-300/50',
                glow: 'shadow-[0_0_20px_rgba(203,213,225,0.15)]',
                bgGradient: 'from-slate-300/15 via-slate-300/5 to-transparent',
                badgeBg: 'bg-slate-200 text-slate-900',
                badgeText: 'SILVER MEDAL',
                ptsColor: 'text-slate-200',
                ptsBorder: 'border-slate-300/40 bg-slate-300/10',
              }
            : isBronze
            ? {
                border: 'border-amber-600/50',
                glow: 'shadow-[0_0_20px_rgba(217,119,6,0.15)]',
                bgGradient: 'from-amber-600/15 via-amber-600/5 to-transparent',
                badgeBg: 'bg-amber-600 text-white',
                badgeText: 'BRONZE MEDAL',
                ptsColor: 'text-amber-500',
                ptsBorder: 'border-amber-600/40 bg-amber-600/10',
              }
            : {
                border: 'border-indigo-500/40',
                glow: 'shadow-[0_0_20px_rgba(99,102,241,0.15)]',
                bgGradient: 'from-indigo-600/15 via-indigo-600/5 to-transparent',
                badgeBg: 'bg-indigo-600 text-white',
                badgeText: '4TH PLACE',
                ptsColor: 'text-indigo-400',
                ptsBorder: 'border-indigo-500/40 bg-indigo-500/10',
              };

          return (
            <motion.div
              key={`${plc.position}-${idx}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.1 }}
              className={`relative overflow-hidden rounded-2xl border ${medalTheme.border} ${medalTheme.glow} bg-gradient-to-b ${medalTheme.bgGradient} bg-black/60 p-5 flex flex-col justify-between`}
            >
              {/* Header: Position & Points */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-display text-xl sm:text-2xl font-black w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${medalTheme.badgeBg}`}
                  >
                    {plc.position}
                  </span>
                  <span className="font-sans text-[10px] font-extrabold uppercase tracking-widest text-white/80">
                    {medalTheme.badgeText}
                  </span>
                </div>
                <div
                  className={`px-2.5 py-0.5 rounded-full border ${medalTheme.ptsBorder} ${medalTheme.ptsColor} font-display text-sm font-black tracking-wide`}
                >
                  +{pointsAwarded} PTS
                </div>
              </div>

              {/* Placed Students Links */}
              <div className="my-2 space-y-2">
                <p className="font-sans text-[10px] uppercase tracking-wider text-white/50 mb-1">
                  {plc.note}
                </p>
                {plc.studentIds.map((sid) => {
                  const student = studentMap.get(sid);
                  const displayName = student ? student.name : sid;
                  const displaySchool = student ? student.school.short : '';

                  return (
                    <div key={sid} className="flex flex-col">
                      <Link
                        href={`/athlete/${sid}`}
                        className="font-display text-base sm:text-lg font-black uppercase text-white hover:text-[#D4AF37] transition-colors hover:underline inline-flex items-center gap-1.5 group"
                      >
                        <span className="truncate">{displayName}</span>
                        <span className="material-symbols-outlined text-xs opacity-50 group-hover:opacity-100 transition-opacity">
                          open_in_new
                        </span>
                      </Link>
                      {displaySchool && (
                        <span className="font-sans text-[10px] text-white/40">
                          {displaySchool}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Card Footer */}
              <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-white/40">
                <span>Award:</span>
                <span className="font-semibold text-white/80">
                  {isFourth ? '3 PTS (Top 4)' : `${medalTheme.badgeText} (+${pointsAwarded} PTS)`}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
