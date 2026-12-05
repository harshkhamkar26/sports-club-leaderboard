import React, { useState, useMemo } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useSession } from 'next-auth/react';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import Reveal from '@/components/cinema/Reveal';
import {
  getSchoolsDrillDownSummary,
  SchoolsFullSummary,
  SchoolDrillDownCard,
  SportCatalogItem,
  EventCategory,
} from '@/lib/tournamentEngine';
import { readSportsCatalogLive, readEventRecordsLive } from '@/lib/dataStore';

export async function getServerSideProps() {
  try {
    const sports = readSportsCatalogLive();
    const events = readEventRecordsLive();
    const summary = getSchoolsDrillDownSummary(sports, events);
    return {
      props: {
        initialSummary: JSON.parse(JSON.stringify(summary)),
      },
    };
  } catch (error) {
    console.error('Failed to build schools drill-down:', error);
    return {
      props: {
        initialSummary: {
          schools: [],
          sportsCatalog: [],
          menSchoolStandings: [],
          womenSchoolStandings: [],
          reconciliation: {
            isValid: false,
            errors: ['Failed to load school summary data.'],
            menTotals: { byEvent: { gold: 0, silver: 0, bronze: 0, total: 0 }, bySport: { gold: 0, silver: 0, bronze: 0, total: 0 }, bySchool: { gold: 0, silver: 0, bronze: 0, total: 0 } },
            womenTotals: { byEvent: { gold: 0, silver: 0, bronze: 0, total: 0 }, bySport: { gold: 0, silver: 0, bronze: 0, total: 0 }, bySchool: { gold: 0, silver: 0, bronze: 0, total: 0 } },
          },
        },
      },
    };
  }
}

export function SchoolsDrillDownView({
  initialSummary,
  initialSelectedSchoolCode = null,
}: {
  initialSummary: SchoolsFullSummary;
  initialSelectedSchoolCode?: string | null;
}) {
  const { data: session } = useSession();
  const isAdmin = Boolean(session?.user);

  const [summary, setSummary] = useState<SchoolsFullSummary>(initialSummary);
  const [selectedSchoolCode, setSelectedSchoolCode] = useState<string | null>(initialSelectedSchoolCode);
  const [detailTab, setDetailTab] = useState<'sports' | 'participation'>('sports');
  const [expandedSportId, setExpandedSportId] = useState<string | null>(
    initialSummary.sportsCatalog[0]?.id || null
  );
  const [expandedParticipantsEventId, setExpandedParticipantsEventId] = useState<string | null>(null);
  const [sportCategoryFilter, setSportCategoryFilter] = useState<'ALL' | EventCategory>('ALL');

  // Participation Register Filters
  const [regSearch, setRegSearch] = useState('');
  const [regCategory, setRegCategory] = useState<'ALL' | EventCategory>('ALL');
  const [regSport, setRegSport] = useState<string>('ALL');
  const [regStatus, setRegStatus] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  // Admin Editable Sports Catalog State
  const [showAddSport, setShowAddSport] = useState(false);
  const [newSportName, setNewSportName] = useState('');
  const [newSportIcon, setNewSportIcon] = useState('emoji_events');
  const [newSportTeam, setNewSportTeam] = useState(false);
  const [sportSaving, setSportSaving] = useState(false);
  const [sportMessage, setSportMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const selectedSchool: SchoolDrillDownCard | null = useMemo(() => {
    if (!selectedSchoolCode) return null;
    return summary.schools.find((s) => s.code === selectedSchoolCode) || null;
  }, [summary.schools, selectedSchoolCode]);

  const refreshSummary = async () => {
    const res = await fetch('/api/schools/summary');
    if (res.ok) {
      const fresh = (await res.json()) as SchoolsFullSummary;
      setSummary(fresh);
    }
  };

  const handleAddSport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSportName.trim()) return;
    setSportSaving(true);
    setSportMessage(null);
    try {
      const res = await fetch('/api/sports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newSportName.trim(),
          icon: newSportIcon,
          isTeamSport: newSportTeam,
          isActive: true,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSportMessage({ type: 'err', text: data.error || 'Could not add sport.' });
      } else {
        setNewSportName('');
        setShowAddSport(false);
        setSportMessage({ type: 'ok', text: `Added sport "${data.data.name}" to active catalog.` });
        await refreshSummary();
      }
    } catch {
      setSportMessage({ type: 'err', text: 'Network error while saving sport.' });
    } finally {
      setSportSaving(false);
    }
  };

  const handleDeleteSport = async (sport: SportCatalogItem) => {
    if (!confirm(`Remove "${sport.name}" from the editable sports catalog?`)) return;
    try {
      const res = await fetch(`/api/sports?id=${encodeURIComponent(sport.id)}`, { method: 'DELETE' });
      if (res.ok) {
        await refreshSummary();
      }
    } catch {
      // ignore
    }
  };

  const filteredRegister = useMemo(() => {
    if (!selectedSchool) return [];
    let rows = selectedSchool.studentRegister;
    if (regCategory !== 'ALL') {
      rows = rows.filter((r) => r.category === regCategory);
    }
    if (regSport !== 'ALL') {
      rows = rows.filter((r) => r.sportsParticipated.includes(regSport));
    }
    if (regStatus === 'ACTIVE') {
      rows = rows.filter((r) => r.isActive);
    } else if (regStatus === 'INACTIVE') {
      rows = rows.filter((r) => !r.isActive);
    }
    if (regSearch.trim()) {
      const q = regSearch.trim().toLowerCase();
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.rollNumber.toLowerCase().includes(q) ||
          r.className.toLowerCase().includes(q)
      );
    }
    return rows;
  }, [selectedSchool, regCategory, regSport, regStatus, regSearch]);

  const handleExportCsv = () => {
    if (!selectedSchool) return;
    const params = new URLSearchParams({
      schoolCode: selectedSchool.code,
      sport: regSport,
      category: regCategory,
      status: regStatus === 'ACTIVE' ? 'active' : regStatus === 'INACTIVE' ? 'inactive' : 'ALL',
      search: regSearch,
      format: 'csv',
    });
    window.location.href = `/api/schools/participation?${params.toString()}`;
  };

  const { reconciliation } = summary;

  return (
    <Layout title="Schools, Sports & Participation | UAi Sports Club">
      <Head>
        <meta name="theme-color" content="#141B2D" />
      </Head>
      <CinematicBackground tone="race" />

      <div className="relative z-10 w-full min-h-screen pt-28 pb-24 px-4 sm:px-6 md:px-10">
        <div className="mx-auto max-w-[1400px]">
          {/* Header */}
          <Reveal className="text-center mb-10">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.4em] text-[var(--accent-gold)] mb-3">
              <span className="normal-case">UAi</span> Schools Championship Hub
            </p>
            <h1 className="font-display text-4xl sm:text-5xl md:text-7xl font-black uppercase text-[var(--text-primary)] tracking-tight">
              {selectedSchool ? selectedSchool.name : 'Campus Schools & Sports'}
            </h1>
            <p className="mt-3 font-sans text-xs sm:text-sm font-light text-[var(--text-secondary)] max-w-2xl mx-auto">
              Drill down into every school&apos;s sports disciplines, Men&apos;s &amp; Women&apos;s event results, derived medal tallies, and student participation tracking.
            </p>
          </Reveal>

          {/* Reconciliation Integrity Strip */}
          <div
            className={`mb-8 rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              reconciliation.isValid
                ? 'border-[var(--status-success)]/30 bg-[var(--status-success-tint)]'
                : 'border-[var(--status-live)]/40 bg-[var(--status-live-tint)]'
            }`}
          >
            <div className="flex items-start sm:items-center gap-3">
              <span
                className={`material-symbols-outlined text-xl shrink-0 ${
                  reconciliation.isValid ? 'text-[var(--status-success)]' : 'text-[var(--status-live)]'
                }`}
              >
                {reconciliation.isValid ? 'verified' : 'error'}
              </span>
              <div className="text-xs font-sans">
                {reconciliation.isValid ? (
                  <p className="text-[var(--text-primary)] font-semibold">
                    Medal Roll-Up Verified (Event → Sport → School → Men/Women Totals Reconciled)
                  </p>
                ) : (
                  <div className="text-[var(--status-live)] font-bold">
                    <p>Reconciliation Validation Error:</p>
                    <ul className="list-disc pl-4 mt-1 font-normal">
                      {reconciliation.errors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <p className="text-[var(--text-muted)] text-[11px] mt-0.5">
                  Team events award 1 medal per team • Individual events award 1 medal per athlete • Men&apos;s Total:{' '}
                  {reconciliation.menTotals.bySchool.gold}G {reconciliation.menTotals.bySchool.silver}S{' '}
                  {reconciliation.menTotals.bySchool.bronze}B | Women&apos;s Total:{' '}
                  {reconciliation.womenTotals.bySchool.gold}G {reconciliation.womenTotals.bySchool.silver}S{' '}
                  {reconciliation.womenTotals.bySchool.bronze}B
                </p>
              </div>
            </div>
            <Link
              href="/leaderboard"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[var(--accent-gold)] hover:bg-[var(--bg-raised)] shrink-0"
            >
              <span>Men&apos;s &amp; Women&apos;s Standings</span>
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </Link>
          </div>

          <AnimatePresence mode="wait">
            {/* ════════════════════════════════════════════════════════════════
                VIEW A: SCHOOLS LIST CARDS
               ════════════════════════════════════════════════════════════════ */}
            {!selectedSchool ? (
              <motion.div
                key="schools-list"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {summary.schools.map((school) => (
                    <button
                      key={school.code}
                      type="button"
                      onClick={() => {
                        setSelectedSchoolCode(school.code);
                        setDetailTab('sports');
                        setRegSearch('');
                        setRegCategory('ALL');
                        setRegSport('ALL');
                        setRegStatus('ALL');
                      }}
                      className="group text-left rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] hover:border-[var(--accent-gold-border)] p-6 transition-all duration-300 shadow-xl flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-4">
                          <span
                            className="px-3 py-1 rounded-lg text-[11px] font-mono font-bold uppercase tracking-wider border"
                            style={{
                              borderColor: `${school.color}55`,
                              backgroundColor: `${school.color}20`,
                              color: school.color,
                            }}
                          >
                            {school.code}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-gold)] group-hover:translate-x-0.5 transition-transform">
                            <span>Open Drill-Down</span>
                            <span className="material-symbols-outlined text-sm">chevron_right</span>
                          </span>
                        </div>

                        <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)] group-hover:text-[var(--accent-gold)] transition-colors">
                          {school.name}
                        </h2>

                        {/* Active Participation Stats */}
                        <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-3 text-center">
                          <div>
                            <span className="block font-display text-xl font-black text-[var(--status-success)]">
                              {school.activeCount}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              Active
                            </span>
                          </div>
                          <div>
                            <span className="block font-display text-xl font-black text-[var(--text-primary)]">
                              {school.totalRegistered}
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              Registered
                            </span>
                          </div>
                          <div>
                            <span className="block font-display text-xl font-black text-[var(--accent-blue)]">
                              {school.participationPct}%
                            </span>
                            <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                              Rate
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Derived Category Medals (Men & Women Separate) */}
                      <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold uppercase tracking-wider text-[var(--accent-blue)]">
                            Men&apos;s Medals
                          </span>
                          <div className="flex items-center gap-2.5 font-mono font-bold">
                            <span className="text-[var(--medal-gold)]">🥇 {school.menMedals.gold}</span>
                            <span className="text-[var(--medal-silver)]">🥈 {school.menMedals.silver}</span>
                            <span className="text-[var(--medal-bronze)]">🥉 {school.menMedals.bronze}</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                            Women&apos;s Medals
                          </span>
                          <div className="flex items-center gap-2.5 font-mono font-bold">
                            <span className="text-[var(--medal-gold)]">🥇 {school.womenMedals.gold}</span>
                            <span className="text-[var(--medal-silver)]">🥈 {school.womenMedals.silver}</span>
                            <span className="text-[var(--medal-bronze)]">🥉 {school.womenMedals.bronze}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              /* ════════════════════════════════════════════════════════════════
                 VIEW B: SCHOOL DETAIL DRILL-DOWN (SAME TAB + BACK BUTTON)
                 ════════════════════════════════════════════════════════════════ */
              <motion.div
                key={`school-detail-${selectedSchool.code}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.25 }}
                className="space-y-8"
              >
                {/* Back Button & School Metrics Summary */}
                <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-xl">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[var(--border-subtle)]">
                    <button
                      type="button"
                      onClick={() => setSelectedSchoolCode(null)}
                      className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] hover:bg-[var(--bg-raised)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--text-primary)] self-start"
                    >
                      <span className="material-symbols-outlined text-base">arrow_back</span>
                      <span>Back to All Schools</span>
                    </button>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailTab('sports')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                          detailTab === 'sports'
                            ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                            : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-raised)]'
                        }`}
                      >
                        All Sports &amp; Events ({selectedSchool.sports.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailTab('participation')}
                        className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                          detailTab === 'participation'
                            ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                            : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-raised)]'
                        }`}
                      >
                        Student Register &amp; Participation ({selectedSchool.totalRegistered})
                      </button>
                    </div>
                  </div>

                  {/* School KPIs */}
                  <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 text-center">
                      <span className="block font-display text-2xl font-black text-[var(--text-primary)]">
                        {selectedSchool.totalRegistered}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Total Registered
                      </span>
                    </div>
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 text-center">
                      <span className="block font-display text-2xl font-black text-[var(--status-success)]">
                        {selectedSchool.activeCount}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Active (Distinct)
                      </span>
                    </div>
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 text-center">
                      <span className="block font-display text-2xl font-black text-[var(--status-warning)]">
                        {selectedSchool.inactiveCount}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Inactive (0 Events)
                      </span>
                    </div>
                    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 text-center">
                      <span className="block font-display text-2xl font-black text-[var(--accent-blue)]">
                        {selectedSchool.participationPct}%
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                        Participation %
                      </span>
                    </div>
                    <div className="rounded-2xl border border-[var(--accent-blue-border)] bg-[var(--accent-blue-tint)] p-4 text-center">
                      <div className="font-mono text-sm font-black text-[var(--text-primary)]">
                        🥇{selectedSchool.menMedals.gold} 🥈{selectedSchool.menMedals.silver} 🥉
                        {selectedSchool.menMedals.bronze}
                      </div>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--accent-blue)] block mt-1">
                        Men&apos;s Medals
                      </span>
                    </div>
                    <div className="rounded-2xl border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] p-4 text-center">
                      <div className="font-mono text-sm font-black text-[var(--text-primary)]">
                        🥇{selectedSchool.womenMedals.gold} 🥈{selectedSchool.womenMedals.silver} 🥉
                        {selectedSchool.womenMedals.bronze}
                      </div>
                      <span className="text-[10px] uppercase tracking-wider text-[var(--accent-gold)] block mt-1">
                        Women&apos;s Medals
                      </span>
                    </div>
                  </div>
                </div>

                {/* ── TAB 1: ALL SPORTS & EVENTS DRILL-DOWN ── */}
                {detailTab === 'sports' && (
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]">
                          All Campus Sports ({selectedSchool.sports.length})
                        </h2>
                        <p className="text-xs text-[var(--text-muted)]">
                          Expand any sport to inspect Men&apos;s and Women&apos;s events, participants, podium results, and derived school medals.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {(['ALL', 'MEN', 'WOMEN'] as const).map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => setSportCategoryFilter(cat)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider ${
                              sportCategoryFilter === cat
                                ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]'
                                : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
                            }`}
                          >
                            {cat === 'ALL' ? 'Both Categories' : cat === 'MEN' ? "Men's Events" : "Women's Events"}
                          </button>
                        ))}
                        {isAdmin && (
                          <button
                            type="button"
                            onClick={() => setShowAddSport((v) => !v)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent-gold)] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[var(--on-accent)]"
                          >
                            <span className="material-symbols-outlined text-sm">add</span>
                            <span>Add Sport</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {sportMessage && (
                      <div
                        className={`rounded-xl border p-3 text-xs font-semibold ${
                          sportMessage.type === 'ok'
                            ? 'border-[var(--status-success)]/40 bg-[var(--status-success-tint)] text-[var(--status-success)]'
                            : 'border-[var(--status-live)]/40 bg-[var(--status-live-tint)] text-[var(--status-live)]'
                        }`}
                      >
                        {sportMessage.text}
                      </div>
                    )}

                    {/* Admin-Editable Add Sport Panel */}
                    {isAdmin && showAddSport && (
                      <form
                        onSubmit={handleAddSport}
                        className="rounded-2xl border border-[var(--accent-gold-border)] bg-[var(--bg-card)] p-4 flex flex-wrap items-end gap-3"
                      >
                        <div className="flex-1 min-w-[200px]">
                          <label className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                            Sport Name
                          </label>
                          <input
                            type="text"
                            value={newSportName}
                            onChange={(e) => setNewSportName(e.target.value)}
                            placeholder="e.g. Squash or Throwball"
                            required
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <div className="w-40">
                          <label className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)] mb-1">
                            Material Icon
                          </label>
                          <input
                            type="text"
                            value={newSportIcon}
                            onChange={(e) => setNewSportIcon(e.target.value)}
                            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3 py-2 text-xs text-[var(--text-primary)]"
                          />
                        </div>
                        <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)] py-2">
                          <input
                            type="checkbox"
                            checked={newSportTeam}
                            onChange={(e) => setNewSportTeam(e.target.checked)}
                          />
                          <span>Default Team Sport</span>
                        </label>
                        <button
                          type="submit"
                          disabled={sportSaving}
                          className="rounded-xl bg-[var(--accent-gold)] px-4 py-2 text-xs font-bold uppercase text-[var(--on-accent)]"
                        >
                          {sportSaving ? 'Saving...' : 'Save Sport'}
                        </button>
                      </form>
                    )}

                    {/* Sports Accordion */}
                    <div className="space-y-3">
                      {selectedSchool.sports.map((spBlock) => {
                        const isExpanded = expandedSportId === spBlock.sport.id;
                        const visibleEvents = spBlock.events.filter(
                          (ev) => sportCategoryFilter === 'ALL' || ev.category === sportCategoryFilter
                        );

                        return (
                          <div
                            key={spBlock.sport.id}
                            className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] overflow-hidden"
                          >
                            <div className="flex items-center justify-between gap-4 p-4 sm:p-5 hover:bg-[var(--bg-raised)] transition-colors">
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedSportId(isExpanded ? null : spBlock.sport.id)
                                }
                                className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left"
                              >
                                <div className="flex items-center gap-3">
                                  <span className="h-10 w-10 rounded-xl border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] flex items-center justify-center text-[var(--accent-gold)]">
                                    <span className="material-symbols-outlined text-xl">
                                      {spBlock.sport.icon}
                                    </span>
                                  </span>
                                  <div>
                                    <h3 className="font-display text-xl font-black uppercase text-[var(--text-primary)]">
                                      {spBlock.sport.name}
                                    </h3>
                                    <p className="text-[11px] text-[var(--text-muted)]">
                                      {visibleEvents.length} event{visibleEvents.length === 1 ? '' : 's'} •{' '}
                                      {spBlock.schoolActiveStudentsInSport} active {selectedSchool.code} participants
                                    </p>
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
                                  <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-blue-tint)] border border-[var(--accent-blue-border)] text-[var(--text-primary)]">
                                    Men: 🥇{spBlock.menMedals.gold} 🥈{spBlock.menMedals.silver} 🥉
                                    {spBlock.menMedals.bronze}
                                  </span>
                                  <span className="px-2.5 py-1 rounded-lg bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] text-[var(--text-primary)]">
                                    Women: 🥇{spBlock.womenMedals.gold} 🥈{spBlock.womenMedals.silver} 🥉
                                    {spBlock.womenMedals.bronze}
                                  </span>
                                  <span className="material-symbols-outlined text-[var(--text-muted)]">
                                    {isExpanded ? 'expand_less' : 'expand_more'}
                                  </span>
                                </div>
                              </button>
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSport(spBlock.sport)}
                                  title="Delete sport from catalog"
                                  className="p-2 rounded-lg text-[var(--status-live)] hover:bg-[var(--status-live-tint)]"
                                >
                                  <span className="material-symbols-outlined text-base">delete</span>
                                </button>
                              )}
                            </div>

                            {/* Expanded Events List */}
                            {isExpanded && (
                              <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-input)] p-4 sm:p-5 space-y-4">
                                {visibleEvents.length === 0 ? (
                                  <p className="text-xs text-[var(--text-muted)] text-center py-4">
                                    No events scheduled yet under this filter. Admins can add events in Admin Operations.
                                  </p>
                                ) : (
                                  visibleEvents.map((ev) => {
                                    const schoolParticipantsInEvent = ev.participants.filter(
                                      (p) => p.schoolCode === selectedSchool.code
                                    );
                                    const showAllP = expandedParticipantsEventId === ev.id;

                                    return (
                                      <div
                                        key={ev.id}
                                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5 space-y-4"
                                      >
                                        {/* Event Metadata Header */}
                                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                                          <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                                              <span
                                                className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider border ${
                                                  ev.category === 'MEN'
                                                    ? 'bg-[var(--accent-blue-tint)] border-[var(--accent-blue-border)] text-[var(--accent-blue)]'
                                                    : 'bg-[var(--accent-gold-tint)] border-[var(--accent-gold-border)] text-[var(--accent-gold)]'
                                                }`}
                                              >
                                                {ev.category === 'MEN' ? "Men's Category" : "Women's Category"}
                                              </span>
                                              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-[var(--border-subtle)] bg-[var(--bg-raised)] text-[var(--text-secondary)]">
                                                {ev.eventType === 'TEAM' ? 'Team Event (1 Medal/Team)' : 'Individual Event'}
                                              </span>
                                              <span
                                                className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                                  ev.status === 'COMPLETED'
                                                    ? 'bg-[var(--status-success-tint)] border-[var(--status-success)]/40 text-[var(--status-success)]'
                                                    : ev.status === 'ONGOING'
                                                    ? 'bg-[var(--status-warning-tint)] border-[var(--status-warning)]/40 text-[var(--status-warning)]'
                                                    : 'bg-[var(--status-info-tint)] border-[var(--status-info)]/40 text-[var(--status-info)]'
                                                }`}
                                              >
                                                {ev.status}
                                              </span>
                                            </div>
                                            <h4 className="font-display text-xl font-black uppercase text-[var(--text-primary)]">
                                              {ev.name}
                                            </h4>
                                            <p className="text-xs text-[var(--text-muted)] mt-0.5">
                                              {ev.sportName} • {ev.date} • {ev.venue}
                                            </p>
                                          </div>

                                          <div className="flex items-center gap-4 text-xs">
                                            <div className="text-right">
                                              <span className="block font-mono font-bold text-[var(--text-primary)]">
                                                {schoolParticipantsInEvent.length} from {selectedSchool.code}
                                              </span>
                                              <span className="text-[11px] text-[var(--text-muted)]">
                                                {ev.totalParticipantsCount} total campus entries
                                              </span>
                                            </div>
                                          </div>
                                        </div>

                                        {/* Results Grid (1st Gold, 2nd Silver, 3rd Bronze) */}
                                        <div>
                                          <h5 className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                                            Official Results &amp; Medal Winners
                                          </h5>
                                          {ev.results.length === 0 ? (
                                            <p className="text-xs text-[var(--text-muted)] italic">
                                              {ev.status === 'COMPLETED'
                                                ? 'Participation event concluded (< 3 finishers recorded).'
                                                : `Status: ${ev.status} — Results will appear here once finalized.`}
                                            </p>
                                          ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                              {ev.results.map((r, rIdx) => (
                                                <div
                                                  key={rIdx}
                                                  className={`rounded-xl border p-3 flex items-center justify-between gap-2 ${
                                                    r.schoolCode === selectedSchool.code
                                                      ? 'border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)]'
                                                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)]'
                                                  }`}
                                                >
                                                  <div className="min-w-0">
                                                    <div className="flex items-center gap-2 text-xs font-bold">
                                                      <span
                                                        className={
                                                          r.medal === 'GOLD'
                                                            ? 'text-[var(--medal-gold)]'
                                                            : r.medal === 'SILVER'
                                                            ? 'text-[var(--medal-silver)]'
                                                            : r.medal === 'BRONZE'
                                                            ? 'text-[var(--medal-bronze)]'
                                                            : 'text-[var(--text-muted)]'
                                                        }
                                                      >
                                                        {r.position === 1
                                                          ? '🥇 1st (Gold)'
                                                          : r.position === 2
                                                          ? '🥈 2nd (Silver)'
                                                          : r.position === 3
                                                          ? '🥉 3rd (Bronze)'
                                                          : '4th Place'}
                                                      </span>
                                                      {r.isTeamPlacement && r.teamName && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-raised)] text-[var(--text-secondary)]">
                                                          {r.teamName}
                                                        </span>
                                                      )}
                                                    </div>
                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                                                      {r.winners.map((w, wi) => (
                                                        <React.Fragment key={w.id}>
                                                          <Link
                                                            href={`/athlete/${w.id}`}
                                                            className="hover:text-[var(--accent-gold)] underline decoration-[var(--border-subtle)]"
                                                          >
                                                            {w.name}
                                                          </Link>
                                                          {wi < r.winners.length - 1 && <span>&amp;</span>}
                                                        </React.Fragment>
                                                      ))}
                                                    </div>
                                                  </div>
                                                  <span className="px-2 py-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[10px] font-mono font-bold text-[var(--text-secondary)] shrink-0">
                                                    {r.schoolCode}
                                                  </span>
                                                </div>
                                              ))}
                                            </div>
                                          )}
                                        </div>

                                        {/* Participants List */}
                                        <div className="pt-2 border-t border-[var(--border-subtle)]">
                                          <div className="flex items-center justify-between gap-2 mb-2">
                                            <span className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                                              {selectedSchool.code} Participants ({schoolParticipantsInEvent.length}) • Total Event ({ev.totalParticipantsCount})
                                            </span>
                                            {ev.participants.length > 0 && (
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setExpandedParticipantsEventId(showAllP ? null : ev.id)
                                                }
                                                className="text-[11px] font-bold text-[var(--accent-blue)] hover:underline"
                                              >
                                                {showAllP
                                                  ? `Show only ${selectedSchool.code}`
                                                  : `View all ${ev.totalParticipantsCount} event participants`}
                                              </button>
                                            )}
                                          </div>
                                          <div className="flex flex-wrap gap-1.5">
                                            {(showAllP ? ev.participants : schoolParticipantsInEvent).length === 0 ? (
                                              <span className="text-xs text-[var(--text-muted)]">
                                                No participants from {selectedSchool.code} entered yet.
                                              </span>
                                            ) : (
                                              (showAllP ? ev.participants : schoolParticipantsInEvent).map((p) => (
                                                <Link
                                                  key={p.id}
                                                  href={`/athlete/${p.id}`}
                                                  className={`px-2.5 py-1 rounded-lg border text-[11px] transition-colors ${
                                                    p.schoolCode === selectedSchool.code
                                                      ? 'border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] text-[var(--text-primary)] font-semibold'
                                                      : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:text-[var(--accent-gold)]'
                                                  }`}
                                                >
                                                  {p.name}{' '}
                                                  <span className="text-[10px] text-[var(--text-muted)]">
                                                    ({p.schoolCode})
                                                  </span>
                                                </Link>
                                              ))
                                            )}
                                          </div>
                                        </div>
                                      </div>
                                    );
                                  })
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* ── TAB 2: SCHOOL STUDENT REGISTER & PARTICIPATION TRACKING ── */}
                {detailTab === 'participation' && (
                  <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-7 space-y-6">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]">
                          {selectedSchool.name} — Student Participation Register
                        </h2>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          Active = participated in 1+ events (distinct count). Inactive = registered with 0 event entries.
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRegStatus('INACTIVE')}
                          className="rounded-xl border border-[var(--status-warning)]/40 bg-[var(--status-warning-tint)] px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-[var(--status-warning)]"
                        >
                          Show Inactive ({selectedSchool.inactiveCount})
                        </button>
                        <button
                          type="button"
                          onClick={handleExportCsv}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[var(--on-accent)]"
                        >
                          <span className="material-symbols-outlined text-sm">download</span>
                          <span>Export CSV ({filteredRegister.length})</span>
                        </button>
                      </div>
                    </div>

                    {/* Filters */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      <input
                        type="text"
                        value={regSearch}
                        onChange={(e) => setRegSearch(e.target.value)}
                        placeholder="Search name, ID, or class..."
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
                      />
                      <select
                        value={regCategory}
                        onChange={(e) => setRegCategory(e.target.value as any)}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                      >
                        <option value="ALL">All Categories (Men &amp; Women)</option>
                        <option value="MEN">Men Only</option>
                        <option value="WOMEN">Women Only</option>
                      </select>
                      <select
                        value={regSport}
                        onChange={(e) => setRegSport(e.target.value)}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                      >
                        <option value="ALL">All Sports</option>
                        {summary.sportsCatalog.map((sp) => (
                          <option key={sp.id} value={sp.name}>
                            {sp.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={regStatus}
                        onChange={(e) => setRegStatus(e.target.value as any)}
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-input)] px-3.5 py-2.5 text-xs text-[var(--text-primary)]"
                      >
                        <option value="ALL">All Statuses (Active &amp; Inactive)</option>
                        <option value="ACTIVE">Active (1+ Events)</option>
                        <option value="INACTIVE">Inactive (0 Events)</option>
                      </select>
                    </div>

                    {/* Register Table */}
                    <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead className="bg-[var(--bg-input)] text-[10px] uppercase tracking-wider text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                          <tr>
                            <th className="py-3 px-4">Student ID</th>
                            <th className="py-3 px-4">Name</th>
                            <th className="py-3 px-4">Class / Year</th>
                            <th className="py-3 px-4">Category</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-center">Events</th>
                            <th className="py-3 px-4">Sports &amp; Medals</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--border-subtle)]">
                          {filteredRegister.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="py-10 text-center text-[var(--text-muted)]">
                                No students match the selected filters.
                              </td>
                            </tr>
                          ) : (
                            filteredRegister.slice(0, 200).map((st) => (
                              <tr key={st.id} className="hover:bg-[var(--bg-raised)] transition-colors">
                                <td className="py-3 px-4 font-mono text-[11px] text-[var(--text-muted)]">
                                  {st.rollNumber}
                                </td>
                                <td className="py-3 px-4 font-bold text-[var(--text-primary)]">
                                  <Link href={`/athlete/${st.id}`} className="hover:text-[var(--accent-gold)]">
                                    {st.name}
                                  </Link>
                                </td>
                                <td className="py-3 px-4 text-[var(--text-secondary)]">{st.className}</td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                      st.category === 'MEN'
                                        ? 'bg-[var(--accent-blue-tint)] text-[var(--accent-blue)]'
                                        : 'bg-[var(--accent-gold-tint)] text-[var(--accent-gold)]'
                                    }`}
                                  >
                                    {st.category === 'MEN' ? 'Men' : 'Women'}
                                  </span>
                                </td>
                                <td className="py-3 px-4">
                                  <span
                                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                                      st.isActive
                                        ? 'bg-[var(--status-success-tint)] text-[var(--status-success)]'
                                        : 'bg-[var(--status-warning-tint)] text-[var(--status-warning)]'
                                    }`}
                                  >
                                    {st.isActive ? 'Active' : 'Inactive'}
                                  </span>
                                </td>
                                <td className="py-3 px-4 text-center font-mono font-bold text-[var(--text-primary)]">
                                  {st.eventsCount}
                                </td>
                                <td className="py-3 px-4 text-[var(--text-secondary)]">
                                  {st.sportsParticipated.length > 0 ? st.sportsParticipated.join(', ') : '—'}
                                  {st.medals.total > 0 && (
                                    <span className="ml-2 font-mono text-[11px] text-[var(--accent-gold)]">
                                      (🥇{st.medals.gold} 🥈{st.medals.silver} 🥉{st.medals.bronze})
                                    </span>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                      {filteredRegister.length > 200 && (
                        <div className="p-3 text-center text-[11px] text-[var(--text-muted)] bg-[var(--bg-input)] border-t border-[var(--border-subtle)]">
                          Showing first 200 of {filteredRegister.length} matching students. Use Search or Export CSV for the complete register.
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
}

export default function SchoolsPage({ initialSummary }: { initialSummary: SchoolsFullSummary }) {
  return <SchoolsDrillDownView initialSummary={initialSummary} />;
}
