import React, { useState, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import Reveal from '@/components/cinema/Reveal';
import {
  computeAllStudents,
  compareStandings,
  getAvailableSchools,
  ComputedStudent,
} from '@/lib/tournamentEngine';

export async function getServerSideProps() {
  try {
    const allStudents = computeAllStudents();
    const schools = getAvailableSchools();
    return {
      props: {
        allStudents: JSON.parse(JSON.stringify(allStudents)),
        schools: JSON.parse(JSON.stringify(schools)),
      },
    };
  } catch (error) {
    console.error('Failed to fetch students roster:', error);
    return {
      props: { allStudents: [], schools: [] },
    };
  }
}

interface Props {
  allStudents: ComputedStudent[];
  schools: { name: string; code: string; short: string; color: string }[];
}

export default function AthletesPage({ allStudents, schools }: Props) {
  const [search, setSearch] = useState('');
  const [categoryTab, setCategoryTab] = useState<'MEN' | 'WOMEN'>('MEN');
  const [schoolFilter, setSchoolFilter] = useState('All');
  const [showInactive, setShowInactive] = useState(false); // Default: display participating students first & hide 0-pt non-participants
  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');

  const expectedGender = categoryTab === 'MEN' ? 'MALE' : 'FEMALE';

  // Build per-school ranked rosters: active participants first sorted by Gold -> Silver -> Bronze -> Points
  const groupedBySchool = useMemo(() => {
    let pool = allStudents.filter((s) => s.gender === expectedGender);

    if (schoolFilter !== 'All') {
      pool = pool.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      pool = pool.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.rollNumber.toLowerCase().includes(q) ||
          (s.department && s.department.toLowerCase().includes(q)) ||
          s.school.name.toLowerCase().includes(q)
      );
    }

    const schoolMap = new Map<
      string,
      {
        schoolCode: string;
        schoolName: string;
        short: string;
        color: string;
        activeCount: number;
        totalCount: number;
        totalPoints: number;
        gold: number;
        silver: number;
        bronze: number;
        students: (ComputedStudent & { schoolRank: number })[];
      }
    >();

    for (const st of pool) {
      const key = st.school.code;
      if (!schoolMap.has(key)) {
        schoolMap.set(key, {
          schoolCode: st.school.code,
          schoolName: st.school.name,
          short: st.school.short,
          color: st.school.color,
          activeCount: 0,
          totalCount: 0,
          totalPoints: 0,
          gold: 0,
          silver: 0,
          bronze: 0,
          students: [],
        });
      }
      const grp = schoolMap.get(key)!;
      grp.totalCount += 1;
      grp.totalPoints += st.totalPoints;
      grp.gold += st.medals.gold;
      grp.silver += st.medals.silver;
      grp.bronze += st.medals.bronze;
      if (st.eventsCount > 0) {
        grp.activeCount += 1;
      }
      if (showInactive || st.eventsCount > 0) {
        grp.students.push({ ...st, schoolRank: 0 });
      }
    }

    const groups = Array.from(schoolMap.values()).map((grp) => {
      // Strictly sort inside each school: Active participants first -> Gold -> Silver -> Bronze -> Points -> Name
      grp.students.sort((a, b) => {
        const aActive = a.eventsCount > 0 ? 1 : 0;
        const bActive = b.eventsCount > 0 ? 1 : 0;
        if (bActive !== aActive) return bActive - aActive;
        return compareStandings(a, b);
      });
      grp.students = grp.students.map((st, idx) => ({ ...st, schoolRank: idx + 1 }));
      return grp;
    });

    // Order school groups so schools with highest division Gold / Points / Active athletes appear first
    groups.sort((a, b) => {
      if (b.gold !== a.gold) return b.gold - a.gold;
      if (b.silver !== a.silver) return b.silver - a.silver;
      if (b.bronze !== a.bronze) return b.bronze - a.bronze;
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.activeCount !== a.activeCount) return b.activeCount - a.activeCount;
      return a.schoolName.localeCompare(b.schoolName);
    });

    return showInactive ? groups : groups.filter((g) => g.students.length > 0);
  }, [allStudents, expectedGender, schoolFilter, search, showInactive]);

  const flatDisplayedAthletes = useMemo(
    () => groupedBySchool.flatMap((g) => g.students),
    [groupedBySchool]
  );

  const totalMen = useMemo(() => allStudents.filter((s) => s.gender === 'MALE').length, [allStudents]);
  const activeMen = useMemo(
    () => allStudents.filter((s) => s.gender === 'MALE' && s.eventsCount > 0).length,
    [allStudents]
  );
  const totalWomen = useMemo(() => allStudents.filter((s) => s.gender === 'FEMALE').length, [allStudents]);
  const activeWomen = useMemo(
    () => allStudents.filter((s) => s.gender === 'FEMALE' && s.eventsCount > 0).length,
    [allStudents]
  );

  return (
    <Layout title="Athletes Directory — School & Division Point Standings | UAi Sports">
      <Head>
        <meta name="theme-color" content="#141B2D" />
      </Head>
      <CinematicBackground tone="arena" />

      <div className="relative z-10 w-full min-h-screen pt-32 pb-24 px-4 sm:px-6 md:px-10">
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[var(--accent-gold)] mb-4">
              <span className="material-symbols-outlined text-sm">groups</span>
              School-by-School Athlete Standings
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-black uppercase text-[var(--text-primary)] tracking-tight">
              Meet The Athletes
            </h1>
            <p className="mt-3 font-sans text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mx-auto">
              Every school&apos;s Men&apos;s and Women&apos;s division mapped and ranked by medals and points. Active participants appear at the top so School Deans see their school leaders immediately.
            </p>
          </Reveal>

          {/* Controls Bar */}
          <Reveal delay={0.1} className="mb-10">
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-4">
              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'MEN', label: `Men's Division (${activeMen} Active / ${totalMen})`, icon: 'man' },
                      { id: 'WOMEN', label: `Women's Division (${activeWomen} Active / ${totalWomen})`, icon: 'woman' },
                    ] as const
                  ).map((sec) => {
                    const active = categoryTab === sec.id;
                    return (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setCategoryTab(sec.id)}
                        className={`flex items-center gap-1.5 px-5 py-2.5 rounded-xl font-sans text-xs font-bold uppercase tracking-wider transition-all ${
                          active
                            ? 'bg-[var(--accent-gold)] text-[var(--on-accent)] shadow-md'
                            : 'bg-[var(--bg-input)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">{sec.icon}</span>
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setShowInactive((prev) => !prev)}
                    className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all ${
                      showInactive
                        ? 'bg-[var(--accent-blue)] text-[var(--on-accent)] border-[var(--accent-blue)]'
                        : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-raised)]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm">
                      {showInactive ? 'visibility' : 'filter_alt'}
                    </span>
                    <span>{showInactive ? 'Showing All (Incl. 0 PTS)' : 'Participants Only (Active)'}</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={schoolFilter}
                    onChange={(e) => setSchoolFilter(e.target.value)}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <option value="All">All Schools ({categoryTab === 'MEN' ? 'Men' : 'Women'})</option>
                    {schools.map((sc) => (
                      <option key={sc.code} value={sc.name}>
                        {sc.short} ({sc.code})
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name, ID, school..."
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
                  />

                  <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1">
                    {(['table', 'grid'] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setViewMode(m)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase ${
                          viewMode === m
                            ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]'
                            : 'text-[var(--text-muted)]'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Roster Display */}
          {groupedBySchool.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-12 text-center">
              <p className="font-display text-2xl font-bold uppercase text-[var(--text-primary)]">
                No Active Participants in This Filter
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-2">
                Click &ldquo;Participants Only (Active)&rdquo; above to view registered 0-point students for this school.
              </p>
            </div>
          ) : viewMode === 'table' ? (
            <div className="space-y-8">
              {groupedBySchool.map((grp) => (
                <div
                  key={grp.schoolCode}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-lg"
                >
                  <div className="px-5 py-4 bg-[var(--bg-raised)] border-b border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className="px-2.5 py-1 rounded-lg text-[10px] font-mono font-bold uppercase border"
                        style={{
                          borderColor: `${grp.color}55`,
                          backgroundColor: `${grp.color}20`,
                          color: grp.color,
                        }}
                      >
                        {grp.schoolCode}
                      </span>
                      <div>
                        <Link
                          href={`/schools/${grp.schoolCode}`}
                          className="font-display text-lg sm:text-xl font-black uppercase text-[var(--text-primary)] hover:text-[var(--accent-gold)]"
                        >
                          {grp.schoolName}
                        </Link>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          {grp.activeCount} Active Participants / {grp.totalCount} Registered in {categoryTab === 'MEN' ? "Men's" : "Women's"} Division
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-mono text-xs font-bold">
                      <span className="text-[var(--medal-gold)]">🥇{grp.gold}</span>
                      <span className="text-[var(--medal-silver)]">🥈{grp.silver}</span>
                      <span className="text-[var(--medal-bronze)]">🥉{grp.bronze}</span>
                      <span className="px-3 py-1 rounded-full bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] text-[var(--accent-gold)]">
                        {grp.totalPoints} PTS
                      </span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[var(--bg-input)] text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                        <tr>
                          <th className="py-3 px-4">School Rank</th>
                          <th className="py-3 px-4">ID / Roll</th>
                          <th className="py-3 px-4">Athlete Name</th>
                          <th className="py-3 px-4">Batch / Class</th>
                          <th className="py-3 px-4 text-center">Div. Rank</th>
                          <th className="py-3 px-4 text-center">Events</th>
                          <th className="py-3 px-4 text-center">Medals</th>
                          <th className="py-3 px-4 text-right">Points</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {grp.students.map((st) => (
                          <tr key={st.id} className="hover:bg-[var(--bg-raised)] transition-colors">
                            <td className="py-3 px-4 font-display font-black text-sm">
                              <span
                                className={
                                  st.eventsCount > 0 && st.schoolRank === 1
                                    ? 'text-[var(--medal-gold)]'
                                    : st.eventsCount > 0 && st.schoolRank === 2
                                    ? 'text-[var(--medal-silver)]'
                                    : st.eventsCount > 0 && st.schoolRank === 3
                                    ? 'text-[var(--medal-bronze)]'
                                    : 'text-[var(--text-muted)]'
                                }
                              >
                                #{st.schoolRank}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{st.rollNumber}</td>
                            <td className="py-3 px-4 font-bold text-[var(--text-primary)]">
                              <Link href={`/athlete/${st.id}`} className="hover:text-[var(--accent-gold)]">
                                {st.name}
                              </Link>
                            </td>
                            <td className="py-3 px-4 text-[var(--text-secondary)]">{st.className}</td>
                            <td className="py-3 px-4 text-center font-mono text-[var(--text-secondary)]">
                              {categoryTab === 'MEN' ? 'M' : 'W'} #{st.categoryRank}
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-[var(--text-secondary)]">
                              {st.eventsCount}
                            </td>
                            <td className="py-3 px-4 text-center font-mono">
                              <span className="text-[var(--medal-gold)]">🥇{st.medals.gold}</span>{' '}
                              <span className="text-[var(--medal-silver)]">🥈{st.medals.silver}</span>{' '}
                              <span className="text-[var(--medal-bronze)]">🥉{st.medals.bronze}</span>
                            </td>
                            <td className="py-3 px-4 text-right font-display font-black text-sm text-[var(--accent-gold)]">
                              {st.totalPoints}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {flatDisplayedAthletes.slice(0, 120).map((st) => (
                <Link
                  key={st.id}
                  href={`/athlete/${st.id}`}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] p-5 transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-mono text-[var(--text-muted)]">
                        {st.school.code} #{st.schoolRank} • {st.rollNumber}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] font-mono font-bold text-[10px]">
                        {categoryTab === 'MEN' ? 'Men' : 'Women'} #{st.categoryRank}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-black uppercase text-[var(--text-primary)]">
                      {st.name}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{st.school.name}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs font-mono">
                    <div>
                      🥇{st.medals.gold} 🥈{st.medals.silver} 🥉{st.medals.bronze} • {st.eventsCount} evt
                    </div>
                    <span className="font-black text-[var(--accent-gold)]">{st.totalPoints} PTS</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
