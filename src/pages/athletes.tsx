import React, { useState, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import Layout from "@/components/Layout";
import CinematicBackground from "@/components/cinema/CinematicBackground";
import Reveal from "@/components/cinema/Reveal";
import {
  computeAllStudents,
  getAvailableSchools,
  ComputedStudent,
} from "@/lib/tournamentEngine";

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
    console.error("Failed to fetch students roster:", error);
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
  const [search, setSearch] = useState("");
  const [categoryTab, setCategoryTab] = useState<"MEN" | "WOMEN">("MEN");
  const [schoolFilter, setSchoolFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  const processedRoster = useMemo(() => {
    const expectedGender = categoryTab === "MEN" ? "MALE" : "FEMALE";
    let pool = allStudents.filter((s) => s.gender === expectedGender);

    if (schoolFilter !== "All") {
      pool = pool.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      pool = pool.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.rollNumber.toLowerCase().includes(q) ||
          (s.department && s.department.toLowerCase().includes(q))
      );
    }

    const ordered = [...pool].sort((a, b) =>
      a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: "base" })
    );

    return ordered.map((s, index) => ({
      ...s,
      sequenceNumber: index + 1,
    }));
  }, [allStudents, categoryTab, schoolFilter, search]);

  const groupedBySchool = useMemo(() => {
    const groups: { schoolName: string; short: string; students: typeof processedRoster }[] = [];
    const map = new Map<string, typeof processedRoster>();

    for (const student of processedRoster) {
      const key = student.school.name;
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(student);
    }

    map.forEach((studentsList, schoolName) => {
      groups.push({
        schoolName,
        short: studentsList[0]?.school?.short || schoolName,
        students: studentsList,
      });
    });

    return groups;
  }, [processedRoster]);

  const totalMen = useMemo(() => allStudents.filter((s) => s.gender === "MALE").length, [allStudents]);
  const totalWomen = useMemo(() => allStudents.filter((s) => s.gender === "FEMALE").length, [allStudents]);

  return (
    <Layout title="Athletes Directory — Men & Women | UAi Sports">
      <Head>
        <meta name="theme-color" content="#141B2D" />
      </Head>
      <CinematicBackground tone="arena" />

      <div className="relative z-10 w-full min-h-screen pt-32 pb-24 px-4 sm:px-6 md:px-10">
        <div className="mx-auto max-w-[1440px]">
          <Reveal className="text-center mb-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[var(--accent-gold)] mb-4">
              <span className="material-symbols-outlined text-sm">groups</span>
              Official Campus Student Roster
            </div>
            <h1 className="font-display text-4xl sm:text-6xl font-black uppercase text-[var(--text-primary)] tracking-tight">
              Meet The Athletes
            </h1>
            <p className="mt-3 font-sans text-xs sm:text-sm text-[var(--text-secondary)] max-w-2xl mx-auto">
              Directory of {allStudents.length} campus students separated into Men&apos;s ({totalMen}) and Women&apos;s ({totalWomen}) divisions with batch sequencing and direct profile links.
            </p>
          </Reveal>

          {/* Controls Bar */}
          <Reveal delay={0.1} className="mb-10">
            <div className="bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col gap-4">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: "MEN", label: `Men's Division (${totalMen})`, icon: "man" },
                      { id: "WOMEN", label: `Women's Division (${totalWomen})`, icon: "woman" },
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
                            ? "bg-[var(--accent-gold)] text-[var(--on-accent)] shadow-md"
                            : "bg-[var(--bg-input)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] border border-[var(--border-subtle)]"
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">{sec.icon}</span>
                        <span>{sec.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={schoolFilter}
                    onChange={(e) => setSchoolFilter(e.target.value)}
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <option value="All">All Schools ({categoryTab === "MEN" ? totalMen : totalWomen})</option>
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
                    placeholder="Search name, ID, dept..."
                    className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
                  />

                  <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-1">
                    {(["table", "grid"] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setViewMode(m)}
                        className={`px-3 py-1.5 rounded-lg text-[11px] font-bold uppercase ${
                          viewMode === m
                            ? "bg-[var(--accent-blue)] text-[var(--on-accent)]"
                            : "text-[var(--text-muted)]"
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
          {viewMode === "table" ? (
            <div className="space-y-8">
              {groupedBySchool.map((grp) => (
                <div
                  key={grp.schoolName}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden shadow-lg"
                >
                  <div className="px-5 py-3.5 bg-[var(--bg-raised)] border-b border-[var(--border-subtle)] flex items-center justify-between">
                    <h2 className="font-display text-lg font-black uppercase text-[var(--text-primary)]">
                      {grp.schoolName}
                    </h2>
                    <span className="font-mono text-xs text-[var(--accent-gold)] font-bold">
                      {grp.students.length} Students
                    </span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-[var(--bg-input)] text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                        <tr>
                          <th className="py-3 px-4">#</th>
                          <th className="py-3 px-4">ID / Roll</th>
                          <th className="py-3 px-4">Athlete Name</th>
                          <th className="py-3 px-4">Batch / Class</th>
                          <th className="py-3 px-4 text-center">Cat. Rank</th>
                          <th className="py-3 px-4 text-center">Medals</th>
                          <th className="py-3 px-4 text-right">Points</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {grp.students.map((st) => (
                          <tr key={st.id} className="hover:bg-[var(--bg-raised)] transition-colors">
                            <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{st.sequenceNumber}</td>
                            <td className="py-3 px-4 font-mono text-[var(--text-muted)]">{st.rollNumber}</td>
                            <td className="py-3 px-4 font-bold text-[var(--text-primary)]">
                              <Link href={`/athlete/${st.id}`} className="hover:text-[var(--accent-gold)]">
                                {st.name}
                              </Link>
                            </td>
                            <td className="py-3 px-4 text-[var(--text-secondary)]">{st.className}</td>
                            <td className="py-3 px-4 text-center font-mono text-[var(--text-secondary)]">
                              #{st.categoryRank}
                            </td>
                            <td className="py-3 px-4 text-center font-mono">
                              <span className="text-[var(--medal-gold)]">🥇{st.medals.gold}</span>{" "}
                              <span className="text-[var(--medal-silver)]">🥈{st.medals.silver}</span>{" "}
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
              {processedRoster.slice(0, 120).map((st) => (
                <Link
                  key={st.id}
                  href={`/athlete/${st.id}`}
                  className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] p-5 transition-colors flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs mb-2">
                      <span className="font-mono text-[var(--text-muted)]">{st.rollNumber}</span>
                      <span className="px-2 py-0.5 rounded bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] font-mono font-bold text-[10px]">
                        {categoryTab === "MEN" ? "Men" : "Women"} #{st.categoryRank}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-black uppercase text-[var(--text-primary)]">
                      {st.name}
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">{st.school.name}</p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)] text-xs font-mono">
                    <div>
                      🥇{st.medals.gold} 🥈{st.medals.silver} 🥉{st.medals.bronze}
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
