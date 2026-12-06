import React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { beamVariants, introVariants } from './variants';
import InteractiveLandscape from '@/components/InteractiveLandscape';
import CompetingAthletesScene from './CompetingAthletesScene';

interface Props {
  phase: number;
  onComplete: () => void;
  title1?: string;
  title2?: string;
  title3?: string;
  isLiveDisplay?: boolean;
}

export default function SpotyIntro({
  phase,
  onComplete,
  title1,
  title2,
  title3,
  isLiveDisplay = false,
}: Props) {
  const reducedMotion = useReducedMotion();
  const isCustomTitle = Boolean(title1 && title1 !== 'Sports');

  return (
    <AnimatePresence mode="wait">
      <motion.section
        key="intro"
        variants={introVariants}
        initial="blackScreen"
        exit="exit"
        className={`relative flex flex-col justify-between overflow-hidden bg-transparent px-4 sm:px-6 md:px-8 text-center ${
          isLiveDisplay ? 'flex-1 w-full py-4 sm:py-6' : 'min-h-[100dvh] pt-20 sm:pt-24 pb-6 sm:pb-8'
        }`}
        aria-label="UAi Sports Club — THE ARENA"
      >
        <div className="absolute inset-0 z-0">
          <InteractiveLandscape />
        </div>

        {phase >= 1 && !reducedMotion && (
          <motion.div
            variants={beamVariants}
            initial="hidden"
            animate="visible"
            className="pointer-events-none absolute top-1/2 left-0 h-px w-full bg-gradient-to-r from-transparent via-[var(--accent-gold-border)] to-transparent"
          />
        )}

        {/* Zone 1: Top Header Strip (Compact, Above Trophy) */}
        <div className="relative z-20 flex w-full max-w-7xl mx-auto flex-col sm:flex-row items-center justify-between gap-2.5 px-2">
          <motion.div
            key="identity"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: phase >= 1 ? 1 : 0, y: phase >= 1 ? 0 : -12 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#E3C572]/35 bg-[#141B2D]/80 px-4 py-1.5 backdrop-blur-md shadow-lg"
          >
            <span className="text-[#E3C572] text-xs">★</span>
            <span className="font-sans text-[10px] sm:text-xs font-bold tracking-[0.22em] text-[#E3C572]">
              UNIVERSAL AI UNIVERSITY
            </span>
            <span className="text-[#B4C0D8]/40">•</span>
            <span className="font-sans text-[10px] sm:text-xs font-semibold tracking-[0.18em] text-[#DDE5F4]">
              <span className="normal-case">UAi</span> SPORTS CLUB • 2026–2027
            </span>
          </motion.div>

          {!isLiveDisplay && (
            <button
              type="button"
              onClick={onComplete}
              className="group flex items-center gap-1.5 rounded-full border border-[#DDE5F4]/20 bg-[#141B2D]/80 px-3.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DDE5F4] backdrop-blur-md transition-all hover:border-[#E3C572]/60 hover:text-[#E3C572] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E3C572]"
              aria-label="Skip introduction"
            >
              <span>Skip intro</span>
              <span className="transition-transform group-hover:translate-x-0.5">→</span>
            </button>
          )}
        </div>

        {/* Zone 2: Compact Showcase Window framing the 3D Trophy directly above Competing Runners & Card */}
        <div
          aria-hidden
          className="relative z-10 flex-1 min-h-[155px] sm:min-h-[195px] md:min-h-[225px] w-full pointer-events-none"
        />

        {/* Dynamic Men's & Women's Sprinters Competing Along the Difficult Path */}
        <CompetingAthletesScene phase={phase} />

        {/* Zone 3: Bottom Hero Band (Tightly aligned beneath 3D Trophy & Competing Runners) */}
        <div className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center rounded-3xl bg-[#07152E]/65 border border-[#DDE5F4]/12 px-5 py-4 sm:px-8 sm:py-5 backdrop-blur-md shadow-2xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: phase >= 2 ? 1 : 0, scale: phase >= 2 ? 1 : 0.96 }}
            transition={{ duration: 0.85, delay: 0.2 }}
            className="flex flex-col items-center text-center"
          >
            {isCustomTitle ? (
              <div>
                <h1 className="font-display font-black uppercase leading-[0.94]">
                  <span className="block text-[clamp(1.8rem,5vw,3.6rem)] tracking-tight text-[#DDE5F4]">
                    {title1}
                  </span>
                  <span className="block text-[clamp(1.3rem,3.6vw,2.6rem)] tracking-[0.08em] text-[#E3C572]">
                    {title2}
                  </span>
                  <span className="block text-[clamp(1rem,2.6vw,1.8rem)] tracking-[0.18em] text-[#B4C0D8]">
                    {title3}
                  </span>
                </h1>
                <p className="mx-auto mt-2 max-w-xl font-sans text-xs sm:text-sm font-normal tracking-[0.18em] text-[#B4C0D8]">
                  Real-Time Digital Broadcast • Season 2026–2027
                </p>
              </div>
            ) : (
              <div>
                <h1 className="font-display font-black uppercase tracking-tight text-[clamp(2rem,6vw,4.25rem)] leading-[0.95]">
                  <span className="block text-[#DDE5F4]">THE ARENA</span>
                </h1>
                <p className="mx-auto mt-2 max-w-xl font-sans text-xs sm:text-sm md:text-base font-normal tracking-[0.16em] sm:tracking-[0.22em] text-[#B4C0D8]">
                  Where performance becomes legacy.
                </p>
              </div>
            )}
          </motion.div>

          {isLiveDisplay ? (
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 16 }}
              transition={{ duration: 0.75, delay: 0.4 }}
              className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-center justify-center gap-3"
            >
              <button
                type="button"
                onClick={onComplete}
                className="group flex items-center justify-center gap-2 rounded-full bg-[#E3C572] hover:bg-[#EDD694] px-6 py-2.5 font-sans text-xs font-extrabold uppercase tracking-[0.18em] text-[#121829] shadow-lg transition-all"
              >
                <span>ENTER BROADCAST ROTATION</span>
                <span className="material-symbols-outlined text-base font-bold transition-transform group-hover:translate-x-1">
                  arrow_forward
                </span>
              </button>
              <Link
                href="/sporty"
                className="flex items-center gap-2 rounded-full border border-[#DDE5F4]/25 bg-[#1E2740]/90 px-5 py-2.5 font-sans text-xs font-bold uppercase tracking-[0.18em] text-[#DDE5F4] transition-all hover:border-[#E3C572]/60 hover:text-[#E3C572]"
              >
                <span>View Sporty Awards</span>
                <span className="text-[#E3C572]">↗</span>
              </Link>
            </motion.div>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 16 }}
                transition={{ duration: 0.75, delay: 0.4 }}
                className="mt-4 sm:mt-5 flex w-full flex-col items-center justify-center gap-2.5 sm:flex-row sm:gap-4"
              >
                <Link
                  href="/home"
                  className="group flex w-full sm:w-auto min-w-[190px] items-center justify-center gap-2 rounded-full bg-[#E3C572] hover:bg-[#EDD694] px-6 py-2.5 sm:py-3 font-sans text-xs font-extrabold uppercase tracking-[0.2em] text-[#121829] shadow-lg transition-all"
                >
                  <span>ENTER THE ARENA</span>
                  <span className="material-symbols-outlined text-base font-bold transition-transform group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </Link>

                <Link
                  href="/live"
                  className="group flex w-full sm:w-auto min-w-[190px] items-center justify-center gap-2 rounded-full border border-[#8EB4FF]/45 bg-[#1E2740]/90 px-6 py-2.5 sm:py-3 font-sans text-xs font-bold uppercase tracking-[0.2em] text-[#DDE5F4] transition-all hover:border-[#E3C572]/60 hover:bg-[#283352]"
                >
                  <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#F28B8F] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F28B8F]" />
                  </span>
                  <span>WATCH LIVE</span>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: phase >= 3 ? 1 : 0 }}
                transition={{ duration: 0.75, delay: 0.6 }}
                className="mt-3"
              >
                <button
                  type="button"
                  onClick={onComplete}
                  className="group flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.24em] text-[#B4C0D8] transition-all hover:text-[#E3C572] focus:outline-none"
                >
                  <span>View 2026–2027 Sporty Ceremony</span>
                  <span className="transition-transform duration-300 group-hover:translate-y-0.5 text-[#E3C572]">
                    ↓
                  </span>
                </button>
              </motion.div>
            </>
          )}
        </div>
      </motion.section>
    </AnimatePresence>
  );
}
