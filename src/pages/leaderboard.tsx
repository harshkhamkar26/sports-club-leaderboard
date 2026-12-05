import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import Layout from '@/components/Layout';
import PageThemeBackdrop from '@/components/cinema/PageThemeBackdrop';
import Reveal from '@/components/cinema/Reveal';
import {
  getMenLeaderboard,
  getWomenLeaderboard,
  getSchoolsDrillDownSummary,
  getAvailableEventFilters,
  TIE_BREAK_RULE_TEXT,
  FilterOption,
  ComputedStudent,
  CategorySchoolStandingRow,
  EventCategory,
} from '@/lib/tournamentEngine';
import EventResultsBlock from '@/components/events/EventResultsBlock';

type LiteStudent = Pick<
  ComputedStudent,
  | 'id'
  | 'name'
  | 'rollNumber'
  | 'gender'
  | 'categoryRank'
  | 'totalPoints'
  | 'eventsCount'
  | 'medals'
  | 'fourthPlaces'
  | 'participationsOnly'
  | 'school'
  | 'awards'
>;

export async function getStaticProps() {
  try {
    const pickLite = (s: ComputedStudent): LiteStudent => ({
      id: s.id,
      name: s.name,
      rollNumber: s.rollNumber,
      gender: s.gender,
      categoryRank: s.categoryRank,
      totalPoints: s.totalPoints,
      eventsCount: s.eventsCount,
      medals: s.medals,
      fourthPlaces: s.fourthPlaces,
      participationsOnly: s.participationsOnly,
      school: s.school,
      awards: s.awards,
    });

    const menStudents = getMenLeaderboard().map(pickLite);
    const womenStudents = getWomenLeaderboard().map(pickLite);
    const summary = getSchoolsDrillDownSummary();
    const menFilters = getAvailableEventFilters('MEN');
    const womenFilters = getAvailableEventFilters('WOMEN');

    return {
      props: {
        menStudents: JSON.parse(JSON.stringify(menStudents)),
        womenStudents: JSON.parse(JSON.stringify(womenStudents)),
        menSchoolStandings: JSON.parse(JSON.stringify(summary.menSchoolStandings)),
        womenSchoolStandings: JSON.parse(JSON.stringify(summary.womenSchoolStandings)),
        menFilters: JSON.parse(JSON.stringify(menFilters)),
        womenFilters: JSON.parse(JSON.stringify(womenFilters)),
      },
      revalidate: 60,
    };
  } catch (error) {
    console.error('Failed to build category standings:', error);
    return {
      props: {
        menStudents: [],
        womenStudents: [],
        menSchoolStandings: [],
        womenSchoolStandings: [],
        menFilters: [],
        womenFilters: [],
      },
      revalidate: 60,
    };
  }
}

function compareLite(a: LiteStudent, b: LiteStudent): number {
  if (b.medals.gold !== a.medals.gold) return b.medals.gold - a.medals.gold;
  if (b.medals.silver !== a.medals.silver) return b.medals.silver - a.medals.silver;
  if (b.medals.bronze !== a.medals.bronze) return b.medals.bronze - a.medals.bronze;
  if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
  if (b.fourthPlaces !== a.fourthPlaces) return b.fourthPlaces - a.fourthPlaces;
  return a.name.localeCompare(b.name);
}

function CategoryLeaderboardPanel({
  category,
  trophyTitle,
  students,
  schoolStandings,
  eventFilters,
  schoolsList,
}: {
  category: EventCategory;
  trophyTitle: string;
  students: LiteStudent[];
  schoolStandings: CategorySchoolStandingRow[];
  eventFilters: FilterOption[];
  schoolsList: string[];
}) {
  const [search, setSearch] = useState('');
  const [schoolFilter, setSchoolFilter] = useState('All');
  const [eventFilter, setEventFilter] = useState('all');

  const rankings = useMemo(() => {
    let list = students;

    if (eventFilter !== 'all') {
      list = list
        .map((s) => {
          const relevant = s.awards.filter(
            (aw) => aw.parentEventId === eventFilter || aw.subEventId === eventFilter
          );
          return {
            ...s,
            totalPoints: relevant.reduce((sum, a) => sum + a.points, 0),
            eventsCount: relevant.length,
            medals: {
              gold: relevant.filter((a) => a.position === 1).length,
              silver: relevant.filter((a) => a.position === 2).length,
              bronze: relevant.filter((a) => a.position === 3).length,
            },
            fourthPlaces: relevant.filter((a) => a.position === 4).length,
            participationsOnly: relevant.filter((a) => a.position === 0).length,
          };
        })
        .filter((s) => s.totalPoints > 0 || s.eventsCount > 0);
    }

    if (schoolFilter !== 'All') {
      list = list.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (s) => s.name.toLowerCase().includes(q) || s.rollNumber.toLowerCase().includes(q)
      );
    }

    const sorted = [...list].sort(compareLite);
    return sorted.map((s, idx) => ({ ...s, categoryRank: idx + 1 }));
  }, [students, eventFilter, schoolFilter, search]);

  const champion = rankings[0] || null;
  const isMen = category === 'MEN';

  return (
    <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-7 shadow-xl flex flex-col gap-6">
      {/* Category Trophy Banner */}
      <div
        className={`rounded-2xl border p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
          isMen
            ? 'border-[var(--accent-blue-border)] bg-[var(--accent-blue-tint)]'
            : 'border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)]'
        }`}
      >
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] flex items-center justify-center text-3xl shrink-0">
            🏆
          </div>
          <div>
            <span
              className={`text-[10px] font-black uppercase tracking-[0.25em] block ${
                isMen ? 'text-[var(--accent-blue)]' : 'text-[var(--accent-gold)]'
              }`}
            >
              {trophyTitle}
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-black uppercase text-[var(--text-primary)]">
              {isMen ? "Men's Standings" : "Women's Standings"}
            </h2>
            {champion ? (
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Current Leader:{' '}
                <Link href={`/athlete/${champion.id}`} className="font-bold text-[var(--accent-gold)] hover:underline">
                  {champion.name}
                </Link>{' '}
                ({champion.medals.gold}G • {champion.medals.silver}S • {champion.medals.bronze}B •{' '}
                {champion.totalPoints} PTS)
              </p>
            ) : (
              <p className="text-xs text-[var(--text-muted)] mt-0.5">No athletes match current filters.</p>
            )}
          </div>
        </div>

        <span className="px-3 py-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] font-mono text-xs font-bold text-[var(--text-secondary)] self-start sm:self-center">
          {rankings.length} Athletes
        </span>
      </div>

      {/* Category School Medal Table */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] overflow-hidden">
        <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between">
          <h3 className="font-display text-sm font-black uppercase tracking-wider text-[var(--text-primary)]">
            {isMen ? "Men's School Medal Table" : "Women's School Medal Table"}
          </h3>
          <span className="text-[10px] font-mono text-[var(--text-muted)]">Team win = 1 medal</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">School</th>
                <th className="py-2.5 px-3 text-center">🥇</th>
                <th className="py-2.5 px-3 text-center">🥈</th>
                <th className="py-2.5 px-3 text-center">🥉</th>
                <th className="py-2.5 px-3 text-right">PTS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {schoolStandings.map((sc) => (
                <tr key={sc.code} className="hover:bg-[var(--bg-raised)] transition-colors">
                  <td className="py-2.5 px-3 font-mono font-bold text-[var(--text-muted)]">{sc.rank}</td>
                  <td className="py-2.5 px-3 font-semibold text-[var(--text-primary)]">
                    <Link href={`/schools/${sc.code}`} className="hover:text-[var(--accent-gold)]">
                      {sc.short}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[var(--medal-gold)]">
                    {sc.gold}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[var(--medal-silver)]">
                    {sc.silver}
                  </td>
                  <td className="py-2.5 px-3 text-center font-mono font-bold text-[var(--medal-bronze)]">
                    {sc.bronze}
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-[var(--accent-blue)]">
                    {sc.totalPoints}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name or ID..."
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
        />
        <select
          value={eventFilter}
          onChange={(e) => setEventFilter(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--accent-gold)] font-semibold"
        >
          {eventFilters.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.type === 'ALL' ? opt.name : opt.type === 'MAIN_EVENT' ? `★ ${opt.name}` : `↳ ${opt.name}`}
            </option>
          ))}
        </select>
        <select
          value={schoolFilter}
          onChange={(e) => setSchoolFilter(e.target.value)}
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)]"
        >
          {schoolsList.map((s) => (
            <option key={s} value={s}>
              {s === 'All' ? 'All Schools' : s.replace('School of ', '')}
            </option>
          ))}
        </select>
      </div>

      {/* Category Athlete Standings Table */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)]">
        <table className="w-full text-left border-collapse text-xs">
          <thead className="bg-[var(--bg-raised)] text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
            <tr>
              <th className="py-3 px-3">Rank</th>
              <th className="py-3 px-3">Athlete</th>
              <th className="py-3 px-3 hidden sm:table-cell">School</th>
              <th className="py-3 px-2 text-center">🥇</th>
              <th className="py-3 px-2 text-center">🥈</th>
              <th className="py-3 px-2 text-center">🥉</th>
              <th className="py-3 px-3 text-right">PTS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {rankings.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-[var(--text-muted)]">
                  No athletes match the current filter.
                </td>
              </tr>
            ) : (
              rankings.slice(0, 50).map((s) => (
                <tr key={s.id} className="hover:bg-[var(--bg-raised)] transition-colors">
                  <td className="py-3 px-3 font-display font-black text-sm">
                    <span
                      className={
                        s.categoryRank === 1
                          ? 'text-[var(--medal-gold)]'
                          : s.categoryRank === 2
                          ? 'text-[var(--medal-silver)]'
                          : s.categoryRank === 3
                          ? 'text-[var(--medal-bronze)]'
                          : 'text-[var(--text-muted)]'
                      }
                    >
                      #{s.categoryRank}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <Link
                      href={`/athlete/${s.id}`}
                      className="font-bold text-[var(--text-primary)] hover:text-[var(--accent-gold)] block"
                    >
                      {s.name}
                    </Link>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">{s.rollNumber}</span>
                  </td>
                  <td className="py-3 px-3 hidden sm:table-cell">
                    <span className="px-2 py-0.5 rounded border border-[var(--border-subtle)] bg-[var(--bg-card)] font-mono text-[10px] text-[var(--text-secondary)]">
                      {s.school.code}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-center font-mono font-bold text-[var(--medal-gold)]">
                    {s.medals.gold}
                  </td>
                  <td className="py-3 px-2 text-center font-mono font-bold text-[var(--medal-silver)]">
                    {s.medals.silver}
                  </td>
                  <td className="py-3 px-2 text-center font-mono font-bold text-[var(--medal-bronze)]">
                    {s.medals.bronze}
                  </td>
                  <td className="py-3 px-3 text-right font-display font-black text-sm text-[var(--accent-gold)]">
                    {s.totalPoints}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Leaderboard({
  menStudents,
  womenStudents,
  menSchoolStandings,
  womenSchoolStandings,
  menFilters,
  womenFilters,
}: {
  menStudents: LiteStudent[];
  womenStudents: LiteStudent[];
  menSchoolStandings: CategorySchoolStandingRow[];
  womenSchoolStandings: CategorySchoolStandingRow[];
  menFilters: FilterOption[];
  womenFilters: FilterOption[];
}) {
  const [viewMode, setViewMode] = useState<'SPLIT' | 'MEN' | 'WOMEN'>('SPLIT');

  const schoolsList = useMemo(() => {
    const names = Array.from(new Set([...menStudents, ...womenStudents].map((s) => s.school.name))).sort();
    return ['All', ...names];
  }, [menStudents, womenStudents]);

  return (
    <Layout title="Men's & Women's Standings | UAi Sports Club">
      <PageThemeBackdrop variant="standings" />

      <div className="relative z-10 w-full min-h-screen pt-28 pb-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-[1440px] mx-auto">
          <Reveal className="text-center mb-10">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.4em] text-[var(--accent-gold)] mb-3">
              Independent Category Championships
            </p>
            <h1 className="font-display text-4xl sm:text-6xl font-black uppercase text-[var(--text-primary)] tracking-tight">
              Men&apos;s &amp; Women&apos;s Standings
            </h1>
            <p className="mt-3 font-sans text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mx-auto">
              Separate leaderboards and separate Champion Trophies. Men and Women divisions are never merged.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-1.5 text-[11px] font-mono text-[var(--text-muted)]">
              <span>Tie-Break Rule:</span>
              <span className="text-[var(--accent-gold)] font-semibold">{TIE_BREAK_RULE_TEXT}</span>
            </div>
          </Reveal>

          {/* View Switcher */}
          <div className="flex flex-wrap justify-center gap-2 mb-10">
            {(
              [
                { id: 'SPLIT', label: "Side-by-Side (Men & Women)" },
                { id: 'MEN', label: "Men's Standings" },
                { id: 'WOMEN', label: "Women's Standings" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setViewMode(tab.id)}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                  viewMode === tab.id
                    ? 'bg-[var(--accent-gold)] text-[var(--on-accent)] shadow-md'
                    : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-raised)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Two Independent Panels */}
          <div
            className={`grid gap-8 mb-16 ${
              viewMode === 'SPLIT' ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1 max-w-4xl mx-auto'
            }`}
          >
            {(viewMode === 'SPLIT' || viewMode === 'MEN') && (
              <CategoryLeaderboardPanel
                category="MEN"
                trophyTitle="Men's Champion Trophy"
                students={menStudents}
                schoolStandings={menSchoolStandings}
                eventFilters={menFilters}
                schoolsList={schoolsList}
              />
            )}

            {(viewMode === 'SPLIT' || viewMode === 'WOMEN') && (
              <CategoryLeaderboardPanel
                category="WOMEN"
                trophyTitle="Women's Champion Trophy"
                students={womenStudents}
                schoolStandings={womenSchoolStandings}
                eventFilters={womenFilters}
                schoolsList={schoolsList}
              />
            )}
          </div>

          {/* Event Results Breakdown */}
          <div id="event-results" className="scroll-mt-28">
            <EventResultsBlock showTitle={true} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
