import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import Reveal from '@/components/cinema/Reveal';
import AboutOurEventsSection from '@/components/events/AboutOurEventsSection';
import EventResultsBlock from '@/components/events/EventResultsBlock';

export default function EventsPage() {
  return (
    <Layout title="Championship Events & Results — UAI Sports Club">
      <Head>
        <title>Official Events & Results | UAI Sports Club</title>
        <meta
          name="description"
          content="Official championship events, results, and tournament draws for Universal AI University Sports Club 2026–2027 season."
        />
      </Head>

      <CinematicBackground tone="arena" />

      <div className="relative z-10 w-full min-h-screen pt-28 sm:pt-32 pb-24 px-4 sm:px-6 md:px-10">
        <div className="max-w-[1400px] mx-auto">
          {/* Header */}
          <Reveal className="text-center mb-16">
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.5em] text-[#D4AF37] mb-3">
              UAI Sports Competition OS
            </p>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-black uppercase text-white tracking-tight drop-shadow-2xl">
              Events & Championship Draws
            </h1>
            <p className="mt-4 font-sans text-xs sm:text-sm font-light text-white/60 tracking-widest uppercase max-w-2xl mx-auto">
              Official tournament records, multi-sport carnival results, and medal tallies for the 2026–2027 season.
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-2 rounded-full bg-[#D4AF37] px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-black hover:bg-[#FFF2B2] transition-all"
              >
                <span>View Overall Leaderboard</span>
                <span className="material-symbols-outlined text-sm">leaderboard</span>
              </Link>
              <Link
                href="/athletes"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-6 py-2.5 font-sans text-xs font-bold uppercase tracking-wider text-white hover:border-[#D4AF37]/50 hover:text-[#D4AF37] transition-all"
              >
                <span>Campus Athlete Roster</span>
                <span className="material-symbols-outlined text-sm">group</span>
              </Link>
            </div>
          </Reveal>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-20 max-w-5xl mx-auto">
            <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] text-center">
              <span className="font-display text-3xl sm:text-4xl font-black text-[#D4AF37] block">
                02
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-white/50">
                Major Events
              </span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] text-center">
              <span className="font-display text-3xl sm:text-4xl font-black text-white block">
                08
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-white/50">
                Championship Sub-Events
              </span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] text-center">
              <span className="font-display text-3xl sm:text-4xl font-black text-[#D4AF37] block">
                240+
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-white/50">
                Student Athletes
              </span>
            </div>
            <div className="p-5 rounded-2xl border border-white/10 bg-white/[0.02] text-center">
              <span className="font-display text-2xl sm:text-3xl font-black text-emerald-400 block">
                10 / 7 / 5 / 3 / 1
              </span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-white/50">
                Points Scale (1st–4th & Part)
              </span>
            </div>
          </div>

          {/* About Our Events Section */}
          <AboutOurEventsSection className="mb-24" />

          {/* Dedicated Results Block Section */}
          <div id="results" className="scroll-mt-32">
            <EventResultsBlock />
          </div>

          {/* Official Match Draws Progression */}
          <section className="mt-24 p-6 sm:p-10 rounded-3xl border border-white/10 bg-gradient-to-br from-[#071224]/90 to-black/90 backdrop-blur-xl">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 pb-6 border-b border-white/10">
              <div>
                <span className="font-sans text-xs font-bold uppercase tracking-widest text-[#D4AF37] block mb-1">
                  Official Match Draws & Bracket Progression
                </span>
                <h3 className="font-display text-2xl sm:text-3xl font-black uppercase text-white">
                  Shuttle Showdown 2026: 5 Championship Divisions
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] text-xs font-bold uppercase tracking-wider self-start md:self-auto">
                All Finals Concluded
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {/* Men's Singles Draw Box */}
              <div id="shuttle-showdown-ms" className="scroll-mt-32 rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="font-bold text-[#D4AF37] uppercase tracking-wider">Men's Singles Draw</span>
                    <span className="text-white/40">Round of 64</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 font-bold text-white">
                      <span>🥇 Champion</span>
                      <Link href="/athlete/UAI02MBA2535" className="text-[#D4AF37] hover:underline">
                        Sahil S (+10 PTS)
                      </Link>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-slate-300">
                      <span>🥈 Runner-Up</span>
                      <Link href="/athlete/UAI02MBA26035" className="text-slate-200 hover:underline">
                        Siddhu (+7 PTS)
                      </Link>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-amber-500">
                      <span>🥉 3rd Place</span>
                      <Link href="/athlete/UAI02MBD26005" className="text-amber-400 hover:underline">
                        Akash Tiwari (+5 PTS)
                      </Link>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-indigo-400">
                      <span>🎖️ 4th Place</span>
                      <Link href="/athlete/UAI04BBA2541" className="text-indigo-300 hover:underline">
                        Vatsal (+3 PTS)
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Women's Singles Draw Box */}
              <div id="shuttle-showdown-ws" className="scroll-mt-32 rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="font-bold text-[#D4AF37] uppercase tracking-wider">Women's Singles Draw</span>
                    <span className="text-white/40">Round of 16</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 font-bold text-white">
                      <span>🥇 Champion</span>
                      <Link href="/athlete/UAI10BSP2506" className="text-[#D4AF37] hover:underline">
                        Janhavi Patil (+10 PTS)
                      </Link>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-slate-300">
                      <span>🥈 Runner-Up</span>
                      <Link href="/athlete/UAI02BI12533" className="text-slate-200 hover:underline">
                        Harshi Meghana (+7 PTS)
                      </Link>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-amber-500">
                      <span>🥉 3rd Place</span>
                      <Link href="/athlete/UAI10BSP2403" className="text-amber-400 hover:underline">
                        Pari Hamirwasia (+5 PTS)
                      </Link>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-indigo-400">
                      <span>🎖️ 4th Place</span>
                      <Link href="/athlete/UAI02MBA26036" className="text-indigo-300 hover:underline">
                        Sonal Singh (+3 PTS)
                      </Link>
                    </div>
                  </div>
                </div>
              </div>

              {/* Men's Doubles Draw Box */}
              <div id="shuttle-showdown-md" className="scroll-mt-32 rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="font-bold text-[#D4AF37] uppercase tracking-wider">Men's Doubles Draw</span>
                    <span className="text-white/40">Round of 32</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 font-bold text-white">
                      <span>🥇 Champions</span>
                      <span className="text-[#D4AF37]">
                        <Link href="/athlete/UAI05BT12405" className="hover:underline">Akhil</Link> & <Link href="/athlete/UAI05BT22509" className="hover:underline">Bhavya</Link> (+10 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-slate-300">
                      <span>🥈 Runners-Up</span>
                      <span className="text-slate-200">
                        <Link href="/athlete/UAI02MFC2547" className="hover:underline">Adish</Link> & <Link href="/athlete/UAI04BBA2648" className="hover:underline">Shreyansh</Link> (+7 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-amber-500">
                      <span>🥉 3rd Place</span>
                      <span className="text-amber-400">
                        <Link href="/athlete/UAI05BT12421" className="hover:underline">Krishna</Link> & <Link href="/athlete/UAI02MFC26008" className="hover:underline">Sushant</Link> (+5 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-indigo-400">
                      <span>🎖️ 4th Place</span>
                      <span className="text-indigo-300">
                        <Link href="/athlete/UAI04BBA2541" className="hover:underline">Vatsal</Link> & <Link href="/athlete/UAI02MBD26085" className="hover:underline">Krishna K</Link> (+3 PTS)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Women's Doubles Draw Box */}
              <div id="shuttle-showdown-wd" className="scroll-mt-32 rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="font-bold text-[#D4AF37] uppercase tracking-wider">Women's Doubles Draw</span>
                    <span className="text-white/40">Quarterfinals Draw</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 font-bold text-white">
                      <span>🥇 Champions</span>
                      <span className="text-[#D4AF37]">
                        <Link href="/athlete/UAI10BSP2506" className="hover:underline">Janhavi</Link> & <Link href="/athlete/UAI08BTS2503" className="hover:underline">Gauri</Link> (+10 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-slate-300">
                      <span>🥈 Runners-Up</span>
                      <span className="text-slate-200">
                        <Link href="/athlete/UAI02MBD26029" className="hover:underline">Hritiza</Link> & <Link href="/athlete/UAI02BI12529" className="hover:underline">Mohi</Link> (+7 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-amber-500">
                      <span>🥉 3rd Place</span>
                      <span className="text-amber-400">
                        <Link href="/athlete/UAI02BI12525" className="hover:underline">Siri</Link> & <Link href="/athlete/UAI02BI12533" className="hover:underline">Harshi</Link> (+5 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-indigo-400">
                      <span>🎖️ 4th Place</span>
                      <span className="text-indigo-300">
                        <Link href="/athlete/UAI02MBA26031" className="hover:underline">Sanchita</Link> & <Link href="/athlete/UAI02MBA26027" className="hover:underline">Riddhi</Link> (+3 PTS)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mixed Doubles Draw Box */}
              <div id="shuttle-showdown-xd" className="scroll-mt-32 rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="font-bold text-[#D4AF37] uppercase tracking-wider">Mixed Doubles Draw</span>
                    <span className="text-white/40">Round of 16</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/30 font-bold text-white">
                      <span>🥇 Champions</span>
                      <span className="text-[#D4AF37]">
                        <Link href="/athlete/UAI02MBD26029" className="hover:underline">Hritiza</Link> & <Link href="/athlete/UAI05BT22509" className="hover:underline">Bhavya</Link> (+10 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-slate-300">
                      <span>🥈 Runners-Up</span>
                      <span className="text-slate-200">
                        <Link href="/athlete/UAI04BBA2523" className="hover:underline">Palak</Link> & <Link href="/athlete/UAI05BT22548" className="hover:underline">Sandeep</Link> (+7 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-amber-500">
                      <span>🥉 3rd Place</span>
                      <span className="text-amber-400">
                        <Link href="/athlete/UAI02MBA26009" className="hover:underline">Anushka</Link> & <Link href="/athlete/UAI02MBA26046" className="hover:underline">Uday</Link> (+5 PTS)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-indigo-400">
                      <span>🎖️ 4th Place</span>
                      <span className="text-indigo-300">
                        <Link href="/athlete/UAI02BI12533" className="hover:underline">Harshi</Link> & <Link href="/athlete/UAI05BT22430" className="hover:underline">Yash</Link> (+3 PTS)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Carnival Box */}
              <div id="carnival" className="scroll-mt-32 rounded-2xl border border-white/10 bg-white/[0.02] p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3 text-xs">
                    <span className="font-bold text-[#D4AF37] uppercase tracking-wider">Carnival Multi-Sport</span>
                    <span className="text-emerald-400">3 Sub-Events</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-white">
                      <span>🏸 Badminton (1st)</span>
                      <span className="text-[#D4AF37] font-bold">
                        <Link href="/athlete/UAI05BT22509" className="hover:underline">Bhavya</Link> & <Link href="/athlete/UAI05BT12405" className="hover:underline">Akhil</Link> (+10)
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-white">
                      <span>🎱 Pool (1st)</span>
                      <Link href="/athlete/UAI05BT22527" className="text-[#D4AF37] font-bold hover:underline">
                        Param Shah (+10)
                      </Link>
                    </div>
                    <div className="flex items-center justify-between p-2 rounded-lg bg-white/5 text-white">
                      <span>🏏 Box Cricket (1st)</span>
                      <span className="text-[#D4AF37] font-bold">
                        Shivam's Strikers (<Link href="/athlete/UAI04BBA2428" className="hover:underline">Capt. Shivam</Link>) (+10)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Layout>
  );
}
