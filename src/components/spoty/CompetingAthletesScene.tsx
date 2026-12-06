import React, { useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Interactive Anatomically-Styled Men's & Women's Sprinters
 * Racing neck-and-neck up the rugged path toward the 3D Sporty Trophy.
 */
export default function CompetingAthletesScene({ phase }: { phase: number }) {
  const reducedMotion = useReducedMotion();
  const [hovered, setHovered] = useState<'MEN' | 'WOMEN' | null>(null);

  return (
    <div className="relative w-full max-w-5xl mx-auto px-2 sm:px-6 -mt-8 sm:-mt-12 mb-1.5 sm:mb-2 pointer-events-none select-none z-20">
      {/* Perspective Track Arc SVG connecting runners up toward the Trophy base */}
      <svg
        viewBox="0 0 1000 130"
        preserveAspectRatio="none"
        className="w-full h-16 sm:h-24 md:h-28 overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="men-lane-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.1" />
            <stop offset="55%" stopColor="#8EB4FF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#E3C572" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="women-lane-grad" x1="100%" y1="100%" x2="0%" y2="0%">
            <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.1" />
            <stop offset="55%" stopColor="#E3C572" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#FFFBEB" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Left & Right Ascending Winding Sprint Paths converging beneath the Trophy */}
        <path
          d="M 60 122 C 210 112, 340 58, 492 14"
          stroke="url(#men-lane-grad)"
          strokeWidth="3.5"
          strokeDasharray="10 6"
          fill="none"
        />
        <path
          d="M 940 122 C 790 112, 660 58, 508 14"
          stroke="url(#women-lane-grad)"
          strokeWidth="3.5"
          strokeDasharray="10 6"
          fill="none"
        />
      </svg>

      {/* Left (Male Athlete) & Right (Female Athlete) Flanking the Trophy Pedestal */}
      <div className="flex items-end justify-between -mt-20 sm:-mt-28 md:-mt-32 px-1 sm:px-6 md:px-10">
        {/* MALE COMPETITOR */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: phase >= 2 ? 1 : 0, x: phase >= 2 ? 0 : -24 }}
          transition={{ duration: 0.85, delay: 0.25 }}
          onMouseEnter={() => setHovered('MEN')}
          onMouseLeave={() => setHovered(null)}
          className="pointer-events-auto relative group flex flex-col items-center"
        >
          <Link
            href="/leaderboard"
            aria-label="Men's Division Sprinter — View Men's Standings"
            className="flex flex-col items-center focus:outline-none"
          >
            {/* Interactive Status Tooltip */}
            <div
              className={`mb-1 transition-all duration-300 ${
                hovered === 'MEN' ? 'opacity-100 -translate-y-1 scale-105' : 'opacity-90'
              }`}
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-[#141B2D]/85 border border-[#8EB4FF]/55 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#8EB4FF] shadow-md backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-[#8EB4FF] animate-pulse" />
                Men&apos;s Runner
              </span>
            </div>

            {/* Anatomical Male Sprinter Illustration (Forward-Right Dynamic Stride) */}
            <motion.div
              animate={
                reducedMotion
                  ? {}
                  : { y: [0, -5, 0], rotate: [-1, 1.5, -1] }
              }
              transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
              className="w-20 h-24 sm:w-28 sm:h-32 md:w-32 md:h-36 drop-shadow-[0_10px_20px_rgba(30,64,175,0.45)]"
            >
              <svg viewBox="0 0 180 180" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="maleSkin" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#E6A987" />
                    <stop offset="100%" stopColor="#B8724E" />
                  </linearGradient>
                  <linearGradient id="maleJersey" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="100%" stopColor="#1E3A8A" />
                  </linearGradient>
                  <linearGradient id="maleShorts" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1E293B" />
                    <stop offset="100%" stopColor="#0F172A" />
                  </linearGradient>
                </defs>

                {/* Speed Streak Glow */}
                <path d="M10 112 L52 104 M4 128 L44 122 M18 142 L56 135" stroke="#8EB4FF" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />

                {/* Trailing Leg (Back Push-Off with Muscular Calf & Sprint Shoe) */}
                <path d="M74 104 Q56 128 36 146 L22 152" stroke="url(#maleSkin)" strokeWidth="14" strokeLinecap="round" fill="none" />
                <path d="M84 96 L64 120" stroke="url(#maleShorts)" strokeWidth="17" strokeLinecap="round" />
                {/* Trail Shoe */}
                <path d="M12 152 L32 146 L36 157 L14 160 Z" fill="#8EB4FF" stroke="#0F172A" strokeWidth="1.5" />

                {/* Back Arm Reaching Back in Full Drive */}
                <path d="M86 58 Q62 66 50 82" stroke="url(#maleSkin)" strokeWidth="11" strokeLinecap="round" fill="none" />

                {/* Sculpted Torso (Broad Shoulders V-Taper Athletic Singlet) */}
                <path
                  d="M84 48 C96 44 114 48 118 58 L104 102 L76 98 Z"
                  fill="url(#maleJersey)"
                  stroke="#DDE5F4"
                  strokeWidth="1.5"
                />
                {/* Jersey Stripe Accent */}
                <path d="M98 48 L112 56 L99 98" stroke="#E3C572" strokeWidth="2.5" fill="none" />

                {/* Lead Thigh & Knee Drive (Pumping Forward Up the Path) */}
                <path d="M96 98 Q128 98 134 126 L142 154" stroke="url(#maleSkin)" strokeWidth="14" strokeLinecap="round" fill="none" />
                <path d="M92 94 L120 102" stroke="url(#maleShorts)" strokeWidth="18" strokeLinecap="round" />
                {/* Lead Sprint Shoe */}
                <path d="M135 153 L160 156 L158 164 L132 161 Z" fill="#60A5FA" stroke="#0F172A" strokeWidth="1.5" />

                {/* Lead Forearm Pumping Forward */}
                <path d="M112 58 Q134 62 142 46" stroke="url(#maleSkin)" strokeWidth="11" strokeLinecap="round" fill="none" />

                {/* Neck & Determined Head Profile with Short Cropped Athletic Hair */}
                <path d="M104 42 L112 52" stroke="url(#maleSkin)" strokeWidth="10" strokeLinecap="round" />
                <circle cx="116" cy="30" r="14" fill="url(#maleSkin)" />
                {/* Short Fade Haircut + Nose/Jaw */}
                <path
                  d="M102 28 C102 15 117 12 126 19 C129 22 128 27 124 27 C118 25 111 26 105 32 Z"
                  fill="#0F172A"
                />
                <path d="M128 29 L132 32 L127 36" fill="url(#maleSkin)" />
              </svg>
            </motion.div>
          </Link>
        </motion.div>

        {/* Center Breathing Space Directly Beneath 3D Trophy */}
        <div className="flex-1 min-w-[40px] sm:min-w-[140px]" />

        {/* FEMALE COMPETITOR */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: phase >= 2 ? 1 : 0, x: phase >= 2 ? 0 : 24 }}
          transition={{ duration: 0.85, delay: 0.35 }}
          onMouseEnter={() => setHovered('WOMEN')}
          onMouseLeave={() => setHovered(null)}
          className="pointer-events-auto relative group flex flex-col items-center"
        >
          <Link
            href="/leaderboard"
            aria-label="Women's Division Sprinter — View Women's Standings"
            className="flex flex-col items-center focus:outline-none"
          >
            {/* Interactive Status Tooltip */}
            <div
              className={`mb-1 transition-all duration-300 ${
                hovered === 'WOMEN' ? 'opacity-100 -translate-y-1 scale-105' : 'opacity-90'
              }`}
            >
              <span className="inline-flex items-center gap-1 rounded-full bg-[#141B2D]/85 border border-[#E3C572]/60 px-2.5 py-0.5 text-[9px] sm:text-[10px] font-black uppercase tracking-wider text-[#E3C572] shadow-md backdrop-blur-md">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E3C572] animate-pulse" />
                Women&apos;s Runner
              </span>
            </div>

            {/* Anatomical Female Sprinter Illustration (Forward-Left Dynamic Stride + Flowing Ponytail) */}
            <motion.div
              animate={
                reducedMotion
                  ? {}
                  : { y: [0, -5, 0], rotate: [1, -1.5, 1] }
              }
              transition={{ duration: 1.35, repeat: Infinity, ease: 'easeInOut', delay: 0.25 }}
              className="w-20 h-24 sm:w-28 sm:h-32 md:w-32 md:h-36 drop-shadow-[0_10px_20px_rgba(227,197,114,0.45)]"
            >
              <svg viewBox="0 0 180 180" className="w-full h-full overflow-visible">
                <defs>
                  <linearGradient id="femSkin" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F0BC9C" />
                    <stop offset="100%" stopColor="#C8825C" />
                  </linearGradient>
                  <linearGradient id="femJersey" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FBBF24" />
                    <stop offset="100%" stopColor="#B45309" />
                  </linearGradient>
                  <linearGradient id="femShorts" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#1E293B" />
                    <stop offset="100%" stopColor="#0F172A" />
                  </linearGradient>
                </defs>

                {/* Speed Streak Glow */}
                <path d="M170 112 L128 104 M176 128 L136 122 M162 142 L124 135" stroke="#E3C572" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />

                {/* Trailing Leg Driving Up */}
                <path d="M106 104 Q126 128 146 146 L158 152" stroke="url(#femSkin)" strokeWidth="12" strokeLinecap="round" fill="none" />
                <path d="M98 96 L118 118" stroke="url(#femShorts)" strokeWidth="15" strokeLinecap="round" />
                {/* Trail Shoe */}
                <path d="M168 152 L148 146 L144 157 L166 160 Z" fill="#E3C572" stroke="#0F172A" strokeWidth="1.5" />

                {/* Back Arm Extended */}
                <path d="M94 58 Q116 66 130 80" stroke="url(#femSkin)" strokeWidth="9.5" strokeLinecap="round" fill="none" />

                {/* Sculpted Female Racerback Athletic Top & Contoured Waist */}
                <path
                  d="M66 56 C72 48 88 46 94 52 L102 98 C92 94 82 94 78 99 L68 78 Z"
                  fill="url(#femJersey)"
                  stroke="#FFFBEB"
                  strokeWidth="1.5"
                />
                {/* Gold Trim */}
                <path d="M72 56 L82 95" stroke="#FFFBEB" strokeWidth="2" opacity="0.8" fill="none" />

                {/* Lead Leg Pumping Forward-Left */}
                <path d="M84 98 Q54 98 46 126 L38 154" stroke="url(#femSkin)" strokeWidth="12" strokeLinecap="round" fill="none" />
                <path d="M88 94 L60 102" stroke="url(#femShorts)" strokeWidth="16" strokeLinecap="round" />
                {/* Lead Sprint Shoe */}
                <path d="M45 153 L20 156 L22 164 L48 161 Z" fill="#FBBF24" stroke="#0F172A" strokeWidth="1.5" />

                {/* Lead Arm Pumping Forward-Left */}
                <path d="M68 58 Q46 62 38 46" stroke="url(#femSkin)" strokeWidth="9.5" strokeLinecap="round" fill="none" />

                {/* Dynamic Flowing Ponytail Streaming Behind Head */}
                <motion.path
                  d="M78 24 C96 14 118 18 134 32 C122 33 108 32 96 36 C112 39 124 46 132 54 C112 52 94 44 82 32 Z"
                  fill="#1E1B18"
                  animate={reducedMotion ? {} : { rotate: [-3, 4, -3] }}
                  style={{ transformOrigin: '78px 26px' }}
                  transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
                />

                {/* Head & Feminine Brow/Profile */}
                <path d="M76 42 L68 52" stroke="url(#femSkin)" strokeWidth="8.5" strokeLinecap="round" />
                <circle cx="64" cy="30" r="13" fill="url(#femSkin)" />
                {/* Hair Crown */}
                <path
                  d="M52 27 C53 16 68 13 77 20 C80 24 79 30 74 32 C68 25 58 24 52 27 Z"
                  fill="#1E1B18"
                />
                <path d="M52 29 L48 32 L53 35" fill="url(#femSkin)" />
              </svg>
            </motion.div>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
