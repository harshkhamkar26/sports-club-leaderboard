import React from "react";
import Head from "next/head";
import Link from "next/link";
import Layout from "@/components/Layout";
import PageThemeBackdrop from "@/components/cinema/PageThemeBackdrop";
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
  const { student, categoryLabel, ranks, leaderStatus, pointsBreakdown, groupedHistory, hasEvents } = profile;

  return (
    <Layout title={`${student.name} — Student Athlete Profile | UAi Sports`}>
      <Head>
        <meta name="theme-color" content="#EEF3FC" />
      </Head>
      <PageThemeBackdrop variant="athletes" />

      <div className="relative z-10 w-full min-h-screen pt-28 pb-24 px-4 sm:px-6 md:px-10">
        <div className="mx-auto max-w-[1200px]">
          <div className="flex items-center gap-2 text-xs font-sans text-[var(--text-muted)] uppercase tracking-widest mb-8">
            <Link href="/athletes" className="hover:text-[var(--accent-gold)] transition-colors flex items-center gap-1">
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              <span>Athletes Roster</span>
            </Link>
            <span>/</span>
            <Link href="/leaderboard" className="hover:text-[var(--accent-gold)] transition-colors">
              {categoryLabel}
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)] font-bold">{student.name}</span>
          </div>

          <Reveal className="mb-10">
            <div className="relative rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 md:p-10 shadow-2xl overflow-hidden">
              <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 sm:gap-8 text-center md:text-left">
                <div className="relative shrink-0">
                  <div
                    className={`h-28 w-28 sm:h-32 sm:w-32 rounded-3xl overflow-hidden border-2 ${
                      leaderStatus.isCategoryLeader
                        ? "border-[var(--accent-gold)] shadow-lg"
                        : "border-[var(--border-strong)]"
                    } bg-[var(--bg-raised)] flex items-center justify-center`}
                  >
                    {student.photoUrl ? (
                      <img src={student.photoUrl} alt={student.name} className="h-full w-full object-cover" />
                    ) : (
                      <span className="font-display text-4xl sm:text-5xl font-black text-[var(--text-muted)]">
                        {student.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                    )}
                  </div>
                  {leaderStatus.isCategoryLeader && (
                    <span className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-[var(--accent-gold)] text-[var(--on-accent)] text-[10px] font-black uppercase tracking-widest shadow-lg whitespace-nowrap">
                      👑 #1 {categoryLabel}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                    <span className="font-mono text-xs px-2.5 py-1 rounded-md bg-[var(--bg-input)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                      {student.rollNumber}
                    </span>
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] border border-[var(--accent-blue-border)]">
                      {student.gender === "MALE" ? "Men's Division" : "Women's Division"}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] text-[var(--accent-gold)] text-[10px] font-bold uppercase tracking-wider">
                      {student.house || "Phoenix House"}
                    </span>
                  </div>

                  <h1 className="font-display text-3xl sm:text-5xl font-black uppercase text-[var(--text-primary)] tracking-tight">
                    {student.name}
                  </h1>

                  <p className="mt-2 font-sans text-xs sm:text-sm text-[var(--text-secondary)]">
                    <Link href={`/schools/${student.school.code}`} className="font-bold text-[var(--text-primary)] hover:text-[var(--accent-gold)]">
                      {student.school.name}
                    </Link>{" "}
                    • {student.year} • {student.department || student.program}
                  </p>

                  {leaderStatus.autoGeneratedHeadline && (
                    <div className="mt-4 p-3.5 rounded-xl bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] flex items-start gap-2.5 text-left">
                      <span className="text-xl shrink-0">👑</span>
                      <div>
                        <span className="block font-sans text-[10px] uppercase font-black tracking-widest text-[var(--accent-gold)]">
                          Category Leader Status
                        </span>
                        <p className="font-sans text-xs sm:text-sm font-semibold text-[var(--text-primary)] mt-0.5 leading-snug">
                          {leaderStatus.autoGeneratedHeadline}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Independent Category Ranks Bar (NO combined overall rank!) */}
              <div className="mt-8 pt-6 border-t border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-2xl p-4 text-center">
                  <span className="font-sans text-[10px] uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                    {categoryLabel} Rank
                  </span>
                  <span
                    className={`font-display text-2xl sm:text-3xl font-black ${
                      ranks.categoryRank === 1 ? "text-[var(--accent-gold)]" : "text-[var(--text-primary)]"
                    }`}
                  >
                    #{ranks.categoryRank}
                  </span>
                  <span className="font-sans text-[10px] text-[var(--text-muted)] block mt-0.5">
                    out of {ranks.categoryTotal} {student.gender === "MALE" ? "sportsmen" : "sportswomen"}
                  </span>
                </div>

                <div className="bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-2xl p-4 text-center">
                  <span className="font-sans text-[10px] uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                    School Division Rank
                  </span>
                  <span
                    className={`font-display text-2xl sm:text-3xl font-black ${
                      ranks.batchRank === 1 ? "text-[var(--accent-gold)]" : "text-[var(--text-primary)]"
                    }`}
                  >
                    #{ranks.batchRank}
                  </span>
                  <span className="font-sans text-[10px] text-[var(--text-muted)] block mt-0.5">
                    in {student.school.short} ({ranks.batchTotal})
                  </span>
                </div>

                <div className="bg-[var(--bg-input)] border border-[var(--border-subtle)] rounded-2xl p-4 text-center">
                  <span className="font-sans text-[10px] uppercase tracking-widest text-[var(--text-muted)] block mb-1">
                    Participation Status
                  </span>
                  <span
                    className={`font-display text-2xl sm:text-3xl font-black ${
                      hasEvents ? "text-[var(--status-success)]" : "text-[var(--text-muted)]"
                    }`}
                  >
                    {hasEvents ? "ACTIVE" : "INACTIVE"}
                  </span>
                  <span className="font-sans text-[10px] text-[var(--text-muted)] block mt-0.5">
                    {student.eventsCount} sub-events entered
                  </span>
                </div>
              </div>
            </div>
          </Reveal>

          {/* Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5 mb-10">
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-center">
              <span className="block font-display text-2xl sm:text-3xl font-black text-[var(--accent-gold)]">
                {student.totalPoints}
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Total Points</span>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-center">
              <div className="font-display text-xl sm:text-2xl font-black text-[var(--medal-gold)]">
                🥇 {student.medals.gold}
              </div>
              <span className="font-sans text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Gold Medals</span>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-center">
              <div className="flex items-center justify-center gap-2 font-display text-lg sm:text-xl font-bold">
                <span className="text-[var(--medal-silver)]">🥈 {student.medals.silver}</span>
                <span className="text-[var(--medal-bronze)]">🥉 {student.medals.bronze}</span>
              </div>
              <span className="font-sans text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Silver &amp; Bronze</span>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-center">
              <span className="block font-display text-xl sm:text-2xl font-bold text-[var(--accent-blue)]">
                {student.fourthPlaces}
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-[var(--text-muted)]">4th Place</span>
            </div>
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 text-center col-span-2 sm:col-span-1">
              <span className="block font-display text-xl sm:text-2xl font-bold text-[var(--status-success)]">
                {student.participationsOnly}
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-[var(--text-muted)]">Participations</span>
            </div>
          </div>

          {/* Formula Breakdown */}
          <Reveal className="mb-10">
            <div className="rounded-3xl border border-[var(--accent-gold-border)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-xl">
              <h3 className="font-display text-lg sm:text-xl font-bold uppercase text-[var(--text-primary)] mb-2">
                How They Got Here — Points Formula Breakdown
              </h3>
              <p className="font-mono text-xs text-[var(--accent-gold)] mb-4">
                {pointsBreakdown.equationText}
              </p>
              {pointsBreakdown.items.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {pointsBreakdown.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3.5 flex items-center justify-between gap-2"
                    >
                      <div>
                        <span className="block font-bold text-xs text-[var(--text-primary)]">{item.eventTitle}</span>
                        <span className="text-[11px] text-[var(--text-muted)]">{item.positionText}</span>
                      </div>
                      <span className="font-mono font-bold text-xs text-[var(--accent-gold)] shrink-0">
                        +{item.pointsAwarded} PTS
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--text-muted)]">No events yet</p>
              )}
            </div>
          </Reveal>

          {/* Grouped Participation History */}
          <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-xl">
            <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)] mb-6">
              Tournament History by Main Event
            </h2>
            {!hasEvents ? (
              <div className="text-center py-12 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)]">
                <p className="font-display text-xl font-bold uppercase text-[var(--text-muted)]">No events yet</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">
                  This athlete has not participated in any recorded sub-events yet.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {groupedHistory.map((group) => (
                  <div
                    key={group.mainEventId}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[var(--border-subtle)]">
                      <div>
                        <h3 className="font-display text-xl font-black uppercase text-[var(--text-primary)]">
                          {group.mainEventName}
                        </h3>
                        <span className="text-xs text-[var(--text-muted)]">
                          {group.mainEventSport} • {group.mainEventDate}
                        </span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] font-mono text-xs font-bold text-[var(--accent-gold)]">
                        {group.mainEventPoints} PTS Subtotal
                      </span>
                    </div>
                    <div className="space-y-2.5">
                      {group.subEvents.map((se) => (
                        <div
                          key={se.subEventId}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <Link
                              href={se.subEventLink}
                              className="font-bold text-sm text-[var(--text-primary)] hover:text-[var(--accent-gold)]"
                            >
                              {se.subEventName}
                            </Link>
                            <p className="text-xs text-[var(--text-muted)]">
                              {se.result} • {se.note}
                            </p>
                          </div>
                          <span className="font-mono font-bold text-xs text-[var(--accent-gold)]">
                            +{se.points} PTS
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
