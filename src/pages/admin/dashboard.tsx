import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import AdminLayout from '@/components/AdminLayout';

interface StandingRow {
  id: string;
  name: string;
  rollNumber: string;
  schoolName: string;
  schoolCode: string;
  totalPoints: number;
  eventsCount: number;
  medals: { gold: number; silver: number; bronze: number };
  rank: number;
}

interface SchoolCategoryRow {
  rank: number;
  id: string;
  code: string;
  name: string;
  short: string;
  color: string;
  category: 'MEN' | 'WOMEN';
  gold: number;
  silver: number;
  bronze: number;
  totalMedals: number;
  totalPoints: number;
  activeAthletes: number;
}

interface MedalSportRow {
  sport: string;
  gold: number;
  silver: number;
  bronze: number;
  points: number;
}

interface AnalyticsData {
  overview: {
    athletes: number;
    activeParticipants: number;
    events: number;
    verifiedEvents: number;
    activeSports: number;
    totalParticipations: number;
    totalPoints: number;
    goldMedals: number;
    silverMedals: number;
    bronzeMedals: number;
    reconciled: boolean;
    liveEvent: { title: string; eventName: string; status: string } | null;
  };
  menChampion: StandingRow | null;
  womenChampion: StandingRow | null;
  menStandings: StandingRow[];
  womenStandings: StandingRow[];
  menSchoolStandings: SchoolCategoryRow[];
  womenSchoolStandings: SchoolCategoryRow[];
  charts: {
    medalsBySport: MedalSportRow[];
    participationByGender: { gender: string; count: number }[];
    participationBySchool: {
      school: string;
      code: string;
      count: number;
      totalStudents: number;
      points: number;
      medals: number;
    }[];
  };
}

export default function AdminDashboard() {
  const router = useRouter();
  const { data: session, status } = useSession({
    required: true,
    onUnauthenticated() {
      router.push('/admin/login');
    },
  });

  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [schoolDivisionTab, setSchoolDivisionTab] = useState<'MEN' | 'WOMEN'>('MEN');

  useEffect(() => {
    if (status === 'authenticated') {
      fetchAnalytics();
    }
  }, [status]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/analytics');
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e) {
      console.error('Analytics fetch failed:', e);
    } finally {
      setLoading(false);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <AdminLayout title="Command Center | UAi Sports Club">
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-[var(--text-muted)]">
          <span className="material-symbols-outlined text-4xl animate-spin text-[var(--accent-gold)]">
            progress_activity
          </span>
          <p className="text-sm font-semibold">Loading Command Center analytics...</p>
        </div>
      </AdminLayout>
    );
  }

  if (!analytics) {
    return (
      <AdminLayout title="Command Center | UAi Sports Club">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-10 text-center">
          <p className="text-base font-bold text-[var(--text-primary)] mb-2">
            Could not load analytics right now.
          </p>
          <button
            onClick={fetchAnalytics}
            className="mt-2 px-5 py-2.5 rounded-xl bg-[var(--accent-blue)] text-[var(--on-accent)] text-xs font-bold uppercase tracking-wider"
          >
            Retry
          </button>
        </div>
      </AdminLayout>
    );
  }

  const { overview, menStandings, womenStandings, menSchoolStandings, womenSchoolStandings, charts } =
    analytics;
  const activeSchoolRows = schoolDivisionTab === 'MEN' ? menSchoolStandings : womenSchoolStandings;
  const maxSportPoints = Math.max(...charts.medalsBySport.map((m) => m.points), 1);

  return (
    <AdminLayout title="Command Center | UAi Sports Club">
      <div className="space-y-8">
        {/* HEADER */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 border-b border-[var(--border-subtle)] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] px-3 py-1 mb-3">
              <span className="material-symbols-outlined text-xs text-[var(--accent-gold)]">shield_person</span>
              <span className="text-[11px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                Welcome, {session?.user?.name || 'Admin'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-[var(--text-primary)]">
              <span className="normal-case">UAi</span> Sports Command Center
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Manage athletes via exact master Excel format, separate Men&apos;s &amp; Women&apos;s championships, and audit medals.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {overview.liveEvent && (
              <Link
                href="/admin/broadcasts"
                className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 bg-[var(--status-live-tint)] border border-[var(--status-live)]/40 text-xs font-bold text-[var(--status-live)]"
              >
                <span className="w-2 h-2 rounded-full bg-[var(--status-live)] animate-pulse" />
                Live: {overview.liveEvent.eventName}
              </Link>
            )}
            <Link
              href="/admin/students"
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 bg-[var(--accent-blue)] text-[var(--on-accent)] text-xs font-bold uppercase tracking-wider shadow-sm hover:opacity-95 transition-opacity"
            >
              <span className="material-symbols-outlined text-base">upload_file</span>
              Import Excel Roster
            </Link>
            <Link
              href="/admin/results"
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 bg-[var(--accent-gold)] text-[var(--on-accent)] text-xs font-bold uppercase tracking-wider shadow-sm hover:opacity-95 transition-opacity"
            >
              <span className="material-symbols-outlined text-base">emoji_events</span>
              Enter Match Results
            </Link>
          </div>
        </div>

        {/* FUTURE BATCH HANDOFF QUICK-START WORKFLOW */}
        <section className="rounded-2xl border border-[var(--accent-blue-border)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-[var(--accent-blue)] flex items-center gap-2">
                <span className="material-symbols-outlined text-lg">auto_awesome</span>
                4-Step Tournament Setup &amp; Batch Handover Guide
              </h2>
              <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                Easy workflow for every incoming Sports Committee batch — click any step to open its tool directly.
              </p>
            </div>
            <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[var(--status-success-tint)] text-[var(--status-success)] self-start sm:self-center">
              {overview.reconciled ? 'Audit Reconciled (0 Errors)' : 'Check Audit'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {[
              {
                step: '1',
                title: 'Upload Master Excel',
                desc: 'Use Student_Data_for_Website format (Sr. No, Name , Registration Id, Gender, School Name...).',
                href: '/admin/students',
                icon: 'table_view',
              },
              {
                step: '2',
                title: 'Configure Sports & Events',
                desc: 'Add Badminton, Football, Athletics, Chess, etc. strictly split as MEN or WOMEN.',
                href: '/admin/events',
                icon: 'event',
              },
              {
                step: '3',
                title: 'Record Podium & Medals',
                desc: 'Pick 1st (10), 2nd (7), 3rd (5), 4th (3), or Participated (1) by Student ID.',
                href: '/admin/results',
                icon: 'military_tech',
              },
              {
                step: '4',
                title: 'Verify Point Rules',
                desc: 'Points config auto-recalculates Men & Women leaderboards and School totals.',
                href: '/admin/rules',
                icon: 'rule',
              },
            ].map((item) => (
              <Link
                key={item.step}
                href={item.href}
                className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-raised)] hover:border-[var(--accent-gold-border)] p-4 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-[var(--bg-card)] text-[var(--accent-gold)] border border-[var(--border-subtle)]">
                      Step {item.step}
                    </span>
                    <span className="material-symbols-outlined text-lg text-[var(--accent-blue)] group-hover:translate-x-0.5 transition-transform">
                      {item.icon}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-[var(--text-primary)]">{item.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] mt-1 leading-relaxed">{item.desc}</p>
                </div>
                <span className="mt-3 text-[11px] font-bold text-[var(--accent-blue)] inline-flex items-center gap-1">
                  Open tool
                  <span className="material-symbols-outlined text-xs">arrow_forward</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* KPI OVERVIEW */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Active Athletes
              </span>
              <span className="material-symbols-outlined text-xl text-[var(--accent-blue)]">groups</span>
            </div>
            <p className="text-3xl font-black text-[var(--text-primary)] tabular-nums">
              {overview.activeParticipants}
              <span className="text-sm font-semibold text-[var(--text-muted)] ml-1.5">
                / {overview.athletes}
              </span>
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              {overview.totalParticipations} event entries recorded
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Events &amp; Sports
              </span>
              <span className="material-symbols-outlined text-xl text-[var(--accent-gold)]">stadium</span>
            </div>
            <p className="text-3xl font-black text-[var(--text-primary)] tabular-nums">
              {overview.events}
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Across {overview.activeSports} active sports categories
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Total Points Awarded
              </span>
              <span className="material-symbols-outlined text-xl text-[var(--status-success)]">scoreboard</span>
            </div>
            <p className="text-3xl font-black text-[var(--text-primary)] tabular-nums">
              {overview.totalPoints}
            </p>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              10 / 7 / 5 / 3 / 1 single-source scoring
            </p>
          </div>

          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Podium Medals
              </span>
              <span className="material-symbols-outlined text-xl text-[var(--medal-gold)]">workspace_premium</span>
            </div>
            <p className="text-3xl font-black text-[var(--text-primary)] tabular-nums">
              {overview.goldMedals + overview.silverMedals + overview.bronzeMedals}
            </p>
            <div className="flex items-center gap-3 text-xs font-bold mt-1">
              <span className="text-[var(--medal-gold)]">{overview.goldMedals} Gold</span>
              <span className="text-[var(--medal-silver)]">{overview.silverMedals} Silver</span>
              <span className="text-[var(--medal-bronze)]">{overview.bronzeMedals} Bronze</span>
            </div>
          </div>
        </div>

        {/* SEPARATED MEN'S & WOMEN'S STANDINGS (NEVER MIXED) */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {[
            {
              title: "Men's Division Top Athletes",
              badge: 'MEN CATEGORY',
              rows: menStandings.slice(0, 6),
              accentClass: 'text-[var(--accent-blue)]',
              badgeClass: 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] border-[var(--accent-blue-border)]',
            },
            {
              title: "Women's Division Top Athletes",
              badge: 'WOMEN CATEGORY',
              rows: womenStandings.slice(0, 6),
              accentClass: 'text-[var(--accent-gold)]',
              badgeClass: 'bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] border-[var(--accent-gold-border)]',
            },
          ].map((division) => (
            <section
              key={division.badge}
              className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-[var(--border-subtle)]">
                <div>
                  <span
                    className={`inline-block text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full border mb-1.5 ${division.badgeClass}`}
                  >
                    {division.badge}
                  </span>
                  <h2 className="text-lg font-black text-[var(--text-primary)]">{division.title}</h2>
                </div>
                <Link
                  href="/leaderboard"
                  className="text-xs font-bold text-[var(--accent-blue)] hover:underline shrink-0"
                >
                  Full Table &rarr;
                </Link>
              </div>

              <div className="space-y-2.5">
                {division.rows.map((athlete) => (
                  <div
                    key={athlete.id}
                    className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] px-3.5 py-2.5"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                          athlete.rank === 1
                            ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                            : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                        }`}
                      >
                        #{athlete.rank}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                          {athlete.name}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">
                          {athlete.rollNumber} • {athlete.schoolName}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 text-right">
                      <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-bold">
                        <span className="text-[var(--medal-gold)]">{athlete.medals.gold}G</span>
                        <span className="text-[var(--medal-silver)]">{athlete.medals.silver}S</span>
                        <span className="text-[var(--medal-bronze)]">{athlete.medals.bronze}B</span>
                      </div>
                      <span className={`text-sm font-black tabular-nums ${division.accentClass}`}>
                        {athlete.totalPoints} pts
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* SCHOOL STANDINGS BY DIVISION + MEDALS BY SPORT */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {/* School Standings (Separated Men / Women) */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="text-lg font-black text-[var(--text-primary)]">
                  Department &amp; School Standings
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Participating schools shown first; non-participating schools listed with 0 pts.
                </p>
              </div>
              <div className="inline-flex rounded-xl bg-[var(--bg-raised)] p-1 border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setSchoolDivisionTab('MEN')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    schoolDivisionTab === 'MEN'
                      ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Men&apos;s
                </button>
                <button
                  type="button"
                  onClick={() => setSchoolDivisionTab('WOMEN')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                    schoolDivisionTab === 'WOMEN'
                      ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Women&apos;s
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {activeSchoolRows.map((row) => (
                <div
                  key={row.code}
                  className="flex items-center justify-between gap-3 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: row.color }}
                      />
                      <p className="text-sm font-bold text-[var(--text-primary)] truncate">
                        {row.name}
                      </p>
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5 pl-4.5">
                      {row.activeAthletes > 0
                        ? `${row.activeAthletes} participating athletes • Rank #${row.rank}`
                        : '0 participants yet'}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-black text-[var(--text-primary)] tabular-nums">
                      {row.totalPoints} pts
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] font-semibold">
                      {row.gold}G • {row.silver}S • {row.bronze}B
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Points & Medals by Sport */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border-subtle)]">
              <div>
                <h2 className="text-lg font-black text-[var(--text-primary)]">
                  Points &amp; Medals by Sport
                </h2>
                <p className="text-xs text-[var(--text-secondary)]">
                  Audited totals across all recorded sub-events
                </p>
              </div>
              <Link
                href="/admin/events"
                className="text-xs font-bold text-[var(--accent-blue)] hover:underline"
              >
                Manage Sports &rarr;
              </Link>
            </div>

            <div className="space-y-4">
              {charts.medalsBySport.map((m) => (
                <div key={m.sport} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-[var(--text-primary)]">{m.sport}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-[var(--medal-gold)]">{m.gold}G</span>
                      <span className="text-[var(--medal-silver)]">{m.silver}S</span>
                      <span className="text-[var(--medal-bronze)]">{m.bronze}B</span>
                      <span className="text-[var(--accent-blue)] font-black tabular-nums">
                        {m.points} pts
                      </span>
                    </div>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--bg-raised)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-gold)] transition-all duration-500"
                      style={{ width: `${Math.max(4, Math.round((m.points / maxSportPoints) * 100))}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
