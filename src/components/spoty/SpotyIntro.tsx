import React from 'react';
import Link from 'next/link';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { beamVariants, introVariants } from './variants';
import InteractiveLandscape from '@/components/InteractiveLandscape';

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
        className={`relative flex flex-col items-center justify-between overflow-hidden bg-transparent px-4 sm:px-6 md:px-8 text-center ${
          isLiveDisplay ? 'flex-1 w-full py-4 sm:py-6' : 'min-h-[100dvh] pt-20 sm:pt-24 pb-6 sm:pb-10'
        }`}
        aria-label="UAI Sports Club — THE ARENA"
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

        {!isLiveDisplay ? (
          <div className="relative z-20 flex w-full max-w-7xl items-center justify-end px-2">
            <button
              type="button"
              onClick={onComplete}
              className="group flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.25em] text-[var(--text-secondary)] backdrop-blur-md transition-all hover:border-[var(--accent-gold-border)] hover:text-[var(--accent-gold)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)]"
              aria-label="Skip introduction"
            >
              <span>Skip intro</span>
              <span className="transition-transform group-hover:translate-x-0.5">→</span>
            </button>
          </div>
        ) : (
          <div className="h-2" />
        )}

        <div className="relative z-10 flex flex-col items-center my-auto">
          <motion.div
            key="identity"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: phase >= 1 ? 1 : 0, y: phase >= 1 ? 0 : -20 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="inline-flex flex-col items-center drop-shadow-xl"
          >
            <div className="flex items-center gap-2 rounded-full border border-[var(--accent-gold-border)] bg-[var(--bg-card)] px-4 py-1.5 backdrop-blur-md">
              <span className="text-[var(--accent-gold)] text-xs">★</span>
              <p className="font-sans text-[10px] sm:text-xs font-bold uppercase tracking-[0.35em] text-[var(--accent-gold)]">
                UNIVERSAL AI UNIVERSITY
              </p>
              <span className="text-[var(--accent-gold)] text-xs">★</span>
            </div>
            <div className="mt-2.5 flex items-center gap-3">
              <span className="h-px w-8 sm:w-12 bg-gradient-to-r from-transparent to-[var(--accent-gold-border)]" />
              <p className="font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.4em] text-[#DDE5F4]">
                UAI SPORTS CLUB • 2026–2027
              </p>
              <span className="h-px w-8 sm:w-12 bg-gradient-to-l from-transparent to-[var(--accent-gold-border)]" />
            </div>
          </motion.div>
        </div>

        <div className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center pb-2 sm:pb-4 my-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: phase >= 2 ? 1 : 0, scale: phase >= 2 ? 1 : 0.94 }}
            transition={{ duration: 0.9, delay: 0.2 }}
            className="flex flex-col items-center text-center"
          >
            {isCustomTitle ? (
              <div>
                <h1 className="font-display font-black uppercase leading-[0.92] drop-shadow-2xl">
                  <span className="block text-[clamp(2.2rem,6.5vw,4.8rem)] tracking-tight text-[#DDE5F4]">
                    {title1}
                  </span>
                  <span className="block text-[clamp(1.5rem,4.5vw,3.4rem)] tracking-[0.08em] text-[var(--accent-gold)]">
                    {title2}
                  </span>
                  <span className="block text-[clamp(1.1rem,3.2vw,2.4rem)] tracking-[0.18em] text-[#B4C0D8]">
                    {title3}
                  </span>
                </h1>
                <p className="mx-auto mt-3 max-w-xl font-sans text-xs sm:text-sm font-normal tracking-[0.2em] text-[#B4C0D8]">
                  Real-Time Digital Broadcast • Season 2026–2027
                </p>
              </div>
            ) : (
              <div>
                <h1 className="font-display font-black uppercase tracking-tight text-[clamp(2.4rem,7.5vw,5.5rem)] leading-[0.95] drop-shadow-2xl">
                  <span className="block text-[#DDE5F4]">THE ARENA</span>
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: phase >= 2 ? 1 : 0, y: phase >= 2 ? 0 : 15 }}
                  transition={{ duration: 0.8, delay: 0.4 }}
                  className="mx-auto mt-3 sm:mt-4 max-w-2xl font-sans text-xs sm:text-sm md:text-base font-normal tracking-[0.18em] sm:tracking-[0.24em] text-[#DDE5F4]/90"
                >
                  Where performance becomes legacy.
                </motion.p>
              </div>
            )}
          </motion.div>

          {isLiveDisplay ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 20 }}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4"
            >
              <button
                type="button"
                onClick={onComplete}
                className="group relative flex items-center justify-center gap-2.5 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] px-7 py-3 font-sans text-xs sm:text-sm font-extrabold uppercase tracking-[0.2em] text-[var(--on-accent)] shadow-lg transition-all duration-300"
              >
                <span>ENTER BROADCAST ROTATION</span>
                <span className="material-symbols-outlined text-base font-bold transition-transform duration-300 group-hover:translate-x-1">
                  arrow_forward
                </span>
              </button>
              <Link
                href="/sporty"
                className="group flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-6 py-3 font-sans text-xs font-bold uppercase tracking-[0.2em] text-[var(--text-primary)] backdrop-blur-md transition-all duration-300 hover:border-[var(--accent-gold-border)] hover:text-[var(--accent-gold)]"
              >
                <span>View Sporty Award Ceremony</span>
                <span className="text-[var(--accent-gold)]">↗</span>
              </Link>
            </motion.div>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: phase >= 3 ? 1 : 0, y: phase >= 3 ? 0 : 25 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="mt-6 sm:mt-8 flex w-full flex-col items-center justify-center gap-3 sm:flex-row sm:gap-5"
              >
                <Link
                  href="/home"
                  className="group relative flex w-full sm:w-auto min-w-[200px] sm:min-w-[220px] items-center justify-center gap-2.5 rounded-full bg-[var(--accent-gold)] hover:bg-[var(--accent-gold-hover)] px-7 sm:px-8 py-3 sm:py-3.5 font-sans text-xs sm:text-sm font-extrabold uppercase tracking-[0.22em] text-[var(--on-accent)] shadow-lg transition-all duration-300"
                >
                  <span>ENTER THE ARENA</span>
                  <span className="material-symbols-outlined text-base font-bold transition-transform duration-300 group-hover:translate-x-1">
                    arrow_forward
                  </span>
                </Link>

                <Link
                  href="/live"
                  className="group flex w-full sm:w-auto min-w-[200px] sm:min-w-[220px] items-center justify-center gap-2.5 rounded-full border border-[var(--accent-blue-border)] bg-[var(--bg-card)] px-7 sm:px-8 py-3 sm:py-3.5 font-sans text-xs sm:text-sm font-bold uppercase tracking-[0.22em] text-[var(--text-primary)] backdrop-blur-md transition-all duration-300 hover:border-[var(--accent-gold-border)] hover:bg-[var(--bg-raised)]"
                >
                  <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--status-live)] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--status-live)]" />
                  </span>
                  <span>WATCH LIVE</span>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: phase >= 3 ? 1 : 0 }}
                transition={{ duration: 0.8, delay: 0.7 }}
                className="mt-4 sm:mt-6"
              >
                <button
                  type="button"
                  onClick={onComplete}
                  className="group flex items-center gap-2 font-sans text-[11px] sm:text-xs font-semibold uppercase tracking-[0.28em] text-[#B4C0D8] transition-all hover:text-[var(--accent-gold)] focus:outline-none"
                >
                  <span>View 2026–2027 Sporty Ceremony</span>
                  <span className="transition-transform duration-300 group-hover:translate-y-0.5 text-[var(--accent-gold)]">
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
