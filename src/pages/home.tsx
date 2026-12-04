import React from 'react';
import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import SectionHeading from '@/components/cinema/SectionHeading';
import Reveal from '@/components/cinema/Reveal';
import AboutOurEventsSection from '@/components/events/AboutOurEventsSection';
import EventResultsBlock from '@/components/events/EventResultsBlock';
import { getMaleRankings, getFemaleRankings } from '@/lib/rankings';
import { getSchoolsSummary } from '@/lib/analytics';
import { staggerContainer, heroItem } from '@/components/cinema/variants';
import InteractiveLandscape from '@/components/InteractiveLandscape';

export async function getStaticProps() {
  try {
    const [maleRankings, femaleRankings, schoolsSummary] = await Promise.all([
      getMaleRankings(),
      getFemaleRankings(),
      getSchoolsSummary(),
    ]);
    return {
      props: JSON.parse(
        JSON.stringify({
          menTop3: maleRankings.slice(0, 3),
          womenTop3: femaleRankings.slice(0, 3),
          menCount: maleRankings.length,
          womenCount: femaleRankings.length,
          sportsCount: schoolsSummary.sportsCatalog.length,
          eventsCount: schoolsSummary.schools[0]?.sports.reduce((sum, sp) => sum + sp.events.length, 0) || 30,
          menSchools: schoolsSummary.menSchoolStandings.slice(0, 3),
          womenSchools: schoolsSummary.womenSchoolStandings.slice(0, 3),
        })
      ),
      revalidate: 60,
    };
  } catch (error) {
    console.error('Failed to fetch rankings for home:', error);
    return {
      props: {
        menTop3: [],
        womenTop3: [],
        menCount: 0,
        womenCount: 0,
        sportsCount: 13,
        eventsCount: 30,
        menSchools: [],
        womenSchools: [],
      },
      revalidate: 60,
    };
  }
}

export default function Home({
  menTop3,
  womenTop3,
  menCount,
  womenCount,
  sportsCount,
  eventsCount,
  menSchools,
  womenSchools,
}: {
  menTop3: any[];
  womenTop3: any[];
  menCount: number;
  womenCount: number;
  sportsCount: number;
  eventsCount: number;
  menSchools: any[];
  womenSchools: any[];
}) {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const heroParallax = useTransform(scrollY, [0, 800], [0, -120]);

  const maleLeader = menTop3[0] || null;
  const femaleLeader = womenTop3[0] || null;

  return (
    <Layout title="Universal AI University Sports Club — Enter the Arena">
      <CinematicBackground tone="arena" />
      <div className="relative z-10">
        {/* HERO */}
        <section className="relative flex min-h-screen flex-col justify-center overflow-hidden pt-20 pb-12">
          <motion.div
            style={{ y: heroParallax }}
            className="absolute inset-0 pointer-events-none"
            aria-hidden
          >
            <InteractiveLandscape />
          </motion.div>

          <div className="relative mx-auto w-full max-w-[1400px] px-5 md:px-10">
            <motion.div variants={staggerContainer(0.16, 0.2)} initial="hidden" animate="visible">
              <motion.p
                variants={heroItem}
                className="font-sans text-xs font-semibold uppercase tracking-[0.5em] text-[var(--accent-gold)]"
              >
                Universal AI University <span className="mx-2 opacity-40">•</span> Sports Club
              </motion.p>
              <motion.h1 variants={heroItem} className="mt-6 font-display font-black uppercase leading-[0.9]">
                <span className="block text-[clamp(3rem,11vw,9rem)] text-[#DDE5F4]">The</span>
                <span className="block text-[clamp(3rem,11vw,9rem)] text-[var(--accent-gold)]">
                  Arena
                </span>
              </motion.h1>

              <motion.div variants={heroItem} className="mt-8 flex items-center gap-4">
                <span className="h-px w-16 bg-[var(--accent-gold-border)]" />
                <p className="font-sans text-lg font-light tracking-wide text-[#DDE5F4]">
                  Where performance becomes{' '}
                  <span className="font-semibold text-[var(--accent-gold)]">legacy</span>.
                </p>
              </motion.div>

              <motion.div variants={heroItem} className="mt-12 flex flex-wrap items-center gap-4">
                <Link
                  href="/leaderboard"
                  className="group inline-flex items-center gap-3 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] px-7 py-3.5 font-sans text-sm font-bold uppercase tracking-[0.15em] text-[var(--on-accent)] transition-transform hover:scale-[1.03] active:scale-95"
                >
                  Enter Standings
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden>
                    →
                  </span>
                </Link>
                <Link
                  href="/broadcast"
                  className="inline-flex items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-7 py-3.5 font-sans text-sm font-bold uppercase tracking-[0.15em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-gold-border)] hover:bg-[var(--bg-raised)]"
                >
                  <span className="h-2 w-2 rounded-full bg-[var(--status-live)]" />
                  Watch Live
                </Link>
              </motion.div>
            </motion.div>

            {!reducedMotion && (
              <motion.div
                className="absolute bottom-8 left-1/2 -translate-x-1/2"
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >
                <span className="font-sans text-[10px] uppercase tracking-[0.3em] text-[#B4C0D8]">
                  Scroll
                </span>
              </motion.div>
            )}
          </div>
        </section>

        {/* SECTION 01 — SEASON OVERVIEW */}
        <section className="mx-auto max-w-[1400px] px-5 py-24 md:px-10 md:py-32">
          <SectionHeading
            kicker="Season 2026 — 2027"
            title="The season is underway"
            sub="Men's and Women's divisions compete independently across all campus sports."
          />
          <div className="mt-14 grid grid-cols-2 gap-6 md:grid-cols-4">
            <Stat label="Events" value={eventsCount} accent />
            <Stat label="Men Athletes" value={menCount} />
            <Stat label="Women Athletes" value={womenCount} />
            <Stat label="Sports" value={sportsCount} accent />
          </div>
        </section>

        {/* SECTION 01B — EVENTS & RESULTS */}
        <section
          id="events"
          className="mx-auto max-w-[1400px] px-5 py-20 md:px-10 border-t border-b border-[var(--border-subtle)] bg-[var(--bg-card)]/40"
        >
          <AboutOurEventsSection />
          <div className="mt-16">
            <EventResultsBlock showTitle={true} />
          </div>
        </section>

        {/* SECTION 02 — SEPARATED MEN'S & WOMEN'S LEADERS */}
        <section className="relative mx-auto max-w-[1400px] px-5 py-24 md:px-10">
          <SectionHeading
            kicker="Independent Division Standings"
            title="Division Champions & Leaders"
            sub="Separate Champion Trophies and rankings for Men's and Women's divisions."
            align="center"
          />

          <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Men's Division Card */}
            <div className="rounded-3xl border border-[var(--accent-blue-border)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-xl">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--border-subtle)]">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent-blue)]">
                    Men&apos;s Champion Trophy
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-[var(--text-primary)]">
                    Men&apos;s Standings Top 3
                  </h3>
                </div>
                <span className="text-3xl">🏆</span>
              </div>
              <div className="space-y-3">
                {menTop3.map((a, idx) => (
                  <Link
                    key={a.id}
                    href={`/athlete/${a.id}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] hover:bg-[var(--bg-raised)] p-4 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-display text-2xl font-black text-[var(--accent-blue)] w-8 shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[var(--text-primary)] truncate">{a.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">{a.school?.name}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono text-xs">
                      <span className="font-black text-[var(--accent-gold)] block">{a.totalPoints} PTS</span>
                      <span className="text-[var(--text-muted)]">
                        🥇{a.medals?.gold || 0} 🥈{a.medals?.silver || 0} 🥉{a.medals?.bronze || 0}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Women's Division Card */}
            <div className="rounded-3xl border border-[var(--accent-gold-border)] bg-[var(--bg-card)] p-6 sm:p-8 shadow-xl">
              <div className="flex items-center justify-between pb-4 mb-5 border-b border-[var(--border-subtle)]">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-[0.25em] text-[var(--accent-gold)]">
                    Women&apos;s Champion Trophy
                  </span>
                  <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-[var(--text-primary)]">
                    Women&apos;s Standings Top 3
                  </h3>
                </div>
                <span className="text-3xl">🏆</span>
              </div>
              <div className="space-y-3">
                {womenTop3.map((a, idx) => (
                  <Link
                    key={a.id}
                    href={`/athlete/${a.id}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] hover:bg-[var(--bg-raised)] p-4 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-display text-2xl font-black text-[var(--accent-gold)] w-8 shrink-0">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-[var(--text-primary)] truncate">{a.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate">{a.school?.name}</p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 font-mono text-xs">
                      <span className="font-black text-[var(--accent-gold)] block">{a.totalPoints} PTS</span>
                      <span className="text-[var(--text-muted)]">
                        🥇{a.medals?.gold || 0} 🥈{a.medals?.silver || 0} 🥉{a.medals?.bronze || 0}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <RevealOnceCta href="/leaderboard" label="View Independent Standings" className="mt-10" />
        </section>

        {/* SECTION 02B — SPORTY CATEGORY CHAMPIONS */}
        {(maleLeader || femaleLeader) && (
          <section className="mx-auto max-w-[1400px] px-5 py-16 md:px-10">
            <SectionHeading
              kicker="The Champions"
              title="Sporty Category Leaders"
              sub="Current Men's and Women's Trophy Leaders on the Sporty of the Year race."
              align="center"
            />
            <div className="mt-14 grid grid-cols-1 md:grid-cols-2 gap-8">
              {maleLeader && <CategoryLeaderCard athlete={maleLeader} gender="MALE" />}
              {femaleLeader && <CategoryLeaderCard athlete={femaleLeader} gender="FEMALE" />}
            </div>
          </section>
        )}

        {/* SECTION 02C — SCHOOLS RACE (MEN & WOMEN SEPARATED) */}
        {(menSchools.length > 0 || womenSchools.length > 0) && (
          <section className="relative mx-auto max-w-[1400px] px-5 py-20 md:px-10">
            <Reveal>
              <SectionHeading
                kicker="The Campus Race"
                title="School Medal Tallies by Category"
                sub="Derived directly from Men's and Women's event results (1 medal per team in team events)."
                align="center"
              />
            </Reveal>

            <div className="mt-14 grid grid-cols-1 lg:grid-cols-2 gap-8">
              {[
                { title: "Men's School Medal Leaders", list: menSchools, accent: 'var(--accent-blue)' },
                { title: "Women's School Medal Leaders", list: womenSchools, accent: 'var(--accent-gold)' },
              ].map((panel) => (
                <div
                  key={panel.title}
                  className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 space-y-4"
                >
                  <h3 className="font-display text-2xl font-black uppercase text-[var(--text-primary)]">
                    {panel.title}
                  </h3>
                  {panel.list.map((sc, i) => (
                    <Link
                      key={sc.code}
                      href={`/schools/${sc.code}`}
                      className="flex items-center justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-input)] hover:bg-[var(--bg-raised)] p-4 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-display text-2xl font-black" style={{ color: panel.accent }}>
                          #{i + 1}
                        </span>
                        <div>
                          <p className="font-bold text-sm text-[var(--text-primary)]">{sc.name}</p>
                          <p className="text-[11px] font-mono text-[var(--text-muted)]">
                            🥇{sc.gold} 🥈{sc.silver} 🥉{sc.bronze} • {sc.activeAthletes} active
                          </p>
                        </div>
                      </div>
                      <span className="font-mono text-sm font-black text-[var(--accent-gold)]">
                        {sc.totalPoints} PTS
                      </span>
                    </Link>
                  ))}
                </div>
              ))}
            </div>

            <RevealOnceCta href="/schools" label="Explore Schools & Participation" className="mt-10" />
          </section>
        )}

        {/* SECTION 05 — THE ROAD TO SPORTY */}
        <section className="relative mx-auto max-w-[1400px] px-5 py-24 text-center md:px-10 md:py-32">
          <Reveal>
            <motion.div variants={staggerContainer(0.15)} className="flex flex-col items-center">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.5em] text-[var(--accent-gold)]">
                The Road To
              </p>
              <h2 className="mt-6 font-display font-black uppercase leading-[0.9]">
                <span className="block text-[clamp(2.6rem,9vw,7rem)] text-[var(--text-primary)]">
                  Sporty
                </span>
                <span className="block text-[clamp(2.6rem,9vw,7rem)] text-[var(--accent-gold)]">
                  Of the Year
                </span>
              </h2>
              <div className="mt-10 flex w-full max-w-md items-center gap-4">
                <span className="h-px flex-1 bg-[var(--border-subtle)]" />
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[var(--accent-gold)]" />
                  <span className="font-sans text-xs uppercase tracking-[0.3em] text-[var(--text-secondary)]">
                    Season 2026 — 2027
                  </span>
                </div>
                <span className="h-px flex-1 bg-[var(--border-subtle)]" />
              </div>
              <Link
                href="/sporty"
                className="group mt-12 inline-flex items-center gap-4 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] px-9 py-4 font-sans text-sm font-black uppercase tracking-[0.2em] text-[var(--on-accent)] transition-transform hover:scale-[1.04] active:scale-95"
              >
                Discover Sporty Awards
                <span className="transition-transform group-hover:translate-x-1" aria-hidden>
                  →
                </span>
              </Link>
            </motion.div>
          </Reveal>
        </section>
      </div>
    </Layout>
  );
}

function Stat({ label, value, accent = false }: { label: string; value: number; accent?: boolean }) {
  return (
    <Reveal>
      <div className="flex flex-col items-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-6 py-8 text-center">
        <span
          className={`font-display text-4xl font-bold tabular-nums md:text-5xl ${
            accent ? 'text-[var(--accent-gold)]' : 'text-[var(--text-primary)]'
          }`}
        >
          {value}
        </span>
        <p className="mt-3 font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--text-muted)]">
          {label}
        </p>
      </div>
    </Reveal>
  );
}

function CategoryLeaderCard({ athlete, gender }: { athlete: any; gender: 'MALE' | 'FEMALE' }) {
  const isMale = gender === 'MALE';
  const title = isMale ? "Men's Sporty Leader" : "Women's Sporty Leader";

  return (
    <Link href={`/athlete/${athlete.id}`} className="group block">
      <motion.div
        whileHover={{ scale: 1.02 }}
        transition={{ duration: 0.3 }}
        className="relative overflow-hidden rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-card)] hover:bg-[var(--bg-raised)] p-5 sm:p-7 md:p-8 h-full"
      >
        <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 sm:gap-6">
          <div className="h-20 w-20 md:h-24 md:w-24 shrink-0 overflow-hidden rounded-full border-2 border-[var(--accent-gold-border)] bg-[var(--bg-input)] flex items-center justify-center">
            {athlete.photoUrl ? (
              <img src={athlete.photoUrl} alt={athlete.name} className="h-full w-full object-cover" />
            ) : (
              <span className="font-display text-3xl font-bold text-[var(--text-muted)]">
                {athlete.name
                  .split(' ')
                  .map((n: string) => n[0])
                  .join('')}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-sans text-[10px] font-bold uppercase tracking-[0.25em] text-[var(--accent-gold)]">
              #01 • {title}
            </p>
            <h3 className="mt-1 font-display text-2xl md:text-3xl font-black uppercase text-[var(--text-primary)] truncate">
              {athlete.name}
            </h3>
            <p className="font-sans text-xs text-[var(--text-secondary)] mt-1">
              {athlete.className} • {athlete.school?.name}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-3 gap-4 text-center pt-4 border-t border-[var(--border-subtle)]">
          <div>
            <span className="font-display text-2xl font-bold tabular-nums text-[var(--accent-gold)]">
              {athlete.totalPoints}
            </span>
            <p className="font-sans text-[9px] uppercase tracking-widest text-[var(--text-muted)]">Points</p>
          </div>
          <div>
            <span className="font-display text-2xl font-bold text-[var(--text-primary)]">
              {athlete.eventsCount}
            </span>
            <p className="font-sans text-[9px] uppercase tracking-widest text-[var(--text-muted)]">Events</p>
          </div>
          <div>
            <span className="font-display text-2xl font-bold text-[var(--medal-gold)]">
              {athlete.medals?.gold || 0}
            </span>
            <p className="font-sans text-[9px] uppercase tracking-widest text-[var(--text-muted)]">Gold</p>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

function RevealOnceCta({ href, label, className = '' }: { href: string; label: string; className?: string }) {
  return (
    <Reveal className={`flex justify-center ${className}`}>
      <Link
        href={href}
        className="inline-flex items-center gap-3 rounded-full border border-[var(--accent-gold-border)] bg-[var(--bg-card)] px-8 py-3.5 font-sans text-sm font-bold uppercase tracking-[0.15em] text-[var(--accent-gold)] transition-colors hover:bg-[var(--accent-gold-tint)]"
      >
        {label} <span aria-hidden>→</span>
      </Link>
    </Reveal>
  );
}
