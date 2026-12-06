import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import {
  LEFT_EIGHT_SPORTS,
  RIGHT_EIGHT_SPORTS,
  SportGraffitiFigure,
  type GraffitiFigureSpec,
} from './SportGraffitiArtwork';

interface SlotPos {
  top: string;
  left?: string;
  right?: string;
  rotate: number;
  scale?: number;
}

const LEFT_POSITIONS: SlotPos[] = [
  { top: '7%', left: '1.8%', rotate: -5, scale: 1.02 },
  { top: '18.5%', left: '11.5%', rotate: 4, scale: 0.96 },
  { top: '30%', left: '1.8%', rotate: -3, scale: 1.05 },
  { top: '41.5%', left: '12%', rotate: 6, scale: 0.95 },
  { top: '53%', left: '1.8%', rotate: -5, scale: 1.04 },
  { top: '64.5%', left: '11%', rotate: 4, scale: 0.96 },
  { top: '76%', left: '2%', rotate: -4, scale: 1.0 },
  { top: '86.5%', left: '11.5%', rotate: 5, scale: 0.96 },
];

const RIGHT_POSITIONS: SlotPos[] = [
  { top: '7%', right: '1.8%', rotate: 5, scale: 1.0 },
  { top: '18.5%', right: '11.5%', rotate: -5, scale: 0.95 },
  { top: '30%', right: '1.8%', rotate: 4, scale: 1.04 },
  { top: '41.5%', right: '12%', rotate: -5, scale: 0.95 },
  { top: '53%', right: '1.8%', rotate: 6, scale: 1.04 },
  { top: '64.5%', right: '11%', rotate: -4, scale: 0.96 },
  { top: '76%', right: '2%', rotate: 5, scale: 1.0 },
  { top: '86.5%', right: '11.5%', rotate: -5, scale: 0.96 },
];

/**
 * Interactive Multi-Layered Torn-Paper Split Backdrop matching the uploaded line-art
 * sport illustrations with vibrant orbital swooshes (8 Left + 8 Right = 16 Sports).
 */
export default function TornPaperSportsBackdrop() {
  const reducedMotion = useReducedMotion();
  const [hoveredSport, setHoveredSport] = useState<GraffitiFigureSpec | null>(null);

  // Interactive pointer parallax separating the two torn sheets slightly as user moves cursor
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 70, damping: 22 });
  const sy = useSpring(my, { stiffness: 70, damping: 22 });
  const tearShiftX = useTransform(sx, [-0.5, 0.5], [-10, 10]);
  const tearShiftY = useTransform(sy, [-0.5, 0.5], [-6, 6]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  // Multi-layered torn cardstock contour: horizontal shelf into jagged vertical canyon tear
  const tearClipPath =
    'M 0 0 L 1440 0 L 1440 155 L 1235 186 L 1170 168 L 1072 222 L 998 202 L 908 262 L 832 292 L 788 340 L 824 394 L 766 456 L 804 522 L 742 588 L 786 654 L 728 720 L 758 788 L 682 842 L 545 872 L 420 896 L 295 940 L 130 974 L 0 1000 Z';

  // Inner deckled fibrous under-layer tear offset slightly by +10px for authentic ripped-paper curl
  const innerDeckleLine =
    'M 1440 166 L 1238 197 L 1173 179 L 1076 234 L 1002 214 L 914 274 L 839 304 L 796 351 L 832 405 L 774 467 L 812 533 L 750 598 L 794 665 L 736 731 L 766 798 L 690 852 L 552 882 L 426 906 L 302 950 L 136 984 L 0 1000';

  const tearSeamLine =
    'M 1440 155 L 1235 186 L 1170 168 L 1072 222 L 998 202 L 908 262 L 832 292 L 788 340 L 824 394 L 766 456 L 804 522 L 742 588 L 786 654 L 728 720 L 758 788 L 682 842 L 545 872 L 420 896 L 295 940 L 130 974 L 0 1000';

  return (
    <div
      aria-hidden="false"
      className="fixed inset-0 z-0 overflow-hidden select-none bg-[var(--bg-page)]"
    >
      {/* Side B Sheet (Right / Lower Reveal): Light Warm Gold/Tint Wash */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'linear-gradient(135deg, var(--bg-raised) 0%, var(--bg-page) 48%, var(--accent-gold-tint) 100%)',
        }}
      />

      {/* Interactive Dual Torn-Paper Layers with Shadow + Deckled Curled Rim */}
      <motion.svg
        style={reducedMotion ? undefined : { x: tearShiftX, y: tearShiftY }}
        viewBox="0 0 1440 1000"
        preserveAspectRatio="none"
        className="absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)] pointer-events-none"
      >
        <defs>
          <filter id="torn-paper-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="14" dy="18" stdDeviation="16" floodColor="#0F172A" floodOpacity="0.18" />
          </filter>
          <filter id="paper-fiber" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" result="noise" />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.032 0"
              in="noise"
            />
          </filter>
          <linearGradient id="sheetA-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--bg-card)" />
            <stop offset="68%" stopColor="var(--bg-page)" />
            <stop offset="100%" stopColor="var(--bg-raised)" />
          </linearGradient>
          <linearGradient id="tear-curl-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="50%" stopColor="var(--bg-card)" stopOpacity="0.92" />
            <stop offset="100%" stopColor="var(--accent-blue-tint)" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        {/* Secondary Fibrous Kraft / Deckle Paper Lip underneath */}
        <path
          d={innerDeckleLine}
          fill="none"
          stroke="var(--accent-gold-border)"
          strokeWidth="12"
          strokeLinejoin="round"
          opacity="0.45"
        />

        {/* Upper-Left Torn Cardstock Sheet */}
        <path
          d={tearClipPath}
          fill="url(#sheetA-grad)"
          filter="url(#torn-paper-shadow)"
        />

        {/* Curled Top White-Cardstock Tear Lip */}
        <path
          d={tearSeamLine}
          fill="none"
          stroke="url(#tear-curl-grad)"
          strokeWidth="14"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={tearSeamLine}
          fill="none"
          stroke="var(--border-strong)"
          strokeWidth="1.8"
          strokeDasharray="6 3"
          opacity="0.7"
        />

        <rect width="1440" height="1000" filter="url(#paper-fiber)" opacity="0.55" />
      </motion.svg>

      {/* Center Readability Cushion so Middle Content Cards Stay Crisp */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 64% 80% at 50% 45%, var(--bg-page) 0%, transparent 92%)',
          opacity: 0.42,
        }}
      />

      {/* INTERACTIVE 8 LEFT + 8 RIGHT LINE-ART CHARACTERS (Clickable to Explore Each Sport!) */}
      <div className="absolute inset-0 pointer-events-none">
        {LEFT_EIGHT_SPORTS.map((item, idx) => {
          const pos = LEFT_POSITIONS[idx];
          const isHot = hoveredSport?.id === item.id;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={
                reducedMotion
                  ? { opacity: 0.85, scale: pos.scale || 1 }
                  : {
                      opacity: isHot ? 1 : [0.72, 0.9, 0.72],
                      y: [0, idx % 2 === 0 ? -6 : 6, 0],
                      scale: isHot ? (pos.scale || 1) * 1.14 : pos.scale || 1,
                    }
              }
              transition={{
                duration: 6.5 + (idx % 3) * 1.4,
                repeat: isHot ? 0 : Infinity,
                ease: 'easeInOut',
                delay: idx * 0.2,
              }}
              style={{
                top: pos.top,
                left: pos.left,
                transform: `rotate(${pos.rotate}deg)`,
              }}
              className="pointer-events-auto absolute w-16 sm:w-22 md:w-28 lg:w-32 cursor-pointer"
              onMouseEnter={() => setHoveredSport(item)}
              onMouseLeave={() => setHoveredSport(null)}
            >
              <Link href={`/sports/${item.id}`} className="flex flex-col items-center group focus:outline-none">
                <div className="w-full aspect-square">
                  <SportGraffitiFigure item={item} />
                </div>
                <span
                  className="mt-0.5 rounded-full px-2 py-0.5 text-[8px] sm:text-[9px] font-black uppercase tracking-[0.16em] bg-[var(--bg-card)]/90 border shadow-xs transition-transform group-hover:scale-105"
                  style={{ borderColor: item.accentColor, color: item.accentColor }}
                >
                  {item.label}
                </span>
              </Link>
            </motion.div>
          );
        })}

        {RIGHT_EIGHT_SPORTS.map((item, idx) => {
          const pos = RIGHT_POSITIONS[idx];
          const isHot = hoveredSport?.id === item.id;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={
                reducedMotion
                  ? { opacity: 0.85, scale: pos.scale || 1 }
                  : {
                      opacity: isHot ? 1 : [0.72, 0.9, 0.72],
                      y: [0, idx % 2 === 0 ? 6 : -6, 0],
                      scale: isHot ? (pos.scale || 1) * 1.14 : pos.scale || 1,
                    }
              }
              transition={{
                duration: 7 + (idx % 3) * 1.3,
                repeat: isHot ? 0 : Infinity,
                ease: 'easeInOut',
                delay: idx * 0.22,
              }}
              style={{
                top: pos.top,
                right: pos.right,
                transform: `rotate(${pos.rotate}deg)`,
              }}
              className="pointer-events-auto absolute w-16 sm:w-22 md:w-28 lg:w-32 cursor-pointer"
              onMouseEnter={() => setHoveredSport(item)}
              onMouseLeave={() => setHoveredSport(null)}
            >
              <Link href={`/sports/${item.id}`} className="flex flex-col items-center group focus:outline-none">
                <div className="w-full aspect-square">
                  <SportGraffitiFigure item={item} />
                </div>
                <span
                  className="mt-0.5 rounded-full px-2 py-0.5 text-[8px] sm:text-[9px] font-black uppercase tracking-[0.16em] bg-[var(--bg-card)]/90 border shadow-xs transition-transform group-hover:scale-105"
                  style={{ borderColor: item.accentColor, color: item.accentColor }}
                >
                  {item.label}
                </span>
              </Link>
            </motion.div>
          );
        })}
      </div>

      {/* Subtle Floating Interactive Hover Status Toast (Bottom Center) */}
      {hoveredSport && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-30 pointer-events-none hidden sm:flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)]/95 backdrop-blur-md px-4 py-1.5 text-xs font-bold text-[var(--text-primary)] shadow-lg">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: hoveredSport.accentColor }}
          />
          <span>
            {hoveredSport.label} ({hoveredSport.side === 'LEFT' ? 'Court & Field Halves' : 'Table, Mat & Track Halves'}) — Click figure to open hub
          </span>
        </div>
      )}
    </div>
  );
}
