import React from "react";
import Head from "next/head";
import Link from "next/link";
import { motion } from "framer-motion";
import Layout from "@/components/Layout";
import CinematicBackground from "@/components/cinema/CinematicBackground";
import Reveal from "@/components/cinema/Reveal";
import { getStudentProfile, StudentProfileData } from "@/lib/tournamentEngine";

export async function getServerSideProps({ params }: any) {
  const { id } = params;

  try {
    const profile = getStudentProfile(id);

    if (!profile) {
      return { notFound: true };
    }

    return {
      props: {
        profile: JSON.parse(JSON.stringify(profile)),
      },
    };
  } catch (error) {
    console.error("Failed to fetch student profile:", error);
    return { notFound: true };
  }
}

export default function AthleteProfilePage({ profile }: { profile: StudentProfileData }) {
  const { student, ranks, leaderStatus, pointsBreakdown, groupedHistory, hasEvents } = profile;

  return (
    <Layout title={`${student.name} — Student Athlete Profile | UAI Sports`}>
      <Head>
        <meta name="theme-color" content="#0a0a0a" />
      </Head>
      <CinematicBackground tone="story" />

      <div className="relative z-10 w-full min-h-screen pt-28 pb-24 px-4 sm:px-6 md:px-10">
        <div className="mx-auto max-w-[1200px]">
          {/* Navigation Breadcrumb */}
          <div className="flex items-center gap-2 text-xs font-sans text-white/50 uppercase tracking-widest mb-8">
            <Link href="/athletes" className="hover:text-[#D4AF37] transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              <span>Athletes Roster</span>
            </Link>
            <span>/</span>
            <Link href="/leaderboard" className="hover:text-[#D4AF37] transition-colors">
              Leaderboard
            </Link>
            <span>/</span>
            <span className="text-white/80 font-bold">{student.name}</span>
          </div>

          {/* Hero Profile Card */}
          <Reveal className="mb-10">
            <div className="relative rounded-3xl border border-white/10 bg-[#0d0d10]/90 backdrop-blur-xl p-6 sm:p-8 md:p-10 shadow-2xl overflow-hidden">
              {/* Golden Background Flare for Leaders */}
              {leaderStatus.isLeader && (
                <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#D4AF37]/15 via-transparent to-transparent pointer-events-none rounded-full blur-3xl" />
              )}

              <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8 text-center md:text-left">
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div
                    className={`h-28 w-28 sm:h-32 sm:w-32 rounded-3xl overflow-hidden border-2 ${
                      leaderStatus.isOverallLeader
                        ? "border-[#D4AF37] ring-4 ring-[#D4AF37]/30 shadow-[0_0_30px_rgba(212,175,55,0.4)]"
                        : "border-white/20"
                    } bg-[#1a1a24] flex items-center justify-center`}
                  >
                    {student.photoUrl ? (
                      <img src={student.photoUrl} alt={student.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-display text-4xl sm:text-5xl font-black text-white/30">
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    )}
                  </div>
                  {leaderStatus.isOverallLeader ? (
                    <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[#D4AF37] text-black text-[10px] font-black uppercase tracking-widest shadow-lg whitespace-nowrap">
                      👑 LEADER
                    </span>
                  ) : leaderStatus.isGenderLeader ? (
                    <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-200 text-black text-[9px] font-black uppercase tracking-widest whitespace-nowrap">
                      TOP GENDER
                    </span>
                  ) : null}
                </div>

                {/* Main Information */}
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-white/70">
                      {student.rollNumber}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                        student.gender === "MALE"
                          ? "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                          : "bg-pink-500/10 text-pink-400 border border-pink-500/20"
                      }`}
                    >
                      {student.gender === "MALE" ? "Sportsman" : "Sportswoman"}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#D4AF37]/10 border border-[#D4AF37]/25 text-[#D4AF37] text-[10px] font-bold uppercase tracking-wider">
                      {student.house || "Phoenix House"}
                    </span>
                  </div>

                  <h1 className="font-display text-3xl sm:text-5xl font-black uppercase text-white tracking-tight">
                    {student.name}
                  </h1>

                  <p className="mt-2 font-sans text-xs sm:text-sm text-white/60">
                    <strong className="text-white">{student.school.name}</strong> • {student.year} •{" "}
                    {student.department || student.program}
                  </p>

                  {/* Leader Spotlight Banner */}
                  {leaderStatus.autoGeneratedHeadline && (
                    <div className="mt-4 p-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37]/20 via-[#1f1a0e] to-transparent border border-[#D4AF37]/40 flex items-start gap-2.5 text-left">
                      <span className="text-xl shrink-0">👑</span>
                      <div>
                        <span className="block font-sans text-[10px] uppercase font-black tracking-widest text-[#D4AF37]">
                          Championship Leader Status
                        </span>
                        <p className="font-sans text-xs sm:text-sm font-semibold text-white/95 mt-0.5 leading-snug">
                          {leaderStatus.autoGeneratedHeadline}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* 3-Tier Standing Ranks Bar (Overall, Gender, Batch Views) */}
              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {/* 1. Overall Rank */}
                <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                  <span className="font-sans text-[10px] uppercase tracking-widest text-white/40 block mb-1">
                    University Overall Rank
                  </span>
                  <div className="flex items-center justify-center gap-1.5">
                    {ranks.overall === 1 && <span className="text-lg">👑</span>}
                    <span
                      className={`font-display text-2xl sm:text-3xl font-black ${
                        ranks.overall === 1 ? "text-[#D4AF37]" : "text-white"
                      }`}
                    >
                      #{ranks.overall}
                    </span>
                  </div>
                  <span className="font-sans text-[10px] text-white/40 block mt-0.5">
                    out of 927 campus students
                  </span>
                </div>

                {/* 2. Gender Category Rank */}
                <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                  <span className="font-sans text-[10px] uppercase tracking-widest text-white/40 block mb-1">
                    {student.gender === "MALE" ? "Men's Category Rank" : "Women's Category Rank"}
                  </span>
                  <div className="flex items-center justify-center gap-1.5">
                    {ranks.gender === 1 && <span className="text-lg">🥇</span>}
                    <span
                      className={`font-display text-2xl sm:text-3xl font-black ${
                        ranks.gender === 1 ? "text-[#D4AF37]" : "text-white"
                      }`}
                    >
                      #{ranks.gender}
                    </span>
                  </div>
                  <span className="font-sans text-[10px] text-white/40 block mt-0.5">
                    out of {ranks.genderTotal} {student.gender === "MALE" ? "sportsmen" : "sportswomen"}
                  </span>
                </div>

                {/* 3. Batch / School Rank */}
                <div className="bg-black/40 border border-white/10 rounded-2xl p-4 text-center">
                  <span className="font-sans text-[10px] uppercase tracking-widest text-white/40 block mb-1">
                    Batch / School Rank
                  </span>
                  <div className="flex items-center justify-center gap-1.5">
                    {ranks.batch === 1 && <span className="text-lg">🏆</span>}
                    <span
                      className={`font-display text-2xl sm:text-3xl font-black ${
                        ranks.batch === 1 ? "text-[#D4AF37]" : "text-white"
                      }`}
                    >
                      #{ranks.batch}
                    </span>
                  </div>
                  <span className="font-sans text-[10px] text-white/40 block mt-0.5">
                    in {student.school.short} ({ranks.batchTotal})
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Performance Metrics Bar: Points, Medals, 4th Places, Participations */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 mb-10">
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0e]/80 p-4 text-center">
              <span className="block font-display text-2xl sm:text-3xl font-black text-[#D4AF37]">
                {student.totalPoints}
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-white/40">Total Points</span>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0e]/80 p-4 text-center">
              <div className="flex items-center justify-center gap-1 font-display text-xl sm:text-2xl font-black text-[#D4AF37]">
                <span>🥇</span>
                <span>{student.medals.gold}</span>
              </div>
              <span className="font-sans text-[10px] uppercase tracking-widest text-[#D4AF37]/80">Gold Medals</span>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0e]/80 p-4 text-center">
              <div className="flex items-center justify-center gap-2 font-display text-lg sm:text-xl font-bold text-white">
                <span className="text-slate-300">🥈 {student.medals.silver}</span>
                <span className="text-amber-500">🥉 {student.medals.bronze}</span>
              </div>
              <span className="font-sans text-[10px] uppercase tracking-widest text-white/40">Silver & Bronze</span>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0e]/80 p-4 text-center">
              <span className="block font-display text-xl sm:text-2xl font-bold text-indigo-400">
                {student.fourthPlaces}
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-white/40">4th Place Finishes</span>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#0c0c0e]/80 p-4 text-center col-span-2 sm:col-span-1">
              <span className="block font-display text-xl sm:text-2xl font-bold text-emerald-400">
                {student.participationsOnly}
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-white/40">Participation Credits</span>
            </div>
          </div>

          {/* "How They Got Here" Points Breakdown */}
          <Reveal className="mb-10">
            <div className="rounded-3xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#12110c] via-[#0c0c0e] to-black p-6 sm:p-8 backdrop-blur-md shadow-2xl">
              <div className="flex items-center gap-2.5 mb-4">
                <span className="material-symbols-outlined text-[#D4AF37] text-xl">calculate</span>
                <div>
                  <h3 className="font-display text-lg sm:text-xl font-bold uppercase text-white">
                    How They Got Here — Points Breakdown
                  </h3>
                  <p className="font-sans text-xs text-white/50">
                    Cumulative audit configured per official scale: 1st = 10 PTS (Gold), 2nd = 7 PTS (Silver), 3rd = 5 PTS (Bronze), 4th = 3 PTS, Participation = 1 PT.
                  </p>
                </div>
              </div>

              {pointsBreakdown.items.length > 0 ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {pointsBreakdown.items.map((item, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-2">
                          <span className="font-display text-xs font-bold uppercase text-white block truncate">
                            {item.eventTitle}
                          </span>
                          <span className="font-sans text-[10px] text-white/50 block">
                            {item.note || item.positionText}
                          </span>
                        </div>
                        <span className="px-2.5 py-1 rounded-md bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#D4AF37] font-display text-sm font-black shrink-0">
                          +{item.pointsAwarded} PTS
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Formula Equation Bar */}
                  <div className="mt-4 p-4 rounded-xl bg-black/60 border border-white/10 font-mono text-xs text-[#D4AF37] flex flex-col sm:flex-row sm:items-center justify-between gap-2 overflow-x-auto">
                    <span className="text-white/70 whitespace-nowrap">Formula Equation:</span>
                    <span className="font-bold">{pointsBreakdown.equationText}</span>
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center text-white/40 font-sans text-xs uppercase tracking-widest bg-black/40 rounded-xl border border-white/5">
                  No competitive points recorded yet. Points scheme: 1st = 10 PTS, 2nd = 7 PTS, 3rd = 5 PTS, 4th = 3 PTS, Participation = 1 PT.
                </div>
              )}
            </div>
          </Reveal>

          {/* Grouped Participation History by MAIN EVENT (Task 4 Requirement) */}
          <Reveal>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-black uppercase text-white tracking-wide flex items-center gap-2">
                    <span className="material-symbols-outlined text-[#D4AF37]">emoji_events</span>
                    Tournament Participation History
                  </h3>
                  <p className="font-sans text-xs text-white/50 mt-0.5">
                    Official match draws, placements, and sub-event points grouped by Main Event.
                  </p>
                </div>
                <Link
                  href="/events"
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white/5 hover:bg-white/10 text-white/70 hover:text-white text-xs font-sans font-bold uppercase tracking-wider transition-colors border border-white/10"
                >
                  <span>Championship Draws</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </Link>
              </div>

              {hasEvents ? (
                groupedHistory.map((group) => (
                  <div
                    key={group.mainEventId}
                    className="rounded-3xl border border-white/10 bg-[#0c0c0e]/90 backdrop-blur-md overflow-hidden shadow-2xl"
                  >
                    {/* Main Event Group Header with Subtotal */}
                    <div className="px-6 py-4 border-b border-white/10 bg-gradient-to-r from-black/80 via-[#111] to-black/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-sans text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37]">
                            Main Event
                          </span>
                          <span className="font-sans text-xs text-white/50">{group.mainEventSport}</span>
                        </div>
                        <h4 className="font-display text-xl sm:text-2xl font-black uppercase text-white">
                          {group.mainEventName}
                        </h4>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-sans text-xs text-white/50">{group.mainEventDate}</span>
                        <div className="px-3.5 py-1.5 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#D4AF37] font-display text-sm font-black tracking-wide">
                          Subtotal: {group.mainEventPoints} PTS
                        </div>
                      </div>
                    </div>

                    {/* Sub-Events Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-black/40 font-sans text-[10px] uppercase tracking-widest text-white/40 font-bold">
                            <th className="py-3 px-6">Sub-Event</th>
                            <th className="py-3 px-6">Division / Category</th>
                            <th className="py-3 px-6 text-center">Result</th>
                            <th className="py-3 px-6 text-center">Medal</th>
                            <th className="py-3 px-6 text-center">Points</th>
                            <th className="py-3 px-6 text-right">Event Link</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-sans text-xs">
                          {group.subEvents.map((item, idx) => (
                            <tr key={idx} className="hover:bg-white/[0.03] transition-colors">
                              <td className="py-3.5 px-6">
                                <span className="font-display text-sm font-bold uppercase text-white block">
                                  {item.subEventName}
                                </span>
                                <span className="font-sans text-[10px] text-white/40 block mt-0.5">
                                  {item.note}
                                </span>
                              </td>
                              <td className="py-3.5 px-6 text-white/70">
                                {item.division || item.sport}
                              </td>
                              <td className="py-3.5 px-6 text-center">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    item.position === 1
                                      ? "bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40"
                                      : item.position === 2
                                      ? "bg-slate-300/20 text-slate-200 border border-slate-300/40"
                                      : item.position === 3
                                      ? "bg-amber-600/20 text-amber-500 border border-amber-600/40"
                                      : item.position === 4
                                      ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/40"
                                      : "bg-white/5 text-white/50 border border-white/10"
                                  }`}
                                >
                                  {item.result}
                                </span>
                              </td>
                              <td className="py-3.5 px-6 text-center font-display text-xs">
                                {item.medal === "GOLD" && <span className="text-[#D4AF37] font-bold">🥇 GOLD</span>}
                                {item.medal === "SILVER" && <span className="text-slate-200 font-bold">🥈 SILVER</span>}
                                {item.medal === "BRONZE" && <span className="text-amber-500 font-bold">🥉 BRONZE</span>}
                                {item.medal === "NONE" && <span className="text-white/20">—</span>}
                              </td>
                              <td className="py-3.5 px-6 text-center font-display text-sm font-bold text-[#D4AF37]">
                                +{item.points} PTS
                              </td>
                              <td className="py-3.5 px-6 text-right">
                                <Link
                                  href={item.subEventLink}
                                  className="inline-flex items-center gap-1 text-[11px] text-[#D4AF37] hover:underline font-bold uppercase tracking-wider"
                                >
                                  <span>View Draw</span>
                                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ))
              ) : (
                /* Non-participating Student Empty State */
                <div className="rounded-3xl border border-white/10 bg-[#0c0c0e]/90 p-12 sm:p-16 text-center">
                  <span className="material-symbols-outlined text-5xl text-white/20 mb-3 block">event_busy</span>
                  <h4 className="font-display text-xl font-bold uppercase text-white/80">No Events Yet</h4>
                  <p className="mt-2 font-sans text-xs text-white/40 max-w-md mx-auto">
                    {student.name} is enrolled in the master student directory and eligible to earn points in upcoming championship brackets.
                  </p>
                  <div className="mt-6">
                    <Link
                      href="/events"
                      className="px-6 py-2.5 rounded-full bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-sans font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-2"
                    >
                      <span className="material-symbols-outlined text-sm">stadium</span>
                      <span>Explore Tournament Events</span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </Layout>
  );
}
