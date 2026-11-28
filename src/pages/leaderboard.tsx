import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, LayoutGroup } from 'framer-motion';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import Reveal from '@/components/cinema/Reveal';
import {
  computeAllStudents,
  getAvailableEventFilters,
  FilterOption,
  ComputedStudent,
} from '@/lib/tournamentEngine';
import EventResultsBlock from '@/components/events/EventResultsBlock';

export async function getStaticProps() {
  try {
    const students = computeAllStudents();
    const filterOptions = getAvailableEventFilters();
    return {
      props: {
        initialStudents: JSON.parse(JSON.stringify(students)),
        filterOptions: JSON.parse(JSON.stringify(filterOptions)),
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error('Failed to fetch leaderboard data:', error);
    return {
      props: { initialStudents: [], filterOptions: [] },
      revalidate: 60,
    };
  }
}

export default function Leaderboard({
  initialStudents,
  filterOptions,
}: {
  initialStudents: ComputedStudent[];
  filterOptions: FilterOption[];
}) {
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('All');
  const [genderFilter, setGenderFilter] = useState<'All' | 'Men' | 'Women'>('All');
  const [eventFilter, setEventFilter] = useState('all');

  // Compute filtered & ranked list
  const rankings = useMemo(() => {
    let list = initialStudents;

    // 1. Event / Sub-Event Filtering
    if (eventFilter && eventFilter !== 'all') {
      list = list
        .map((s) => {
          const relevantAwards = s.awards.filter(
            (aw) => aw.parentEventId === eventFilter || aw.subEventId === eventFilter
          );
          const pts = relevantAwards.reduce((acc, curr) => acc + curr.points, 0);
          const golds = relevantAwards.filter((aw) => aw.position === 1).length;
          const silvers = relevantAwards.filter((aw) => aw.position === 2).length;
          const bronzes = relevantAwards.filter((aw) => aw.position === 3).length;
          const fourths = relevantAwards.filter((aw) => aw.position === 4).length;
          const participations = relevantAwards.filter((aw) => aw.position === 0).length;

          return {
            ...s,
            totalPoints: pts,
            eventsCount: relevantAwards.length,
            medals: { gold: golds, silver: silvers, bronze: bronzes },
            fourthPlaces: fourths,
            participationsOnly: participations,
          };
        })
        .filter((s) => s.totalPoints > 0 || s.eventsCount > 0);
    }

    // 2. Gender Filtering
    if (genderFilter === 'Men') {
      list = list.filter((s) => s.gender === 'MALE');
    } else if (genderFilter === 'Women') {
      list = list.filter((s) => s.gender === 'FEMALE');
    }

    // 3. School Filtering
    if (schoolFilter !== 'All') {
      list = list.filter((s) => s.school?.name === schoolFilter || s.school?.code === schoolFilter);
    }

    // 4. Search Query
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.rollNumber && s.rollNumber.toLowerCase().includes(q))
      );
    }

    // 5. Tie-Breaking Sorting Rule:
    // Points (DESC) -> Golds (DESC) -> Silvers (DESC) -> Bronzes (DESC) -> 4th (DESC) -> Name (ASC)
    const sorted = [...list].sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.medals.gold !== a.medals.gold) return b.medals.gold - a.medals.gold;
      if (b.medals.silver !== a.medals.silver) return b.medals.silver - a.medals.silver;
      if (b.medals.bronze !== a.medals.bronze) return b.medals.bronze - a.medals.bronze;
      if (b.fourthPlaces !== a.fourthPlaces) return b.fourthPlaces - a.fourthPlaces;
      return a.name.localeCompare(b.name);
    });

    return sorted.map((s, idx) => ({ ...s, rank: idx + 1 }));
  }, [initialStudents, eventFilter, genderFilter, schoolFilter, search]);

  const top3 = rankings.slice(0, 3);

  const schools = useMemo(() => {
    const unique = Array.from(new Set(initialStudents.map((s) => s.school?.name).filter(Boolean)));
    return ['All', ...unique.sort()];
  }, [initialStudents]);

  const activeFilterName = useMemo(() => {
    const f = filterOptions.find((opt) => opt.id === eventFilter);
    return f ? f.name : 'All Events (Overall University)';
  }, [filterOptions, eventFilter]);

  return (
    <Layout title="Leaderboard — Official Championship Standings | UAI Sports">
      <CinematicBackground tone="race" />

      <div className="relative z-10 w-full min-h-screen pt-32 pb-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-[1240px] mx-auto flex flex-col items-center">
          {/* Hero Header */}
          <Reveal className="text-center mb-8">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.5em] text-[#D4AF37] mb-3">
              Official Tournament Standings
            </p>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase text-white tracking-tight drop-shadow-2xl">
              The Race For Glory
            </h1>
            <p className="mt-3 font-sans text-xs sm:text-sm font-light text-white/50 tracking-widest uppercase">
              "1st = 10 PTS • 2nd = 7 PTS • 3rd = 5 PTS • 4th = 3 PTS • Participation = 1 PT"
            </p>
          </Reveal>

          {/* Gender / Category Tabs */}
          <div className="flex items-center bg-black/60 p-1.5 rounded-full border border-white/10 mb-8 shadow-2xl">
            {(
              [
                { id: 'All', label: 'Overall Standings', icon: 'military_tech' },
                { id: 'Men', label: "Men's Leaderboard", icon: 'man' },
                { id: 'Women', label: "Women's Leaderboard", icon: 'woman' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                onClick={() => setGenderFilter(cat.id)}
                className={`flex items-center gap-1.5 sm:gap-2 px-4 sm:px-7 py-2.5 rounded-full font-sans text-xs sm:text-sm font-bold uppercase tracking-wider transition-all ${
                  genderFilter === cat.id
                    ? 'bg-gradient-to-r from-[#D4AF37] via-[#FFF2B2] to-[#D4AF37] text-black shadow-[0_0_20px_rgba(212,175,55,0.4)] scale-105'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                <span className="material-symbols-outlined text-base sm:text-lg">{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Top 3 Podium Cards */}
          {top3.length > 0 && (
            <div className="w-full mb-14 md:mb-18">
              <div className="text-center mb-6">
                <span className="px-4 py-1.5 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] font-sans text-[11px] font-bold uppercase tracking-widest inline-flex items-center gap-2">
                  <span>🏆</span>
                  <span>
                    {genderFilter === 'All'
                      ? 'Overall Championship Podium'
                      : genderFilter === 'Men'
                      ? "Men's Championship Podium"
                      : "Women's Championship Podium"}{' '}
                    • Top 3 Leaders
                  </span>
                </span>
                <p className="font-sans text-[10px] text-white/40 uppercase tracking-widest mt-1.5">
                  Tie Rule: Points (DESC) → Gold Medals (DESC) → Silver (DESC) → Bronze (DESC) → 4th (DESC) → Alphabetical (ASC)
                </p>
              </div>

              <div className="w-full flex flex-col md:flex-row justify-center items-center md:items-end gap-6 md:gap-8 h-auto md:h-[490px]">
                {/* 3rd Place */}
                {top3[2] && (
                  <div className="w-full md:w-1/3 order-3 md:order-3">
                    <PodiumCard athlete={top3[2]} rank={3} delay={0} />
                  </div>
                )}

                {/* 1st Place */}
                {top3[0] && (
                  <div className="w-full md:w-1/3 order-1 md:order-2">
                    <PodiumCard athlete={top3[0]} rank={1} delay={0.4} />
                  </div>
                )}

                {/* 2nd Place */}
                {top3[1] && (
                  <div className="w-full md:w-1/3 order-2 md:order-1">
                    <PodiumCard athlete={top3[1]} rank={2} delay={0.2} />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Dedicated Results Block Showcase */}
          <div id="event-results" className="w-full mb-16 scroll-mt-28">
            <EventResultsBlock showTitle={true} />
          </div>

          {/* Leaderboard Table Controls & Filter Section */}
          <div className="w-full mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider">
                  Scope: {activeFilterName}
                </span>
                <span className="text-white/40 text-xs">•</span>
                <span className="text-white/50 text-xs font-mono">{rankings.length} athletes listed</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-black uppercase text-white tracking-tight">
                {genderFilter === 'All'
                  ? 'Official Standings Table'
                  : genderFilter === 'Men'
                  ? "Men's Standings Table"
                  : "Women's Standings Table"}
              </h2>
            </div>

            {/* Current Top Contender Badge */}
            <div className="flex items-center gap-2">
              <span className="px-4 py-2 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] text-xs font-sans font-black uppercase tracking-wider shadow-[0_0_15px_rgba(212,175,55,0.25)] flex items-center gap-1.5">
                <span>👑</span>
                <span>
                  {top3[0] ? `Leader: ${top3[0].name} (${top3[0].totalPoints} PTS)` : 'No contenders'}
                </span>
              </span>
            </div>
          </div>

          {/* Filter Bar with Event/Sub-Event Dropdown, Search, and School Filter */}
          <Reveal delay={0.2} className="w-full mb-8">
            <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center bg-white/[0.03] border border-white/[0.08] backdrop-blur-md rounded-2xl p-4 sm:p-5 gap-4">
              <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                {/* Search Input */}
                <div className="relative w-full sm:w-64 shrink-0">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="Search athlete or ID..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 pl-11 pr-4 text-xs font-sans uppercase text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]/50 transition-colors"
                  />
                </div>

                {/* Event / Sub-Event Dropdown Filter */}
                <div className="relative w-full sm:w-72 shrink-0">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D4AF37] text-base pointer-events-none">
                    sports_score
                  </span>
                  <select
                    value={eventFilter}
                    onChange={(e) => setEventFilter(e.target.value)}
                    className="w-full bg-black/60 border border-[#D4AF37]/30 text-[#D4AF37] font-sans text-xs font-bold rounded-xl py-2.5 pl-10 pr-8 appearance-none focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                  >
                    {filterOptions.map((opt) => (
                      <option key={opt.id} value={opt.id} className="bg-[#111] text-white">
                        {opt.type === 'ALL'
                          ? `🏆 ${opt.name}`
                          : opt.type === 'MAIN_EVENT'
                          ? `★ ${opt.name}`
                          : `  ↳ ${opt.name}`}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none text-sm">
                    expand_more
                  </span>
                </div>
              </div>

              {/* School Filter Dropdown */}
              <div className="flex items-center gap-3">
                <div className="relative w-full sm:w-56 shrink-0">
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm pointer-events-none">
                    school
                  </span>
                  <select
                    value={schoolFilter}
                    onChange={(e) => setSchoolFilter(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 text-white/80 font-sans text-xs font-semibold rounded-xl py-2.5 pl-9 pr-8 appearance-none focus:outline-none focus:border-white/30 cursor-pointer"
                  >
                    {schools.map((s) => (
                      <option key={s} value={s} className="bg-[#111] text-white">
                        {s === 'All' ? 'All Schools & Batches' : s.replace('School of ', '')}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none text-sm">
                    expand_more
                  </span>
                </div>

                <Link
                  href="/athletes"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-white/70 hover:text-white font-sans text-xs font-bold uppercase tracking-wider transition-colors shrink-0"
                >
                  <span>Full Roster</span>
                  <span className="material-symbols-outlined text-sm">group</span>
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Ranking Table List */}
          <div className="w-full flex flex-col gap-2.5">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 sm:gap-4 px-4 sm:px-6 py-3 border-b border-white/10 font-sans text-[10px] uppercase tracking-widest text-white/40 font-bold">
              <div className="col-span-2 sm:col-span-1 text-center">Rank</div>
              <div className="col-span-6 sm:col-span-5 md:col-span-4">Athlete</div>
              <div className="col-span-3 hidden md:block">School & Program</div>
              <div className="col-span-4 sm:col-span-3 md:col-span-2 text-right sm:text-center">Points</div>
              <div className="col-span-3 md:col-span-2 hidden sm:block text-center">Medals / 4th</div>
            </div>

            <LayoutGroup>
              <AnimatePresence>
                {rankings.map((athlete) => (
                  <LeaderboardRow key={athlete.id} athlete={athlete} />
                ))}
                {rankings.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-16 text-center font-sans text-xs uppercase tracking-widest text-white/40 bg-black/30 rounded-2xl border border-white/5"
                  >
                    No athletes matched the selected filters.
                  </motion.div>
                )}
              </AnimatePresence>
            </LayoutGroup>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function PodiumCard({ athlete, rank, delay }: { athlete: ComputedStudent; rank: number; delay: number }) {
  const isFirst = rank === 1;
  const isSecond = rank === 2;
  const isThird = rank === 3;

  const heightClass = isFirst
    ? 'h-auto min-h-[350px] md:h-[490px]'
    : isSecond
    ? 'h-auto min-h-[310px] md:h-[410px]'
    : 'h-auto min-h-[290px] md:h-[370px]';

  const rankColor = isFirst ? 'text-[#D4AF37]' : isSecond ? 'text-[#e2e8f0]' : 'text-[#b45309]';
  const rankBorder = isFirst
    ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/50 shadow-[0_0_50px_rgba(212,175,55,0.25)]'
    : isSecond
    ? 'border-slate-300/60 shadow-[0_0_30px_rgba(226,232,240,0.1)]'
    : 'border-amber-600/60 shadow-[0_0_30px_rgba(180,83,9,0.1)]';
  const glowClass = isFirst ? 'shadow-[0_0_60px_rgba(212,175,55,0.3)]' : '';

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay, type: 'spring', damping: 20 }}
      className="w-full"
    >
      <Link
        href={`/athlete/${athlete.id}`}
        className={`relative w-full rounded-3xl overflow-hidden border bg-[#111] group flex flex-col justify-end cursor-pointer block transition-transform duration-300 hover:scale-[1.02] ${heightClass} ${rankBorder} ${glowClass}`}
      >
        {/* Crown / Top Badge */}
        {isFirst && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#D4AF37] text-black font-sans text-[10px] font-black tracking-widest uppercase shadow-[0_0_20px_rgba(212,175,55,0.7)]">
            <span>👑</span> CURRENT LEADER
          </div>
        )}
        {isSecond && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200 text-black font-sans text-[9px] font-black tracking-widest uppercase">
            <span>🥈</span> 2ND OVERALL
          </div>
        )}
        {isThird && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-600 text-white font-sans text-[9px] font-black tracking-widest uppercase">
            <span>🥉</span> 3RD OVERALL
          </div>
        )}

        {/* Background Image */}
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={
              athlete.photoUrl ||
              `https://images.unsplash.com/photo-${
                isFirst
                  ? '1552674605-db6ffd4facb5'
                  : isSecond
                  ? '1519861531473-9200262188bf'
                  : '1546519638-68e109498ffc'
              }?q=80&w=800&auto=format&fit=crop`
            }
            alt={athlete.name}
            className="w-full h-full object-cover object-top opacity-50 grayscale mix-blend-luminosity group-hover:grayscale-0 group-hover:opacity-80 transition-all duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent" />
        </div>

        <div className="relative z-10 p-5 sm:p-6 flex flex-col items-center text-center">
          <span
            className={`font-display text-4xl sm:text-5xl md:text-7xl font-black ${rankColor} drop-shadow-lg mb-1 sm:mb-2`}
          >
            {rank}
          </span>
          <h3 className="font-display text-xl sm:text-2xl font-bold uppercase text-white tracking-wide mb-1 group-hover:text-[#D4AF37] transition-colors flex items-center gap-1.5">
            <span>{athlete.name}</span>
            <span className="material-symbols-outlined text-sm opacity-0 group-hover:opacity-100 transition-opacity">
              open_in_new
            </span>
          </h3>
          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-white/50 mb-2">
            {athlete.className} • {athlete.school?.short || athlete.school?.name}
          </p>

          <div className="w-full grid grid-cols-2 gap-2 border-t border-white/10 pt-4">
            <div>
              <div
                className={`font-display text-xl sm:text-2xl font-black ${
                  isFirst ? 'text-[#D4AF37]' : 'text-white'
                }`}
              >
                {athlete.totalPoints}
              </div>
              <div className="font-sans text-[9px] uppercase tracking-widest text-white/40">Points</div>
            </div>
            <div>
              <div className="font-display text-xl sm:text-2xl font-bold text-white">
                {athlete.eventsCount || 1}
              </div>
              <div className="font-sans text-[9px] uppercase tracking-widest text-white/40">Sub-Events</div>
            </div>
          </div>
        </div>

        {isFirst && (
          <div className="absolute top-0 inset-x-0 h-32 bg-gradient-to-b from-[#D4AF37]/20 to-transparent pointer-events-none mix-blend-overlay" />
        )}
      </Link>
    </motion.div>
  );
}

function LeaderboardRow({ athlete }: { athlete: ComputedStudent }) {
  const isFirst = athlete.rank === 1;
  const isSecond = athlete.rank === 2;
  const isThird = athlete.rank === 3;

  const rowBorder = isFirst
    ? 'border-[#D4AF37]/60 ring-1 ring-[#D4AF37]/30 shadow-[0_0_30px_rgba(212,175,55,0.12)]'
    : isSecond
    ? 'border-slate-300/40'
    : isThird
    ? 'border-amber-600/40'
    : 'border-white/[0.04] hover:border-white/20';

  const rowBg = isFirst
    ? 'bg-gradient-to-r from-[#D4AF37]/15 via-[#16140d]/90 to-[#111]/70'
    : isSecond
    ? 'bg-gradient-to-r from-slate-200/10 via-[#141416]/80 to-[#111]/60'
    : isThird
    ? 'bg-gradient-to-r from-amber-700/10 via-[#151210]/80 to-[#111]/60'
    : 'bg-[#111]/40 hover:bg-[#111]';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3 }}
    >
      <Link
        href={`/athlete/${athlete.id}`}
        className={`group relative block w-full ${rowBg} ${rowBorder} rounded-2xl overflow-hidden transition-all duration-300 backdrop-blur-sm`}
      >
        {/* Hover Highlight */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D4AF37]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

        <div className="relative grid grid-cols-12 gap-2 sm:gap-4 items-center px-4 sm:px-6 py-3.5 sm:py-4">
          {/* Rank */}
          <div className="col-span-2 sm:col-span-1 text-center">
            {isFirst ? (
              <div className="flex flex-col items-center justify-center">
                <span className="text-[#D4AF37] text-xs">👑</span>
                <span className="font-display text-lg sm:text-2xl font-black text-[#D4AF37] drop-shadow-[0_0_10px_rgba(212,175,55,0.5)]">
                  01
                </span>
              </div>
            ) : isSecond ? (
              <div className="flex flex-col items-center justify-center">
                <span className="text-slate-200 text-xs">🥈</span>
                <span className="font-display text-lg sm:text-xl md:text-2xl font-bold text-slate-200">
                  02
                </span>
              </div>
            ) : isThird ? (
              <div className="flex flex-col items-center justify-center">
                <span className="text-amber-500 text-xs">🥉</span>
                <span className="font-display text-lg sm:text-xl md:text-2xl font-bold text-amber-500">
                  03
                </span>
              </div>
            ) : (
              <span className="font-display text-base sm:text-lg font-bold text-white/40 group-hover:text-white transition-colors">
                {String(athlete.rank).padStart(2, '0')}
              </span>
            )}
          </div>

          {/* Athlete */}
          <div className="col-span-6 sm:col-span-5 md:col-span-4 flex items-center gap-2.5 sm:gap-3.5 min-w-0">
            <div
              className={`w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-full overflow-hidden border ${
                isFirst
                  ? 'border-[#D4AF37] ring-2 ring-[#D4AF37]/40 shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                  : isSecond
                  ? 'border-slate-300 ring-1 ring-slate-300/30'
                  : isThird
                  ? 'border-amber-600 ring-1 ring-amber-600/30'
                  : 'border-white/10 group-hover:border-[#D4AF37]/50'
              } transition-colors`}
            >
              {athlete.photoUrl ? (
                <img src={athlete.photoUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#333] to-[#111] flex items-center justify-center">
                  <span className="material-symbols-outlined text-white/30 text-sm">person</span>
                </div>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`font-display text-xs sm:text-sm font-bold uppercase tracking-wide group-hover:text-[#D4AF37] transition-colors truncate ${
                    isFirst ? 'text-[#D4AF37]' : 'text-white'
                  }`}
                >
                  {athlete.name}
                </span>
                {isFirst && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#D4AF37] text-black text-[8px] font-black tracking-widest uppercase">
                    👑 1ST
                  </span>
                )}
              </div>
              <div className="font-mono text-[9px] sm:text-[10px] text-white/40 truncate">
                {athlete.rollNumber}
              </div>
              {/* Mobile medals bar */}
              <div className="sm:hidden flex items-center gap-1.5 mt-0.5 text-[9px]">
                {athlete.medals.gold > 0 && <span className="text-[#D4AF37]">🥇 {athlete.medals.gold}</span>}
                {athlete.medals.silver > 0 && <span className="text-slate-200">🥈 {athlete.medals.silver}</span>}
                {athlete.medals.bronze > 0 && <span className="text-amber-500">🥉 {athlete.medals.bronze}</span>}
                {athlete.fourthPlaces > 0 && <span className="text-indigo-400">4th: {athlete.fourthPlaces}</span>}
              </div>
            </div>
          </div>

          {/* School & Program */}
          <div className="col-span-3 hidden md:flex flex-col justify-center min-w-0">
            <div className="font-sans text-xs font-semibold uppercase text-white/80 truncate">
              {athlete.school?.short || athlete.school?.name}
            </div>
            <div className="font-sans text-[10px] text-white/40 truncate">
              {athlete.className}
            </div>
          </div>

          {/* Points */}
          <div className="col-span-4 sm:col-span-3 md:col-span-2 flex flex-col items-end sm:items-center justify-center">
            <div
              className={`font-display text-base sm:text-xl font-black ${
                isFirst ? 'text-[#D4AF37] drop-shadow-[0_0_12px_rgba(212,175,55,0.4)]' : 'text-white'
              } group-hover:text-[#D4AF37] transition-colors`}
            >
              {athlete.totalPoints}
            </div>
            <span className="font-sans text-[9px] uppercase tracking-widest text-white/40">pts</span>
          </div>

          {/* Medals & 4th Place Counts */}
          <div className="col-span-3 md:col-span-2 hidden sm:flex items-center justify-center gap-2">
            <div className="flex items-center gap-1" title="Gold Medals">
              <span className="text-[#D4AF37] text-xs">🥇</span>
              <span className="font-display text-xs font-bold text-white/80">{athlete.medals.gold}</span>
            </div>
            <div className="flex items-center gap-1" title="Silver Medals">
              <span className="text-slate-300 text-xs">🥈</span>
              <span className="font-display text-xs font-bold text-white/80">{athlete.medals.silver}</span>
            </div>
            <div className="flex items-center gap-1" title="Bronze Medals">
              <span className="text-amber-500 text-xs">🥉</span>
              <span className="font-display text-xs font-bold text-white/80">{athlete.medals.bronze}</span>
            </div>
            {athlete.fourthPlaces > 0 && (
              <div className="flex items-center gap-0.5 text-indigo-400 text-[10px] font-bold" title="4th Place Finishes">
                <span className="px-1.5 py-0.2 rounded bg-indigo-500/20 border border-indigo-500/30">
                  4th: {athlete.fourthPlaces}
                </span>
              </div>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
