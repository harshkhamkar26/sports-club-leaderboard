import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type PageBackdropVariant = 'standings' | 'schools' | 'athletes' | 'broadcast';

interface Props {
  variant: PageBackdropVariant;
}

const SIX_SCHOOLS = [
  { code: 'SOM-PG', color: '#F59E0B', side: 'LEFT', top: '20%' },
  { code: 'SOM-UG', color: '#EAB308', side: 'LEFT', top: '48%' },
  { code: 'SOAIF', color: '#8B5CF6', side: 'LEFT', top: '76%' },
  { code: 'SOLA', color: '#F97316', side: 'RIGHT', top: '20%' },
  { code: 'SOD', color: '#EC4899', side: 'RIGHT', top: '48%' },
  { code: 'SOMSC', color: '#06B6D4', side: 'RIGHT', top: '76%' },
] as const;

/**
 * Tailored light-first architectural backdrops for each UAi Sports Club tab.
 * Inherits all 4 Light Mode Shades & Dark Mode seamlessly via CSS custom properties.
 */
export default function PageThemeBackdrop({ variant }: Props) {
  const reducedMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[var(--bg-page)]"
    >
      {/* Unified Soft Ambient Surface Wash */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% -10%, var(--bg-card) 0%, var(--bg-page) 60%, var(--bg-raised) 100%)',
        }}
      />

      {variant === 'standings' && (
        <>
          {/* STANDINGS: Architectural Stepped Podium & Victory Laurel Telemetry */}
          <svg
            viewBox="0 0 1440 900"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full opacity-75"
          >
            {/* Precision Championship Grid */}
            <g stroke="var(--border-subtle)" strokeWidth="1" opacity="0.65">
              <line x1="0" y1="220" x2="1440" y2="220" strokeDasharray="6 6" />
              <line x1="0" y1="460" x2="1440" y2="460" strokeDasharray="6 6" />
              <line x1="0" y1="700" x2="1440" y2="700" strokeDasharray="6 6" />
              <line x1="160" y1="0" x2="160" y2="900" />
              <line x1="1280" y1="0" x2="1280" y2="900" />
            </g>

            {/* Stepped Championship Podium Flanks */}
            <g fill="var(--bg-raised)" stroke="var(--border-strong)" strokeWidth="1.5" opacity="0.65">
              <rect x="30" y="610" width="95" height="290" rx="14" />
              <rect x="1315" y="570" width="95" height="330" rx="14" />
            </g>

            {/* Victory Laurel Wreath Arcs (Top Corners) */}
            <path
              d="M 45 280 Q 75 180 155 125"
              stroke="var(--accent-gold)"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              fill="none"
              opacity="0.45"
            />
            <path
              d="M 1395 280 Q 1365 180 1285 125"
              stroke="var(--accent-blue)"
              strokeWidth="2.5"
              strokeDasharray="8 6"
              fill="none"
              opacity="0.45"
            />
          </svg>

          {/* Subtle Rank Telemetry Flanks */}
          <div className="hidden lg:flex flex-col gap-16 absolute left-7 top-44 text-[var(--accent-gold)] opacity-35 font-mono font-black text-3xl">
            <span>01</span>
            <span>02</span>
            <span>03</span>
          </div>
          <div className="hidden lg:flex flex-col gap-16 absolute right-7 top-44 text-[var(--accent-blue)] opacity-35 font-mono font-black text-3xl text-right">
            <span>#1</span>
            <span>#2</span>
            <span>#3</span>
          </div>
        </>
      )}

      {variant === 'schools' && (
        <>
          {/* SCHOOLS: Collegiate Blueprint Grid + Six-School Crest Pavilions */}
          <div
            className="absolute inset-0 opacity-[0.38]"
            style={{
              backgroundImage:
                'linear-gradient(var(--border-subtle) 1px, transparent 1px), linear-gradient(90deg, var(--border-subtle) 1px, transparent 1px)',
              backgroundSize: '72px 72px',
            }}
          />

          <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            <circle cx="720" cy="450" r="390" stroke="var(--border-subtle)" strokeWidth="1.5" strokeDasharray="10 8" fill="none" opacity="0.7" />
            <circle cx="720" cy="450" r="520" stroke="var(--accent-gold-border)" strokeWidth="1" fill="none" opacity="0.45" />
          </svg>

          {/* Six UAi School Brand Shield Medallions along Outer Wings */}
          {SIX_SCHOOLS.map((sc, idx) => (
            <motion.div
              key={sc.code}
              animate={
                reducedMotion
                  ? { opacity: 0.34 }
                  : { opacity: [0.24, 0.4, 0.24], y: [0, idx % 2 === 0 ? -6 : 6, 0] }
              }
              transition={{ duration: 6 + idx, repeat: Infinity, ease: 'easeInOut' }}
              style={{
                top: sc.top,
                ...(sc.side === 'LEFT' ? { left: '2.2%' } : { right: '2.2%' }),
                borderColor: sc.color,
                backgroundColor: `${sc.color}18`,
              }}
              className="hidden md:flex flex-col items-center justify-center absolute w-20 h-24 rounded-b-[2.2rem] rounded-t-xl border-2 shadow-sm backdrop-blur-xs"
            >
              <span
                className="w-3 h-3 rounded-full mb-1.5"
                style={{ backgroundColor: sc.color }}
              />
              <span className="font-mono text-[10px] font-black tracking-wider text-[var(--text-primary)]">
                {sc.code}
              </span>
            </motion.div>
          ))}
        </>
      )}

      {variant === 'athletes' && (
        <>
          {/* ATHLETES: Sweeping 6-Lane Olympic Running Track & Kinetic Chevrons */}
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            {[0, 1, 2, 3, 4, 5].map((lane) => (
              <React.Fragment key={lane}>
                {/* Left Track Arcs */}
                <path
                  d={`M -40 ${920 - lane * 34} Q ${140 + lane * 26} 450 -40 ${-20 + lane * 34}`}
                  stroke={lane % 2 === 0 ? 'var(--accent-blue)' : 'var(--accent-gold)'}
                  strokeWidth="2.2"
                  fill="none"
                  opacity={0.22 - lane * 0.02}
                />
                {/* Right Track Arcs */}
                <path
                  d={`M 1480 ${920 - lane * 34} Q ${1300 - lane * 26} 450 1480 ${-20 + lane * 34}`}
                  stroke={lane % 2 === 0 ? 'var(--accent-gold)' : 'var(--accent-blue)'}
                  strokeWidth="2.2"
                  fill="none"
                  opacity={0.22 - lane * 0.02}
                />
              </React.Fragment>
            ))}

            {/* Finish Line Checkered Telemetry Ticks */}
            <line
              x1="0"
              y1="240"
              x2="1440"
              y2="240"
              stroke="var(--border-strong)"
              strokeWidth="1.5"
              strokeDasharray="12 10"
              opacity="0.45"
            />
          </svg>
        </>
      )}

      {variant === 'broadcast' && (
        <>
          {/* BROADCAST: Studio Camera Viewfinder Brackets & Signal Equalizer */}
          <svg viewBox="0 0 1440 900" preserveAspectRatio="none" className="absolute inset-0 w-full h-full">
            {/* Corner Viewfinder Framing L-Brackets */}
            <g stroke="var(--accent-blue)" strokeWidth="3" fill="none" opacity="0.35">
              <polyline points="36,96 36,36 96,36" />
              <polyline points="1344,36 1404,36 1404,96" />
              <polyline points="36,804 36,864 96,864" />
              <polyline points="1344,864 1404,864 1404,804" />
            </g>

            {/* Broadcast Transmission Dish Arcs (Top Right) */}
            <g stroke="var(--status-live)" strokeWidth="2" fill="none" opacity="0.22">
              <circle cx="1350" cy="110" r="85" strokeDasharray="8 6" />
              <circle cx="1350" cy="110" r="145" strokeDasharray="10 8" />
              <circle cx="1350" cy="110" r="210" strokeDasharray="12 10" />
            </g>
          </svg>

          {/* Subtle Acoustic Waveform Equalizer Bars along bottom edge */}
          <div className="absolute bottom-4 inset-x-10 flex items-end justify-center gap-2 h-12 opacity-20">
            {Array.from({ length: 28 }).map((_, i) => (
              <motion.span
                key={i}
                animate={
                  reducedMotion
                    ? { height: '45%' }
                    : { height: ['20%', `${35 + ((i * 19) % 60)}%`, '22%'] }
                }
                transition={{
                  duration: 1.8 + (i % 5) * 0.35,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.08,
                }}
                className="w-1.5 rounded-full bg-[var(--accent-blue)]"
              />
            ))}
          </div>
        </>
      )}

      {/* Clean Center Readability Cushion so Cards & Tables stay razor crisp */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 68% 78% at 50% 45%, var(--bg-page) 0%, transparent 92%)',
          opacity: 0.42,
        }}
      />
    </div>
  );
}
