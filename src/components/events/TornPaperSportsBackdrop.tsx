import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  LEFT_EIGHT_SPORTS,
  RIGHT_EIGHT_SPORTS,
  SportGraffitiFigure,
} from './SportGraffitiArtwork';

interface SlotPos {
  top: string;
  left?: string;
  right?: string;
  rotate: number;
  scale?: number;
}

const LEFT_POSITIONS: SlotPos[] = [
  { top: '8%', left: '2%', rotate: -7, scale: 1 },
  { top: '19%', left: '12%', rotate: 6, scale: 0.92 },
  { top: '30%', left: '2.5%', rotate: -4, scale: 1.04 },
  { top: '41%', left: '12.5%', rotate: 8, scale: 0.92 },
  { top: '52%', left: '2%', rotate: -6, scale: 1.04 },
  { top: '63%', left: '11.5%', rotate: 5, scale: 0.94 },
  { top: '74%', left: '2.5%', rotate: -5, scale: 0.98 },
  { top: '85%', left: '12%', rotate: 7, scale: 0.94 },
];

const RIGHT_POSITIONS: SlotPos[] = [
  { top: '8%', right: '2%', rotate: 6, scale: 0.98 },
  { top: '19%', right: '12%', rotate: -7, scale: 0.92 },
  { top: '30%', right: '2.5%', rotate: 5, scale: 1.02 },
  { top: '41%', right: '12.5%', rotate: -6, scale: 0.92 },
  { top: '52%', right: '2%', rotate: 7, scale: 1.04 },
  { top: '63%', right: '11.5%', rotate: -5, scale: 0.94 },
  { top: '74%', right: '2.5%', rotate: 6, scale: 0.98 },
  { top: '85%', right: '12%', rotate: -7, scale: 0.94 },
];

/**
 * Light-First Torn-Paper Split Backdrop matching all 4 Light Mode Shades & Dark Mode.
 * Splits cleanly across a horizontal-then-vertical organic ripped cardstock seam,
 * featuring 8 sports graffiti action figures on the left half and 8 on the right half.
 */
export default function TornPaperSportsBackdrop() {
  const reducedMotion = useReducedMotion();

  // Horizontal-into-vertical organic torn paper boundary
  const tearClipPath =
    'M 0 0 L 1440 0 L 1440 165 L 1220 198 L 1165 182 L 1070 228 L 995 212 L 905 268 L 835 295 L 792 342 L 826 392 L 772 454 L 806 518 L 748 584 L 788 648 L 732 714 L 762 782 L 690 835 L 555 865 L 430 890 L 310 935 L 140 970 L 0 1000 Z';

  const tearSeamLine =
    'M 1440 165 L 1220 198 L 1165 182 L 1070 228 L 995 212 L 905 268 L 835 295 L 792 342 L 826 392 L 772 454 L 806 518 L 748 584 L 788 648 L 732 714 L 762 782 L 690 835 L 555 865 L 430 890 L 310 935 L 140 970 L 0 1000';

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[var(--bg-page)]"
    >
      {/* Side B (Right / Lower Torn Sheet): Soft Gold-Tinted Paper Variant */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, var(--bg-raised) 0%, var(--bg-page) 52%, var(--accent-gold-tint) 100%)',
        }}
      />

      {/* Deckled Paper Tear Geometry & Curled Paper Rim Shadow */}
      <svg
        viewBox="0 0 1440 1000"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <filter id="torn-paper-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="12" dy="16" stdDeviation="14" floodColor="#0F172A" floodOpacity="0.16" />
          </filter>
          <filter id="paper-fiber" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" result="noise" />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.03 0"
              in="noise"
            />
          </filter>
          <linearGradient id="sheetA-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--bg-card)" />
            <stop offset="70%" stopColor="var(--bg-page)" />
            <stop offset="100%" stopColor="var(--bg-raised)" />
          </linearGradient>
          <linearGradient id="tear-curl-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--bg-card)" stopOpacity="0.98" />
            <stop offset="55%" stopColor="var(--bg-page)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--accent-blue-tint)" stopOpacity="0.35" />
          </linearGradient>
        </defs>

        {/* Side A (Left / Upper Cardstock Half) */}
        <path
          d={tearClipPath}
          fill="url(#sheetA-grad)"
          filter="url(#torn-paper-shadow)"
        />

        {/* Realistic White/Light Paper Fiber Tear Curl */}
        <path
          d={tearSeamLine}
          fill="none"
          stroke="url(#tear-curl-grad)"
          strokeWidth="15"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={tearSeamLine}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="2"
          strokeDasharray="6 3"
          opacity="0.7"
        />

        <rect width="1440" height="1000" filter="url(#paper-fiber)" opacity="0.55" />
      </svg>

      {/* SIDE A: 8 Field/Court Sports Graffiti Silhouettes */}
      <div className="absolute inset-0 text-[var(--text-primary)]">
        {LEFT_EIGHT_SPORTS.map((item, idx) => {
          const pos = LEFT_POSITIONS[idx];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={
                reducedMotion
                  ? { opacity: 0.28, scale: pos.scale || 1 }
                  : {
                      opacity: [0.22, 0.34, 0.22],
                      y: [0, idx % 2 === 0 ? -7 : 7, 0],
                      scale: pos.scale || 1,
                    }
              }
              transition={{
                duration: 7 + (idx % 3) * 1.6,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: idx * 0.25,
              }}
              style={{
                top: pos.top,
                left: pos.left,
                transform: `rotate(${pos.rotate}deg)`,
              }}
              className="flex flex-col items-center absolute w-14 sm:w-20 md:w-24 lg:w-28 opacity-85 sm:opacity-100"
            >
              <div className="w-full aspect-square drop-shadow-xs">
                <SportGraffitiFigure sportId={item.id} accentVar="var(--accent-blue)" />
              </div>
              <span className="mt-0.5 text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-[var(--accent-blue)]">
                {item.label}
              </span>
            </motion.div>
          );
        })}

        {/* SIDE B: 8 Table/Track/Mat Sports Graffiti Silhouettes */}
        {RIGHT_EIGHT_SPORTS.map((item, idx) => {
          const pos = RIGHT_POSITIONS[idx];
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={
                reducedMotion
                  ? { opacity: 0.28, scale: pos.scale || 1 }
                  : {
                      opacity: [0.22, 0.34, 0.22],
                      y: [0, idx % 2 === 0 ? 7 : -7, 0],
                      scale: pos.scale || 1,
                    }
              }
              transition={{
                duration: 7.5 + (idx % 3) * 1.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: idx * 0.28,
              }}
              style={{
                top: pos.top,
                right: pos.right,
                transform: `rotate(${pos.rotate}deg)`,
              }}
              className="flex flex-col items-center absolute w-14 sm:w-20 md:w-24 lg:w-28 opacity-85 sm:opacity-100"
            >
              <div className="w-full aspect-square drop-shadow-xs">
                <SportGraffitiFigure sportId={item.id} accentVar="var(--accent-gold)" />
              </div>
              <span className="mt-0.5 text-[8px] sm:text-[9px] font-black uppercase tracking-[0.2em] text-[var(--accent-gold)]">
                {item.label}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* Center Readability Cushion */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 66% 80% at 50% 45%, var(--bg-page) 0%, transparent 90%)',
          opacity: 0.44,
        }}
      />
    </div>
  );
}
