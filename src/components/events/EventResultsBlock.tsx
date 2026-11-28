import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { OFFICIAL_EVENTS, OfficialEvent, SubEvent, EventPodiumResult } from '@/lib/eventsData';

export default function EventResultsBlock({
  initialEventId,
  showTitle = true,
}: {
  initialEventId?: string;
  showTitle?: boolean;
}) {
  const [selectedEventId, setSelectedEventId] = useState<string>(
    initialEventId || OFFICIAL_EVENTS[0].id
  );
  const activeEvent =
    OFFICIAL_EVENTS.find((e) => e.id === selectedEventId) || OFFICIAL_EVENTS[0];
  const [selectedSubEventId, setSelectedSubEventId] = useState<string>(
    activeEvent.subEvents ? activeEvent.subEvents[0].id : ''
  );

  const currentSubEvent = activeEvent.subEvents?.find(
    (s) => s.id === selectedSubEventId
  ) || activeEvent.subEvents?.[0];

  const resultsToDisplay: EventPodiumResult[] = activeEvent.subEvents
    ? currentSubEvent?.results || []
    : activeEvent.results || [];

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
            Official points allocated toward the overall university leaderboard: <strong className="text-[#D4AF37]">1st = 5 PTS</strong> • <strong className="text-slate-300">2nd = 3 PTS</strong> • <strong className="text-amber-500">3rd = 1 PT</strong>.
          </p>
        </div>
      )}

      {/* Main Event Selector Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-6">
        {OFFICIAL_EVENTS.map((evt) => {
          const isActive = evt.id === selectedEventId;
          return (
            <button
              key={evt.id}
              onClick={() => {
                setSelectedEventId(evt.id);
                if (evt.subEvents && evt.subEvents.length > 0) {
                  setSelectedSubEventId(evt.subEvents[0].id);
                }
              }}
              className={`flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs sm:text-sm font-bold uppercase tracking-wider transition-all duration-300 active:scale-95 ${
                isActive
                  ? 'bg-gradient-to-r from-[#D4AF37] via-[#FFF2B2] to-[#D4AF37] text-black shadow-[0_0_25px_rgba(212,175,55,0.35)] scale-105'
                  : 'bg-white/[0.04] text-white/70 hover:bg-white/[0.08] hover:text-white border border-white/10'
              }`}
            >
              <span className="material-symbols-outlined text-base sm:text-lg">
                {evt.icon}
              </span>
              <span>{evt.title}</span>
              {evt.subEvents && (
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                  isActive ? 'bg-black text-[#D4AF37]' : 'bg-white/10 text-white/60'
                }`}>
                  3 SUB-EVENTS
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Sub-Event Selector (For Carnival) */}
      {activeEvent.subEvents && (
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8 p-1.5 max-w-2xl mx-auto rounded-2xl bg-white/[0.02] border border-white/5">
          {activeEvent.subEvents.map((sub) => {
            const isSubActive = sub.id === (currentSubEvent?.id || '');
            return (
              <button
                key={sub.id}
                onClick={() => setSelectedSubEventId(sub.id)}
                className={`flex-1 min-w-[150px] flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold tracking-wider transition-all ${
                  isSubActive
                    ? 'bg-[#D4AF37]/20 border border-[#D4AF37]/50 text-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.2)] font-bold'
                    : 'text-white/60 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className="material-symbols-outlined text-sm">{sub.icon}</span>
                <span>{sub.name.replace('Carnival: ', '')}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Active Event / Sub-Event Header Info Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r from-black/80 via-[#0a1224]/80 to-black/80 p-5 sm:p-6 mb-8 backdrop-blur-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-[11px] font-black uppercase tracking-wider">
                {activeEvent.subEvents ? currentSubEvent?.sport : activeEvent.sport}
              </span>
              <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                OFFICIALLY CONCLUDED
              </span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl md:text-3xl font-black uppercase text-white tracking-wide">
              {activeEvent.subEvents ? currentSubEvent?.name : activeEvent.title}
            </h3>
            <p className="mt-1 font-sans text-xs sm:text-sm text-white/60 max-w-2xl">
              {activeEvent.subEvents ? currentSubEvent?.summary : activeEvent.summary}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row md:flex-col items-start md:items-end justify-center gap-1.5 shrink-0 text-left md:text-right border-t md:border-t-0 border-white/10 pt-3 md:pt-0">
            <span className="font-sans text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">schedule</span>
              {activeEvent.subEvents ? currentSubEvent?.date : activeEvent.date}
            </span>
            <span className="font-sans text-xs text-white/50 flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">location_on</span>
              {activeEvent.subEvents ? currentSubEvent?.venue : activeEvent.venue}
            </span>
          </div>
        </div>
      </div>

      {/* Podium Cards Grid (1st, 2nd, 3rd) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
        {resultsToDisplay.map((res, index) => {
          const isGold = res.position === 1;
          const isSilver = res.position === 2;
          const isBronze = res.position === 3;

          const medalTheme = isGold
            ? {
                border: 'border-[#D4AF37]/50',
                glow: 'shadow-[0_0_30px_rgba(212,175,55,0.2)]',
                bgGradient: 'from-[#D4AF37]/20 via-[#D4AF37]/5 to-transparent',
                badgeBg: 'bg-[#D4AF37] text-black',
                badgeText: 'GOLD MEDAL',
                ptsColor: 'text-[#D4AF37]',
                ptsBorder: 'border-[#D4AF37]/40 bg-[#D4AF37]/10',
                rankIcon: 'military_tech',
              }
            : isSilver
            ? {
                border: 'border-slate-300/40',
                glow: 'shadow-[0_0_20px_rgba(203,213,225,0.15)]',
                bgGradient: 'from-slate-300/15 via-slate-300/5 to-transparent',
                badgeBg: 'bg-slate-200 text-slate-900',
                badgeText: 'SILVER MEDAL',
                ptsColor: 'text-slate-200',
                ptsBorder: 'border-slate-300/40 bg-slate-300/10',
                rankIcon: 'workspace_premium',
              }
            : {
                border: 'border-amber-600/40',
                glow: 'shadow-[0_0_20px_rgba(217,119,6,0.15)]',
                bgGradient: 'from-amber-600/15 via-amber-600/5 to-transparent',
                badgeBg: 'bg-amber-600 text-white',
                badgeText: 'BRONZE MEDAL',
                ptsColor: 'text-amber-500',
                ptsBorder: 'border-amber-600/40 bg-amber-600/10',
                rankIcon: 'stars',
              };

          return (
            <motion.div
              key={`${res.participantName}-${res.position}-${index}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className={`relative overflow-hidden rounded-2xl border ${medalTheme.border} ${medalTheme.glow} bg-gradient-to-b ${medalTheme.bgGradient} bg-black/60 p-5 sm:p-6 flex flex-col justify-between`}
            >
              {/* Card Header: Position & Points */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-display text-2xl sm:text-3xl font-black w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${medalTheme.badgeBg}`}
                  >
                    {res.position}
                  </span>
                  <span className="font-sans text-[11px] font-extrabold uppercase tracking-widest text-white/80">
                    {medalTheme.badgeText}
                  </span>
                </div>
                <div
                  className={`px-3 py-1 rounded-full border ${medalTheme.ptsBorder} ${medalTheme.ptsColor} font-display text-base font-black tracking-wide`}
                >
                  +{res.points} PTS
                </div>
              </div>

              {/* Participant & Partner Name */}
              <div className="my-3">
                <p className="font-sans text-[10px] uppercase tracking-[0.25em] text-white/45 mb-1">
                  {res.category}
                </p>
                <h4 className="font-display text-xl sm:text-2xl font-black uppercase text-white leading-snug">
                  {res.studentId ? (
                    <Link
                      href={`/athlete/${res.studentId}`}
                      className="hover:text-[#D4AF37] transition-colors hover:underline inline-flex items-center gap-1.5 group"
                    >
                      <span>{res.participantName}</span>
                      <span className="material-symbols-outlined text-sm opacity-50 group-hover:opacity-100 transition-opacity">
                        open_in_new
                      </span>
                    </Link>
                  ) : (
                    res.participantName
                  )}
                </h4>
                {res.partnerName && (
                  <p className="font-sans text-xs font-semibold text-white/80 mt-1 flex items-center gap-1.5">
                    <span className="text-[#D4AF37]">&</span>
                    {res.partnerStudentId ? (
                      <Link
                        href={`/athlete/${res.partnerStudentId}`}
                        className="hover:text-[#D4AF37] transition-colors hover:underline inline-flex items-center gap-1 group"
                      >
                        <span>{res.partnerName}</span>
                        <span className="material-symbols-outlined text-xs opacity-50 group-hover:opacity-100 transition-opacity">
                          open_in_new
                        </span>
                      </Link>
                    ) : (
                      <span>{res.partnerName}</span>
                    )}
                  </p>
                )}
              </div>

              {/* School & Score Footer */}
              <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-sans text-white/50">School:</span>
                  <span className="font-sans font-bold text-white truncate max-w-[180px]">
                    {res.schoolName}
                  </span>
                </div>
                {res.scoreOrDetail && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-sans text-white/50">Result:</span>
                    <span className="font-sans text-emerald-400 font-semibold truncate max-w-[180px]">
                      {res.scoreOrDetail}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
