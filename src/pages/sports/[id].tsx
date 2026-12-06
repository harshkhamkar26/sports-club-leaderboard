import React, { useMemo, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import TornPaperSportsBackdrop from '@/components/events/TornPaperSportsBackdrop';
import MatchCenterPanel from '@/components/sports/MatchCenterPanel';
import {
  getSportDetailSummary,
  SportDetailSummary,
  SportStudentRow,
  SCORING_CONFIG,
} from '@/lib/tournamentEngine';
import { readSportsCatalogLive, readEventRecordsLive } from '@/lib/dataStore';
import sportRulesMap from '@/data/sport_rules.json';
import { readSportMediaLive, type SportMediaItem } from '@/pages/api/sports/videos';
import { readSportFixturesLive, type SportMatchFixture } from '@/pages/api/sports/fixtures';

interface RuleSpec {
  format: string;
  duration: string;
  venue: string;
  scoringStructure?: { action: string; points: string }[];
  rules: string[];
}

export async function getServerSideProps(context: any) {
  const sportId = String(context.params?.id || '').toLowerCase();
  const sports = readSportsCatalogLive();
  const events = readEventRecordsLive();
  const detail = getSportDetailSummary(sportId, sports, events);

  if (!detail) {
    return { notFound: true };
  }

  const allMedia = readSportMediaLive().filter(
    (m) => m.sportId.toLowerCase() === detail.sport.id.toLowerCase()
  );

  const fixtures = readSportFixturesLive().filter(
    (f) => f.sportId.toLowerCase() === detail.sport.id.toLowerCase()
  );

  // Build fallback upcoming weekend fixture for sports awaiting live fixtures so the Match Center stays interactive
  const resolvedFixtures: SportMatchFixture[] =
    fixtures.length > 0
      ? fixtures
      : [
          {
            id: `fx-${detail.sport.id}-weekend-preview`,
            sportId: detail.sport.id,
            title: `Next Weekend Inter-School Fixture: Management (UG) vs School of AI`,
            division: 'MEN',
            scheduleBucket: 'NEXT_WEEKEND',
            dateLabel: 'Next Weekend • Sunday • 5:00 PM',
            venue: (sportRulesMap as Record<string, RuleSpec>)[detail.sport.id]?.venue || 'UAi Sports Complex',
            status: 'UPCOMING',
            isSamplePreview: true,
            referee: 'UAi Official Sports Committee Panel',
            assistantOfficials: 'Certified Scorer & Table Judge',
            unitLabel: 'PTS',
            teamA: {
              name: `Management (UG) ${detail.sport.name}`,
              schoolCode: 'SOM-UG',
              score: 0,
              periodScores: [],
              players: [
                {
                  name: detail.menLeader?.name || 'Squad Captain (TBA)',
                  roleOrPos: 'Captain',
                  primaryStatLabel: 'PTS',
                  primaryStatValue: String(detail.menLeader?.sportPoints ?? 0),
                  secondaryStatLabel: 'EVENTS',
                  secondaryStatValue: String(detail.menLeader?.eventsPlayed ?? 0),
                },
              ],
            },
            teamB: {
              name: `AI & Tech ${detail.sport.name}`,
              schoolCode: 'SOAIF',
              score: 0,
              periodScores: [],
              players: [
                {
                  name: 'Challenger Seed (TBA)',
                  roleOrPos: 'Lead Athlete',
                  primaryStatLabel: 'PTS',
                  primaryStatValue: '0',
                  secondaryStatLabel: 'EVENTS',
                  secondaryStatValue: '0',
                },
              ],
            },
            keyHighlights: [
              `Upcoming Sunday ${detail.sport.name} fixture — live scores, scorer timeline, and official box-score update automatically at start time.`,
            ],
            timeline: [],
          },
        ];

  const rules: RuleSpec = (sportRulesMap as Record<string, RuleSpec>)[detail.sport.id] || {
    format: detail.sport.isTeamSport ? 'Inter-School Team Bracket' : 'Individual Knockout / Heats',
    duration: 'Scheduled per fixture',
    venue: 'UAi University Sports Complex',
    scoringStructure: [
      { action: '1st Place (Gold Medal)', points: `${SCORING_CONFIG.first.points} Pts` },
      { action: '2nd Place (Silver Medal)', points: `${SCORING_CONFIG.second.points} Pts` },
      { action: '3rd Place (Bronze Medal)', points: `${SCORING_CONFIG.third.points} Pts` },
    ],
    rules: [
      'Men’s and Women’s divisions compete in strictly separated brackets.',
      `Scoring scale applies per sub-event: 1st = ${SCORING_CONFIG.first.points} pts, 2nd = ${SCORING_CONFIG.second.points} pts, 3rd = ${SCORING_CONFIG.third.points} pts, 4th = ${SCORING_CONFIG.fourth.points} pts, Participation = ${SCORING_CONFIG.participation.points} pt.`,
      'Students must carry valid University Registration ID cards to the court check-in desk.',
    ],
  };

  return {
    props: {
      detail: JSON.parse(JSON.stringify(detail)),
      initialMedia: JSON.parse(JSON.stringify(allMedia)),
      fixtures: JSON.parse(JSON.stringify(resolvedFixtures)),
      rulesSpec: JSON.parse(JSON.stringify(rules)),
    },
  };
}

function getEmbedUrl(rawUrl: string): string | null {
  try {
    const u = new URL(rawUrl);
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return `https://www.youtube.com/embed/${v}`;
      if (u.pathname.includes('/shorts/')) {
        const id = u.pathname.split('/shorts/')[1]?.split('/')[0];
        if (id) return `https://www.youtube.com/embed/${id}`;
      }
      if (u.pathname.includes('/embed/')) return rawUrl;
    }
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace('/', '').trim();
      if (id) return `https://www.youtube.com/embed/${id}`;
    }
    if (u.hostname.includes('drive.google.com') && u.pathname.includes('/file/d/')) {
      const id = u.pathname.split('/file/d/')[1]?.split('/')[0];
      if (id) return `https://drive.google.com/file/d/${id}/preview`;
    }
  } catch {
    return null;
  }
  return null;
}

export default function SportDetailPage({
  detail,
  initialMedia,
  fixtures,
  rulesSpec,
}: {
  detail: SportDetailSummary;
  initialMedia: SportMediaItem[];
  fixtures: SportMatchFixture[];
  rulesSpec: RuleSpec;
}) {
  const {
    sport,
    menEvents,
    womenEvents,
    menLeader,
    womenLeader,
    menStudents,
    womenStudents,
    menMedals,
    womenMedals,
    schoolBreakdown,
  } = detail;

  const heroImage = sport.image || `/images/sports/${sport.slug}.jpg`;

  // Interactive Tabs (Student Breakdown)
  const [divisionTab, setDivisionTab] = useState<'MEN' | 'WOMEN' | 'EVENTS' | 'SCHOOLS'>(
    menStudents.length >= womenStudents.length ? 'MEN' : 'WOMEN'
  );
  const [studentSearch, setStudentSearch] = useState('');
  const [onlyWinners, setOnlyWinners] = useState(false);

  // Videos Tab (Public Read-Only: Highlights vs Student Gameplay Videos)
  const [videoTab, setVideoTab] = useState<'HIGHLIGHT' | 'STUDENT_REEL'>('HIGHLIGHT');

  const visibleStudents = useMemo(() => {
    const base: SportStudentRow[] = divisionTab === 'WOMEN' ? womenStudents : menStudents;
    const q = studentSearch.trim().toLowerCase();
    return base.filter((st) => {
      if (onlyWinners && st.medals.total === 0) return false;
      if (
        q &&
        !st.name.toLowerCase().includes(q) &&
        !st.rollNumber.toLowerCase().includes(q) &&
        !st.schoolName.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [divisionTab, menStudents, womenStudents, studentSearch, onlyWinners]);

  const highlightClips = initialMedia.filter((m) => m.kind === 'HIGHLIGHT');
  const studentClips = initialMedia.filter((m) => m.kind === 'STUDENT_REEL');
  const shownClips =
    videoTab === 'HIGHLIGHT'
      ? highlightClips.length > 0
        ? highlightClips
        : initialMedia
      : studentClips;

  const totalAthletes = menStudents.length + womenStudents.length;
  const totalMedals = menMedals.total + womenMedals.total;

  return (
    <Layout title={`${sport.name} — Highlights, Scores, Rules & Champions | UAi Sports Club`}>
      <Head>
        <meta
          name="description"
          content={`${sport.name} at Universal AI University (UAi): match highlights, live fixtures, point structure, rules, and Men's & Women's champions.`}
        />
      </Head>

      <TornPaperSportsBackdrop />

      <div className="relative z-10 w-full min-h-screen pt-24 sm:pt-28 pb-24 px-4 sm:px-6 md:px-10 pointer-events-none">
        <div className="mx-auto max-w-[1180px] space-y-10 pointer-events-auto">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs font-bold text-[var(--text-muted)]">
            <Link href="/events?tab=sports" className="hover:text-[var(--accent-gold)] transition-colors">
              Events &amp; Sports
            </Link>
            <span>/</span>
            <Link href="/sports" className="hover:text-[var(--accent-gold)] transition-colors">
              Sports
            </Link>
            <span>/</span>
            <span className="text-[var(--text-primary)]">{sport.name}</span>
          </nav>

          {/* 1. HERO WITH BACKGROUND IMAGE */}
          <section className="relative rounded-3xl overflow-hidden border border-[var(--border-strong)] shadow-2xl min-h-[300px] sm:min-h-[340px] flex items-end">
            <img
              src={heroImage}
              alt={`${sport.name} Stadium Arena`}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(14,20,36,0.35) 0%, rgba(14,20,36,0.78) 55%, rgba(14,20,36,0.96) 100%)',
              }}
            />

            <div className="relative z-10 w-full p-6 sm:p-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-[#141B2D]/85 border border-[#E3C572]/40 px-3.5 py-1 text-[11px] font-black uppercase tracking-widest text-[#E3C572] mb-3">
                  <span className="material-symbols-outlined text-sm">{sport.icon}</span>
                  <span>{sport.isTeamSport ? 'Inter-School Team Discipline' : 'Individual & Bracket Sport'}</span>
                </div>
                <h1 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tight text-[#F8FAFC]">
                  {sport.name}
                </h1>
                <p className="mt-2.5 text-sm sm:text-base text-[#DDE5F4] leading-relaxed">
                  {sport.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
                {[
                  { label: 'Official Events', val: menEvents.length + womenEvents.length },
                  { label: 'Verified Players', val: totalAthletes },
                  { label: 'Men / Women', val: `${menStudents.length} / ${womenStudents.length}` },
                  { label: 'Medals', val: totalMedals },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-[#141B2D]/85 backdrop-blur-md border border-[#DDE5F4]/20 px-4 py-3 text-center"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#B4C0D8]">{stat.label}</p>
                    <p className="text-lg sm:text-xl font-black text-[#F8FAFC] tabular-nums mt-0.5">{stat.val}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* 2. KING & QUEEN SPOTLIGHT (Strictly Verified Data Only) */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              {
                title: `Men's ${sport.name} Champion`,
                subtitle: "Men's Division Leader",
                leader: menLeader,
                badgeColor:
                  'text-[var(--accent-blue)] border-[var(--accent-blue-border)] bg-[var(--accent-blue-tint)]',
                emptyHint: `No Men's ${sport.name} tournament points recorded yet this season.`,
              },
              {
                title: `Women's ${sport.name} Champion`,
                subtitle: "Women's Division Leader",
                leader: womenLeader,
                badgeColor:
                  'text-[var(--accent-gold)] border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)]',
                emptyHint: `No Women's ${sport.name} tournament points recorded yet this season.`,
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-md flex flex-col justify-between gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full border mb-1.5 ${card.badgeColor}`}
                    >
                      {card.subtitle}
                    </span>
                    <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]">
                      {card.title}
                    </h2>
                  </div>
                  <span className="material-symbols-outlined text-3xl text-[var(--medal-gold)]">crown</span>
                </div>

                {card.leader ? (
                  <Link
                    href={`/athlete/${card.leader.id}`}
                    className="group rounded-2xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] hover:border-[var(--accent-gold-border)] p-4 flex items-center justify-between gap-4 transition-all"
                  >
                    <div className="min-w-0">
                      <p className="text-lg font-black text-[var(--text-primary)] group-hover:text-[var(--accent-gold)] truncate transition-colors">
                        {card.leader.name}
                      </p>
                      <p className="text-xs text-[var(--text-secondary)] mt-0.5 truncate">
                        {card.leader.rollNumber} &bull; {card.leader.schoolName}
                      </p>
                      <p className="text-[11px] font-semibold text-[var(--text-muted)] mt-1">
                        {card.leader.eventsPlayed} {card.leader.eventsPlayed === 1 ? 'event' : 'events'} &bull;{' '}
                        {card.leader.medals.gold}G / {card.leader.medals.silver}S / {card.leader.medals.bronze}B
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-2xl font-black text-[var(--accent-gold)] tabular-nums">
                        {card.leader.sportPoints}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        {sport.name} pts
                      </span>
                    </div>
                  </Link>
                ) : (
                  <div className="rounded-2xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-4 text-xs text-[var(--text-secondary)]">
                    {card.emptyHint}
                  </div>
                )}
              </div>
            ))}
          </section>

          {/* 3. INTERACTIVE MATCH CENTER (Schedule + Live Leads + Clickable Player Stats & Scorer Timeline) */}
          <MatchCenterPanel sportName={sport.name} fixtures={fixtures} />

          {/* 4. HIGHLIGHTS VIDEO + KEY POINTS & 5. POINT STRUCTURE + BASIC RULES */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            {/* Curated YouTube Highlight + Key Moments (Public View Only — Zero Public Upload Button) */}
            <section className="xl:col-span-2 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-md space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                    Video Spotlight &amp; Key Turning Points
                  </span>
                  <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]">
                    {sport.name} Highlights &amp; Student Videos
                  </h2>
                </div>

                <div className="inline-flex rounded-xl bg-[var(--bg-raised)] p-1 border border-[var(--border-subtle)] self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => setVideoTab('HIGHLIGHT')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      videoTab === 'HIGHLIGHT'
                        ? 'bg-[var(--accent-blue)] text-[var(--on-accent)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Highlights ({highlightClips.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setVideoTab('STUDENT_REEL')}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                      videoTab === 'STUDENT_REEL'
                        ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                        : 'text-[var(--text-secondary)]'
                    }`}
                  >
                    Student Reels ({studentClips.length})
                  </button>
                </div>
              </div>

              {shownClips.length === 0 ? (
                <div className="rounded-2xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-8 text-center text-xs text-[var(--text-secondary)]">
                  No student gameplay clips published by Sports Admins for {sport.name} yet. Watch official match highlights in the Highlights tab!
                </div>
              ) : (
                <div className="space-y-5">
                  {shownClips.map((clip) => {
                    const embed = clip.videoUrl ? getEmbedUrl(clip.videoUrl) : null;
                    return (
                      <div
                        key={clip.id}
                        className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-raised)] overflow-hidden"
                      >
                        <div className="relative aspect-video bg-[#0F1524]">
                          {embed ? (
                            <iframe
                              src={embed}
                              title={clip.title}
                              className="w-full h-full border-0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          ) : clip.videoUrl ? (
                            <video
                              src={clip.videoUrl}
                              poster={clip.poster || heroImage}
                              controls
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <img
                              src={clip.poster || heroImage}
                              alt={clip.title}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>

                        <div className="p-5 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-black text-[var(--text-primary)]">{clip.title}</h3>
                            {clip.winnerMargin && (
                              <span className="text-[11px] font-black px-3 py-1 rounded-full bg-[var(--status-success-tint)] text-[var(--status-success)] border border-[var(--status-success)]/30">
                                {clip.winnerMargin}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-3 text-xs">
                            <span className="font-bold text-[var(--accent-gold)]">{clip.studentName}</span>
                            {clip.matchScoreSummary && (
                              <span className="font-mono font-semibold text-[var(--accent-blue)]">
                                {clip.matchScoreSummary}
                              </span>
                            )}
                          </div>

                          {clip.caption && (
                            <p className="text-xs text-[var(--text-secondary)]">{clip.caption}</p>
                          )}

                          {clip.keyPoints && clip.keyPoints.length > 0 && (
                            <div className="rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-3.5 space-y-1.5">
                              <span className="block text-[10px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                                Key Game Highlights &amp; Momentum Points
                              </span>
                              <ul className="space-y-1 text-xs text-[var(--text-primary)] list-disc list-inside">
                                {clip.keyPoints.map((pt, i) => (
                                  <li key={i}>{pt}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Point Structure & Basic Rules (1/3 width) */}
            <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-md flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="border-b border-[var(--border-subtle)] pb-4">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-blue)]">
                    Scoring &amp; Official Rules
                  </span>
                  <h2 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]">
                    Point Structure &amp; Rules
                  </h2>
                </div>

                {/* Game-Specific Point Structure */}
                {rulesSpec.scoringStructure && rulesSpec.scoringStructure.length > 0 && (
                  <div className="rounded-2xl bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] p-4 space-y-2.5">
                    <span className="block text-[10px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                      {sport.name} Point Structure
                    </span>
                    <div className="space-y-2 text-xs">
                      {rulesSpec.scoringStructure.map((row) => (
                        <div
                          key={row.action}
                          className="flex items-center justify-between gap-2 pb-1.5 border-b border-[var(--border-subtle)] last:border-b-0 last:pb-0"
                        >
                          <span className="font-medium text-[var(--text-secondary)]">{row.action}</span>
                          <span className="font-black text-[var(--text-primary)] shrink-0">{row.points}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="space-y-2 text-xs">
                  <div className="rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-3">
                    <span className="block text-[10px] font-bold uppercase text-[var(--text-muted)]">
                      Match Format
                    </span>
                    <span className="font-bold text-[var(--text-primary)]">{rulesSpec.format}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-3">
                      <span className="block text-[10px] font-bold uppercase text-[var(--text-muted)]">
                        Duration
                      </span>
                      <span className="font-bold text-[var(--text-primary)]">{rulesSpec.duration}</span>
                    </div>
                    <div className="rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-3">
                      <span className="block text-[10px] font-bold uppercase text-[var(--text-muted)]">
                        Venue
                      </span>
                      <span className="font-bold text-[var(--text-primary)]">{rulesSpec.venue}</span>
                    </div>
                  </div>
                </div>

                <ol className="space-y-2 text-xs text-[var(--text-secondary)]">
                  {rulesSpec.rules.map((rule, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 rounded-xl bg-[var(--bg-raised)]/60 border border-[var(--border-subtle)] p-3"
                    >
                      <span className="w-5 h-5 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] font-black text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{rule}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl bg-[var(--accent-blue-tint)] border border-[var(--accent-blue-border)] p-3 text-[11px] text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">Varsity Sporty Points Scale:</strong>{' '}
                1st = {SCORING_CONFIG.first.points} pts &bull; 2nd = {SCORING_CONFIG.second.points} pts &bull; 3rd ={' '}
                {SCORING_CONFIG.third.points} pts &bull; 4th = {SCORING_CONFIG.fourth.points} pts &bull; Participated ={' '}
                {SCORING_CONFIG.participation.points} pt
              </div>
            </section>
          </div>

          {/* 6. VERIFIED STUDENT PARTICIPATION & LEADERBOARD BREAKDOWN */}
          <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-md space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                  Verified Student Points &amp; Participation Register
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-black uppercase text-[var(--text-primary)]">
                  Students Who Played &amp; Won {sport.name}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  Exact Men&apos;s and Women&apos;s student points synchronized with the campus-wide Sporty Leaderboard.
                </p>
              </div>

              <div className="inline-flex flex-wrap rounded-xl bg-[var(--bg-raised)] p-1 border border-[var(--border-subtle)] gap-1">
                {(
                  [
                    { id: 'MEN', label: `Men's Players (${menStudents.length})` },
                    { id: 'WOMEN', label: `Women's Players (${womenStudents.length})` },
                    { id: 'EVENTS', label: `Official Draws (${menEvents.length + womenEvents.length})` },
                    { id: 'SCHOOLS', label: 'School Breakdown (6)' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setDivisionTab(t.id)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-bold transition-colors ${
                      divisionTab === t.id
                        ? 'bg-[var(--accent-gold)] text-[var(--on-accent)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {divisionTab === 'MEN' || divisionTab === 'WOMEN' ? (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                  <input
                    type="text"
                    placeholder={`Search ${divisionTab === 'MEN' ? "Men's" : "Women's"} athletes by Name, Roll ID, or School...`}
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    className="flex-1 bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl px-4 py-2.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
                  />
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-[var(--text-secondary)] cursor-pointer select-none px-3 py-2 rounded-xl bg-[var(--bg-raised)] border border-[var(--border-subtle)]">
                    <input
                      type="checkbox"
                      checked={onlyWinners}
                      onChange={(e) => setOnlyWinners(e.target.checked)}
                    />
                    Medal Winners Only
                  </label>
                </div>

                {visibleStudents.length === 0 ? (
                  <div className="rounded-2xl bg-[var(--bg-raised)] border border-[var(--border-subtle)] p-10 text-center text-xs text-[var(--text-secondary)]">
                    No {divisionTab === 'MEN' ? "Men's" : "Women's"} participants recorded in official {sport.name} events yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-[var(--border-subtle)] text-[10px] font-black uppercase tracking-wider text-[var(--text-muted)]">
                          <th className="py-3 px-3">Rank</th>
                          <th className="py-3 px-3">Student &amp; ID</th>
                          <th className="py-3 px-3">School</th>
                          <th className="py-3 px-3">Events Played</th>
                          <th className="py-3 px-3 text-center">Medals</th>
                          <th className="py-3 px-3 text-right">{sport.name} Pts</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-subtle)]">
                        {visibleStudents.map((st) => (
                          <tr key={st.id} className="hover:bg-[var(--bg-raised)]/50 transition-colors">
                            <td className="py-3 px-3 font-black tabular-nums text-[var(--text-primary)]">
                              #{st.rank}
                            </td>
                            <td className="py-3 px-3">
                              <Link
                                href={`/athlete/${st.id}`}
                                className="font-bold text-[var(--text-primary)] hover:text-[var(--accent-gold)] transition-colors block"
                              >
                                {st.name}
                              </Link>
                              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                                {st.rollNumber}
                              </span>
                            </td>
                            <td className="py-3 px-3">
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                                <span
                                  className="w-2 h-2 rounded-full shrink-0"
                                  style={{ backgroundColor: st.schoolColor }}
                                />
                                {st.schoolName}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-xs text-[var(--text-secondary)]">
                              {st.eventNames.join(', ')}
                            </td>
                            <td className="py-3 px-3 text-center font-bold whitespace-nowrap">
                              {st.medals.total > 0 ? (
                                <span className="text-xs">
                                  {st.medals.gold > 0 && (
                                    <span className="text-[var(--medal-gold)] mr-1.5">{st.medals.gold}G</span>
                                  )}
                                  {st.medals.silver > 0 && (
                                    <span className="text-[var(--medal-silver)] mr-1.5">{st.medals.silver}S</span>
                                  )}
                                  {st.medals.bronze > 0 && (
                                    <span className="text-[var(--medal-bronze)]">{st.medals.bronze}B</span>
                                  )}
                                </span>
                              ) : (
                                <span className="text-[11px] text-[var(--text-muted)]">Participant</span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right font-black tabular-nums text-[var(--accent-gold)]">
                              {st.sportPoints} pts
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ) : divisionTab === 'EVENTS' ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {[
                  { label: "Men's Official Events", list: menEvents, accent: 'text-[var(--accent-blue)]' },
                  { label: "Women's Official Events", list: womenEvents, accent: 'text-[var(--accent-gold)]' },
                ].map((group) => (
                  <div key={group.label} className="space-y-3">
                    <h3 className={`text-sm font-black uppercase tracking-wider ${group.accent}`}>
                      {group.label} ({group.list.length})
                    </h3>
                    {group.list.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">No official completed events in this division yet.</p>
                    ) : (
                      group.list.map((ev) => (
                        <div
                          key={ev.id}
                          className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-raised)] p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="font-bold text-sm text-[var(--text-primary)]">{ev.name}</h4>
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[var(--bg-card)] text-[var(--text-secondary)]">
                              {ev.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {ev.date} &bull; {ev.venue} &bull; {ev.totalParticipantsCount} athletes
                          </p>
                          {ev.results.length > 0 && (
                            <div className="pt-2 border-t border-[var(--border-subtle)] space-y-1 text-xs">
                              {ev.results.map((r, ri) => (
                                <div key={ri} className="flex items-center justify-between gap-2">
                                  <span className="font-semibold text-[var(--text-primary)]">
                                    #{r.position} {r.winners.map((w) => w.name).join(' & ')}
                                  </span>
                                  <span className="font-mono text-[11px] text-[var(--accent-gold)]">
                                    {r.schoolCode}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {schoolBreakdown.map((sc) => (
                  <Link
                    key={sc.schoolCode}
                    href={`/schools/${sc.schoolCode}`}
                    className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-raised)] hover:border-[var(--accent-gold-border)] p-4 transition-all space-y-2"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: sc.schoolColor }}
                      />
                      <h4 className="text-sm font-black text-[var(--text-primary)] truncate">
                        {sc.schoolName}
                      </h4>
                    </div>
                    <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
                      <span>Men: {sc.menParticipants} &bull; Women: {sc.womenParticipants}</span>
                      <span className="font-black text-[var(--accent-gold)]">{sc.totalPoints} pts</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </Layout>
  );
}
