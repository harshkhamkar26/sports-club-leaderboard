import { motion } from 'framer-motion';
import { timelineVariants, staggerContainer } from './variants';

interface Moment {
  label: string;
  meta: string;
  milestone?: boolean;
}

interface Props {
  moments: Moment[];
}

export default function ChampionshipMoments({ moments }: Props) {
  return (
    <section className="relative mx-auto w-full max-w-6xl px-6 py-24 md:px-10" aria-label="Championship moments">
      <motion.p
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        className="font-sans text-[10px] md:text-xs font-semibold uppercase tracking-[0.4em] text-[var(--accent-gold)]"
      >
        Championship Moments
      </motion.p>
      <motion.h2
        variants={staggerContainer(0.1)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        className="mt-3 font-display text-3xl md:text-5xl font-black uppercase text-[var(--text-primary)]"
      >
        The Road to the Crown
      </motion.h2>

      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-100px' }}
        variants={staggerContainer(0.18, 0.2)}
        className="mt-16 hidden gap-4 overflow-x-auto pb-6 md:flex md:overflow-visible"
      >
        {moments.map((m, i) => (
          <motion.div key={m.label + i} variants={timelineVariants} className="relative shrink-0">
            <div className="relative w-56 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 transition-colors duration-500 hover:border-[var(--accent-gold-border)]">
              {m.milestone && (
                <span className="absolute right-4 top-4 font-sans text-[9px] font-bold uppercase tracking-[0.25em] text-[var(--accent-gold)]">
                  Milestone
                </span>
              )}
              <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--text-muted)]">
                Event {String(i + 1).padStart(2, '0')}
              </span>
              <h3
                className={`mt-3 font-display text-2xl font-bold uppercase ${
                  m.milestone ? 'text-[var(--accent-gold)]' : 'text-[var(--text-primary)]'
                }`}
              >
                {m.label}
              </h3>
              <p className="mt-2 font-sans text-xs font-light tracking-wide text-[var(--text-secondary)]">
                {m.meta}
              </p>
            </div>
            {i < moments.length - 1 && (
              <span className="absolute -right-4 top-1/2 hidden h-px w-4 bg-[var(--accent-gold-border)] md:block" />
            )}
          </motion.div>
        ))}
      </motion.div>

      <motion.ol
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: '-80px' }}
        variants={staggerContainer(0.16, 0.15)}
        className="relative mt-12 space-y-10 border-l border-[var(--border-subtle)] pl-8 md:hidden"
      >
        {moments.map((m, i) => (
          <motion.li key={m.label + i} variants={timelineVariants} className="relative">
            <span
              className={`absolute -left-[37px] top-1 h-2.5 w-2.5 rounded-full ${
                m.milestone ? 'bg-[var(--accent-gold)]' : 'bg-[var(--text-muted)]'
              }`}
            />
            <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.3em] text-[var(--text-muted)]">
              Event {String(i + 1).padStart(2, '0')}
            </span>
            <h3
              className={`mt-1 font-display text-2xl font-bold uppercase ${
                m.milestone ? 'text-[var(--accent-gold)]' : 'text-[var(--text-primary)]'
              }`}
            >
              {m.label}
            </h3>
            <p className="mt-1 font-sans text-sm font-light text-[var(--text-secondary)]">{m.meta}</p>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  );
}
