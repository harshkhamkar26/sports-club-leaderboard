import React, { useState, useMemo } from "react";
import Head from "next/head";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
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
  schools: { name: string; code: string; short: string; count: number }[];
}

export default function AthletesPage({ allStudents, schools }: Props) {
  const [search, setSearch] = useState("");
  const [sectionFilter, setSectionFilter] = useState<"Overall" | "Men" | "Women">("Overall");
  const [schoolFilter, setSchoolFilter] = useState("All");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Step 4 Roster Ordering Logic:
  // - Overall section: all men first, then all women. Within each gender, sequential by rollNumber/ID, grouped by batch/school.
  // - Men's section: men only, sequential by number, grouped by batch/school.
  // - Women's section: women only, sequential by number, grouped by batch/school.
  // - Continuous sequence numbering (1, 2, 3...) after school/batch filtering.
  const processedRoster = useMemo(() => {
    let pool = allStudents;

    // Filter by School / Batch if selected
    if (schoolFilter !== "All") {
      pool = pool.filter((s) => s.school.name === schoolFilter || s.school.code === schoolFilter);
    }

    // Filter by Search if entered
    if (search.trim()) {
      const q = search.toLowerCase();
      pool = pool.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.rollNumber.toLowerCase().includes(q) ||
          (s.department && s.department.toLowerCase().includes(q))
      );
    }

    let ordered: ComputedStudent[] = [];

    if (sectionFilter === "Men") {
      ordered = pool
        .filter((s) => s.gender === "MALE")
        .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: "base" }));
    } else if (sectionFilter === "Women") {
      ordered = pool
        .filter((s) => s.gender === "FEMALE")
        .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: "base" }));
    } else {
      // Overall: all men first, then all women
      const men = pool
        .filter((s) => s.gender === "MALE")
        .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: "base" }));
      const women = pool
        .filter((s) => s.gender === "FEMALE")
        .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: "base" }));
      const others = pool
        .filter((s) => s.gender !== "MALE" && s.gender !== "FEMALE")
        .sort((a, b) => a.rollNumber.localeCompare(b.rollNumber, undefined, { numeric: true, sensitivity: "base" }));
      ordered = [...men, ...women, ...others];
    }

    // Assign continuous sequence numbering
    return ordered.map((s, index) => ({
      ...s,
      sequenceNumber: index + 1,
    }));
  }, [allStudents, sectionFilter, schoolFilter, search]);

  // Group by School / Batch for visual grouping
  const groupedBySchool = useMemo(() => {
    const groups: { schoolName: string; short: string; students: typeof processedRoster }[] = [];
    const map = new Map<string, typeof processedRoster>();

    for (const student of processedRoster) {
      const key = student.school.name;
      if (!map.has(key)) {
        map.set(key, []);
      }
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

  const menCount = useMemo(() => processedRoster.filter((s) => s.gender === "MALE").length, [processedRoster]);
  const womenCount = useMemo(() => processedRoster.filter((s) => s.gender === "FEMALE").length, [processedRoster]);

  return (
    <Layout title="Athletes Roster | UAI Sports Directory">
      <Head>
        <meta name="theme-color" content="#0a0a0a" />
      </Head>
      <CinematicBackground tone="arena" />

      <div className="relative z-10 w-full min-h-screen pt-32 pb-24 px-4 sm:px-6 md:px-10">
        <div className="mx-auto max-w-[1440px]">
          {/* Header */}
          <Reveal className="text-center mb-12 sm:mb-16">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#D4AF37] mb-4">
              <span className="material-symbols-outlined text-sm">groups</span>
              Official Campus Student Roster
            </div>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase text-white tracking-tight drop-shadow-2xl">
              Meet The Athletes
            </h1>
            <p className="mt-3 font-sans text-xs sm:text-sm text-white/50 tracking-widest uppercase max-w-2xl mx-auto">
              Master directory of {allStudents.length} campus students. Sequential order, school batch bifurcation, points, medals, and live tournament ranking.
            </p>
          </Reveal>

          {/* Controls Bar: Section Toggle, School Dropdown, Search, View Switcher */}
          <Reveal delay={0.2} className="mb-10">
            <div className="bg-[#111]/80 border border-white/10 rounded-2xl p-4 sm:p-5 backdrop-blur-md shadow-2xl flex flex-col gap-4">
              <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-4">
                {/* 1. Section Filter: Overall, Men, Women */}
                <div className="flex items-center bg-black/50 p-1 rounded-xl border border-white/10 w-full sm:w-auto justify-center">
                  {(["Overall", "Men", "Women"] as const).map((sec) => (
                    <button
                      key={sec}
                      onClick={() => setSectionFilter(sec)}
                      className={`relative px-4 sm:px-6 py-2 rounded-lg font-sans text-xs font-bold uppercase tracking-widest transition-all ${
                        sectionFilter === sec ? "text-black shadow-lg" : "text-white/50 hover:text-white"
                      }`}
                    >
                      {sectionFilter === sec && (
                        <motion.div
                          layoutId="activeSectionFilter"
                          className="absolute inset-0 bg-gradient-to-r from-[#D4AF37] via-[#F3E5AB] to-[#D4AF37] rounded-lg"
                          transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                        />
                      )}
                      <span className="relative z-10">
                        {sec === "Overall" ? "Overall (Men & Women)" : sec === "Men" ? "Men Only" : "Women Only"}
                      </span>
                    </button>
                  ))}
                </div>

                {/* 2. School / Batch Dropdown */}
                <div className="flex items-center gap-3 w-full lg:w-auto">
                  <div className="relative w-full sm:w-72">
                    <label className="block text-[10px] font-sans font-bold uppercase tracking-wider text-white/40 mb-1">
                      Bifurcate by School / Batch:
                    </label>
                    <div className="relative">
                      <select
                        value={schoolFilter}
                        onChange={(e) => setSchoolFilter(e.target.value)}
                        className="w-full appearance-none bg-black/60 border border-white/20 rounded-xl py-2.5 pl-4 pr-10 text-xs font-sans uppercase font-bold text-white focus:outline-none focus:border-[#D4AF37] transition-colors"
                      >
                        <option value="All">All Schools & Batches ({allStudents.length})</option>
                        {schools.map((s) => (
                          <option key={s.name} value={s.name}>
                            {s.short} ({s.count})
                          </option>
                        ))}
                      </select>
                      <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-white/50 pointer-events-none text-base">
                        expand_more
                      </span>
                    </div>
                  </div>

                  {/* View Mode Switcher */}
                  <div className="hidden sm:flex flex-col items-end">
                    <label className="block text-[10px] font-sans font-bold uppercase tracking-wider text-white/40 mb-1">
                      Display:
                    </label>
                    <div className="flex bg-black/50 p-1 rounded-xl border border-white/10">
                      <button
                        onClick={() => setViewMode("table")}
                        className={`p-2 rounded-lg transition-colors ${
                          viewMode === "table" ? "bg-white/20 text-[#D4AF37]" : "text-white/40 hover:text-white"
                        }`}
                        title="Sequential Table View"
                      >
                        <span className="material-symbols-outlined text-sm">table_rows</span>
                      </button>
                      <button
                        onClick={() => setViewMode("grid")}
                        className={`p-2 rounded-lg transition-colors ${
                          viewMode === "grid" ? "bg-white/20 text-[#D4AF37]" : "text-white/40 hover:text-white"
                        }`}
                        title="Trading Card Grid View"
                      >
                        <span className="material-symbols-outlined text-sm">grid_view</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Search Bar + Stats Summary Bar */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-white/5">
                <div className="relative flex-1 max-w-md">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40 text-sm">
                    search
                  </span>
                  <input
                    type="text"
                    placeholder="SEARCH BY NAME, ROLL NO, OR DEPT..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl py-2 pl-10 pr-4 text-xs font-sans uppercase text-white placeholder-white/30 focus:outline-none focus:border-[#D4AF37]/50 transition-colors"
                  />
                </div>

                <div className="flex items-center gap-3 text-xs font-sans text-white/60 overflow-x-auto whitespace-nowrap">
                  <span>
                    Showing <strong className="text-white">{processedRoster.length}</strong> students
                  </span>
                  <span>•</span>
                  <span>
                    Men: <strong className="text-blue-400">{menCount}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    Women: <strong className="text-pink-400">{womenCount}</strong>
                  </span>
                  {schoolFilter !== "All" && (
                    <>
                      <span>•</span>
                      <span className="text-[#D4AF37] font-semibold">Filtered by {schoolFilter}</span>
                      <button
                        onClick={() => setSchoolFilter("All")}
                        className="text-xs text-white/40 hover:text-white underline ml-1"
                      >
                        Reset
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </Reveal>

          {/* Roster Content: Grouped by School with Sequential Continuous Numbering */}
          {viewMode === "table" ? (
            <div className="space-y-10">
              {groupedBySchool.map((group) => (
                <div
                  key={group.schoolName}
                  className="bg-[#0c0c0e]/90 border border-white/10 rounded-2xl overflow-hidden backdrop-blur-md shadow-xl"
                >
                  {/* Group Header */}
                  <div className="flex items-center justify-between px-5 sm:px-6 py-4 bg-gradient-to-r from-white/[0.05] via-transparent to-transparent border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-[#D4AF37]">school</span>
                      <div>
                        <h3 className="font-display text-lg sm:text-xl font-bold uppercase text-white">
                          {group.schoolName}
                        </h3>
                        <p className="font-sans text-[10px] uppercase tracking-widest text-white/40">
                          {group.students.length} Students in this batch
                        </p>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] text-[10px] font-sans font-bold uppercase tracking-wider">
                      {group.short}
                    </span>
                  </div>

                  {/* Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 bg-black/40 font-sans text-[10px] uppercase tracking-widest text-white/40 font-bold">
                          <th className="py-3 px-4 sm:px-6 text-center w-16">Seq #</th>
                          <th className="py-3 px-4 sm:px-6">Roll Number / ID</th>
                          <th className="py-3 px-4 sm:px-6">Student Name</th>
                          <th className="py-3 px-4 sm:px-6 text-center">Gender</th>
                          <th className="py-3 px-4 sm:px-6">Program / Year</th>
                          <th className="py-3 px-4 sm:px-6 text-center">Points</th>
                          <th className="py-3 px-4 sm:px-6 text-center">Medals</th>
                          <th className="py-3 px-4 sm:px-6 text-center">Rank</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 font-sans text-xs">
                        {group.students.map((student) => {
                          const isLeader = student.rank === 1;
                          const isPodium = student.rank > 1 && student.rank <= 3;
                          const hasPoints = student.totalPoints > 0;

                          return (
                            <tr
                              key={student.id}
                              className={`transition-colors hover:bg-white/[0.03] ${
                                isLeader
                                  ? "bg-[#D4AF37]/10 border-l-4 border-l-[#D4AF37]"
                                  : isPodium
                                  ? "bg-white/[0.02] border-l-4 border-l-slate-400"
                                  : hasPoints
                                  ? "bg-amber-500/[0.02]"
                                  : ""
                              }`}
                            >
                              {/* Continuous Sequence Number */}
                              <td className="py-3.5 px-4 sm:px-6 text-center font-display font-bold text-white/50">
                                #{String(student.sequenceNumber).padStart(3, "0")}
                              </td>

                              {/* Roll Number / ID */}
                              <td className="py-3.5 px-4 sm:px-6 font-mono text-[11px] text-white/70">
                                {student.rollNumber}
                              </td>

                              {/* Student Name */}
                              <td className="py-3.5 px-4 sm:px-6">
                                <Link
                                  href={`/athlete/${student.id}`}
                                  className="font-display font-bold uppercase text-white hover:text-[#D4AF37] transition-colors inline-flex items-center gap-2"
                                >
                                  <span>{student.name}</span>
                                  {isLeader && (
                                    <span className="px-1.5 py-0.5 rounded-full bg-[#D4AF37] text-black text-[9px] font-black uppercase tracking-wider">
                                      👑 LEADER
                                    </span>
                                  )}
                                  {student.recentAwards && student.recentAwards.length > 0 && (
                                    <span className="hidden xl:inline text-[9px] px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/25 truncate max-w-[200px]">
                                      {student.recentAwards[0]}
                                    </span>
                                  )}
                                </Link>
                              </td>

                              {/* Gender */}
                              <td className="py-3.5 px-4 sm:px-6 text-center">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    student.gender === "MALE"
                                      ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                      : "bg-pink-500/10 text-pink-400 border border-pink-500/20"
                                  }`}
                                >
                                  {student.gender}
                                </span>
                              </td>

                              {/* Program / Year */}
                              <td className="py-3.5 px-4 sm:px-6 text-white/50 text-[11px]">
                                {student.year} • {student.department || student.program}
                              </td>

                              {/* Points */}
                              <td className="py-3.5 px-4 sm:px-6 text-center">
                                <span
                                  className={`font-display font-bold text-sm ${
                                    hasPoints ? "text-[#D4AF37] font-black" : "text-white/40"
                                  }`}
                                >
                                  {student.totalPoints}
                                </span>
                              </td>

                              {/* Medals */}
                              <td className="py-3.5 px-4 sm:px-6 text-center">
                                {student.medals.gold > 0 || student.medals.silver > 0 || student.medals.bronze > 0 ? (
                                  <div className="inline-flex items-center gap-1.5 text-xs">
                                    {student.medals.gold > 0 && <span title="Gold">🥇{student.medals.gold}</span>}
                                    {student.medals.silver > 0 && <span title="Silver">🥈{student.medals.silver}</span>}
                                    {student.medals.bronze > 0 && <span title="Bronze">🥉{student.medals.bronze}</span>}
                                  </div>
                                ) : (
                                  <span className="text-white/20">—</span>
                                )}
                              </td>

                              {/* Overall Rank */}
                              <td className="py-3.5 px-4 sm:px-6 text-center font-display font-bold text-white/40 text-xs">
                                {hasPoints ? `#${student.rank}` : "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Grid View */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {processedRoster.map((student) => (
                  <motion.div
                    key={student.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="group relative"
                  >
                    <Link href={`/athlete/${student.id}`} className="block h-full">
                      <div className="relative h-full overflow-hidden rounded-2xl bg-[#0c0c0e] border border-white/10 transition-all duration-300 group-hover:border-[#D4AF37]/50 shadow-lg group-hover:shadow-[0_15px_35px_rgba(212,175,55,0.12)] p-5 flex flex-col justify-between">
                        {/* Sequence & Rank Badges */}
                        <div className="flex items-center justify-between mb-4">
                          <span className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 font-mono text-[10px] text-white/60">
                            #{String(student.sequenceNumber).padStart(3, "0")}
                          </span>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              student.gender === "MALE"
                                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                                : "bg-pink-500/10 text-pink-400 border border-pink-500/20"
                            }`}
                          >
                            {student.gender}
                          </span>
                        </div>

                        <div>
                          <h3 className="font-display text-xl font-black uppercase text-white group-hover:text-[#D4AF37] transition-colors leading-tight">
                            {student.name}
                          </h3>
                          <p className="mt-1 font-mono text-[11px] text-white/40">{student.rollNumber}</p>
                          <p className="mt-2 font-sans text-xs text-white/60">
                            {student.school.short} • {student.year}
                          </p>
                          {student.recentAwards && student.recentAwards.length > 0 && (
                            <p className="mt-2 text-[10px] text-[#D4AF37] font-sans font-medium truncate">
                              {student.recentAwards[0]}
                            </p>
                          )}
                        </div>

                        {/* Stats Footer */}
                        <div className="mt-4 pt-3 border-t border-white/10 grid grid-cols-3 gap-2 text-center">
                          <div>
                            <div className="font-display text-base font-bold text-white">
                              {student.totalPoints}
                            </div>
                            <div className="font-sans text-[8px] uppercase tracking-widest text-white/40">Points</div>
                          </div>
                          <div>
                            <div className="font-display text-base font-bold text-[#D4AF37]">
                              {student.medals.gold + student.medals.silver + student.medals.bronze}
                            </div>
                            <div className="font-sans text-[8px] uppercase tracking-widest text-white/40">Medals</div>
                          </div>
                          <div>
                            <div className="font-display text-base font-bold text-white/50">
                              {student.totalPoints > 0 ? `#${student.rank}` : "—"}
                            </div>
                            <div className="font-sans text-[8px] uppercase tracking-widest text-white/40">Rank</div>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {processedRoster.length === 0 && (
            <div className="text-center py-32 bg-[#111]/40 rounded-2xl border border-white/10">
              <span className="material-symbols-outlined text-4xl text-white/20 mb-3 block">search_off</span>
              <p className="font-sans text-sm uppercase tracking-widest text-white/40">
                No students match your filter criteria.
              </p>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
