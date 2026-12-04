import { useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useReducedMotion,
  AnimatePresence,
} from 'framer-motion';
import type { SportyProfile, Category } from './data';
import { imageVariants, winnerVariants, blurReveal } from './variants';

interface Props {
  category: Category;
  profile: SportyProfile;
  reveal: 'hidden' | 'announcing' | 'revealed';
  isPrimary?: boolean;
}

export default function WinnerCard({ category, profile, reveal, isPrimary = false }: Props) {
  const reducedMotion = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 120, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 120, damping: 18, mass: 0.6 });

  const imgX = useTransform(sx, [-1, 1], [14, -14]);
  const imgY = useTransform(sy, [-1, 1], [8, -8]);
  const glowX = useTransform(sx, [-1, 1], [-24, 24]);
  const glowY = useTransform(sy, [-1, 1], [-16, 16]);
  const labelX = useTransform(sx, [-1, 1], [6, -6]);

  const [inView, setInView] = useState(false);

  const categoryLabel =
    category === 'sportsman' ? "Men's Sporty Champion" : "Women's Sporty Champion";
  const atmosphere =
    category === 'sportsman' ? 'rgba(142, 180, 255, 0.35)' : 'rgba(227, 197, 114, 0.32)';

  const handlePointerMove = (e: React.PointerEvent) => {
    if (reducedMotion) return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width - 0.5) * 2);
    my.set(((e.clientY - rect.top) / rect.height - 0.5) * 2);
  };

  const handlePointerLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onViewportEnter={() => setInView(true)}
      initial="hidden"
      animate={inView || reveal !== 'hidden' ? 'visible' : 'hidden'}
      variants={blurReveal}
      whileHover={reducedMotion ? undefined : { scale: 1.008 }}
      className="group relative overflow-hidden rounded-[1.5rem] border border-[var(--border-subtle)] bg-[var(--bg-card)] shadow-2xl"
      aria-label={`${categoryLabel}: ${profile.name}`}
    >
      <div className="relative h-[480px] sm:h-[540px] md:h-[640px] lg:h-[720px] overflow-hidden">
        <motion.img
          src={profile.photoUrl}
          alt={profile.name}
          style={{ x: imgX, y: imgY, scale: 1.12 }}
          variants={imageVariants}
          initial="hidden"
          animate={reveal !== 'hidden' ? 'visible' : 'hidden'}
          className="h-full w-full object-cover object-top [filter:grayscale(0.25)]"
          loading={isPrimary ? 'eager' : 'lazy'}
          decoding="async"
        />

        <motion.div style={{ x: glowX, y: glowY }} className="absolute inset-0">
          <div
            className="absolute -top-24 left-1/2 h-64 w-[130%] -translate-x-1/2 opacity-40 blur-3xl"
            style={{ background: `radial-gradient(closest-side, ${atmosphere}, transparent)` }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(to top, var(--bg-page) 5%, rgba(20,27,45,0.45) 45%, transparent 100%)',
            }}
          />
        </motion.div>

        <AnimatePresence>
          {reveal === 'revealed' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0"
            >
              <div
                className="absolute inset-0 opacity-25"
                style={{ background: `radial-gradient(ellipse at 50% 42%, ${atmosphere}, transparent 70%)` }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute inset-0 flex flex-col justify-end p-5 sm:p-7 md:p-10">
          <motion.p
            style={{ x: labelX }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="font-sans text-[10px] md:text-xs font-semibold uppercase tracking-[0.3em] sm:tracking-[0.4em] text-[var(--accent-gold)]"
          >
            {categoryLabel}
          </motion.p>

          <h2 className="mt-2 sm:mt-3 font-display text-[clamp(1.75rem,5vw,4.5rem)] font-black uppercase leading-none text-[#DDE5F4] break-words">
            {profile.name}
          </h2>

          <p className="mt-2 sm:mt-3 font-sans text-xs sm:text-sm font-light tracking-[0.15em] sm:tracking-[0.2em] uppercase text-[#B4C0D8]">
            {profile.sport}
            <span className="mx-2 sm:mx-3 opacity-40">•</span>
            {profile.className}
          </p>

          <div className="mt-4 sm:mt-6 h-20 sm:h-24 md:h-28">
            <AnimatePresence mode="wait">
              {reveal === 'announcing' && (
                <motion.div
                  key="announce"
                  variants={blurReveal}
                  initial="hidden"
                  animate="visible"
                  exit={{ opacity: 0, filter: 'blur(6px)' }}
                  className="flex items-center gap-3 sm:gap-4"
                >
                  <span className="h-px w-6 sm:w-10 bg-[var(--accent-gold)]" />
                  <p className="font-sans text-xs sm:text-sm md:text-base font-semibold uppercase tracking-[0.25em] sm:tracking-[0.35em] text-[var(--accent-gold)]">
                    The Champion Is
                  </p>
                </motion.div>
              )}

              {reveal === 'revealed' && (
                <motion.div
                  key="winner"
                  variants={winnerVariants}
                  initial="hidden"
                  animate="visible"
                  className="flex flex-wrap items-center gap-3 sm:gap-4"
                >
                  <span className="relative flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] shrink-0">
                    <motion.span
                      className="text-xl sm:text-2xl"
                      animate={reducedMotion ? undefined : { scale: [1, 1.12, 1] }}
                      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      🏆
                    </motion.span>
                  </span>
                  <div>
                    <p className="font-sans text-[11px] sm:text-xs font-bold uppercase tracking-[0.25em] sm:tracking-[0.3em] text-[var(--accent-gold)]">
                      {category === 'sportsman' ? "Men's Champion Trophy" : "Women's Champion Trophy"}
                    </p>
                    <p className="font-sans text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[#B4C0D8]">
                      2026 — 2027 Sporty Season
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[var(--bg-raised)]">
        {[
          { value: profile.events, label: 'Events' },
          { value: profile.podiums, label: 'Podiums' },
          { value: profile.golds, label: 'Gold' },
        ].map((s) => (
          <div key={s.label} className="px-2 sm:px-6 py-3 sm:py-4 text-center">
            <span className="font-display text-lg sm:text-xl md:text-2xl font-bold text-[var(--accent-gold)]">
              {String(s.value).padStart(2, '0')}
            </span>
            <span className="mt-1 block font-sans text-[8px] sm:text-[9px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-[var(--text-muted)] truncate">
              {s.label}
            </span>
          </div>
        ))}
      </div>
    </motion.article>
  );
}
