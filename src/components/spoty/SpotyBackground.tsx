import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from 'framer-motion';

interface Props {
  mouseX: MotionValue<number>;
  mouseY: MotionValue<number>;
  spotlightX: MotionValue<number>;
  spotlightY: MotionValue<number>;
}

export default function SpotyBackground({ mouseX, mouseY, spotlightX, spotlightY }: Props) {
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scrollY = useTransform(scrollYProgress, [0, 1], [0, -120]);

  const ringX = useTransform(mouseX, [-1, 1], [-16, 16]);
  const ringY = useTransform(mouseY, [-1, 1], [-10, 10]);
  const glowX = useTransform(mouseX, [-1, 1], [-28, 28]);
  const glowY = useTransform(mouseY, [-1, 1], [-18, 18]);

  const particles = Array.from({ length: 18 });

  return (
    <div aria-hidden className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[var(--bg-page)]">
      <div
        className="absolute inset-0 opacity-95"
        style={{
          background:
            'radial-gradient(ellipse at 50% -15%, var(--bg-raised) 0%, var(--bg-card) 50%, var(--bg-page) 100%)',
        }}
      />

      <motion.div
        style={{ x: glowX, y: glowY }}
        className="absolute -top-40 left-1/4 w-[640px] h-[640px] rounded-full opacity-[0.08] bg-[var(--accent-gold)] blur-[140px]"
      />
      <motion.div
        style={{ x: glowX, y: glowY }}
        className="absolute -bottom-48 right-1/4 w-[560px] h-[560px] rounded-full opacity-[0.08] bg-[var(--accent-blue)] blur-[160px]"
      />

      <motion.div
        style={{ x: ringX, y: ringY, rotate: 45 }}
        className="absolute top-1/2 left-1/2 w-[420px] h-[420px] md:w-[620px] md:h-[620px] rounded-full border border-[var(--accent-gold-border)] opacity-35"
      >
        <div className="absolute inset-10 rounded-full border border-[var(--accent-gold-border)] opacity-45" />
        <div className="absolute inset-24 rounded-full border border-[var(--border-subtle)] opacity-60" />
      </motion.div>

      <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(var(--text-primary)_1px,transparent_1px),linear-gradient(90deg,var(--text-primary)_1px,transparent_1px)] bg-[size:120px_120px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />

      {!reducedMotion &&
        particles.map((_, i) => (
          <motion.span
            key={i}
            className="absolute w-[2px] h-[2px] rounded-full bg-[var(--accent-gold)] opacity-35"
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%` }}
            animate={{ y: [0, -34, 0], opacity: [0.1, 0.45, 0.1] }}
            transition={{ duration: 9 + (i % 5) * 2.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.7 }}
          />
        ))}

      <motion.div style={{ y: scrollY }} className="absolute inset-0" />

      <motion.div
        style={{ x: spotlightX, y: spotlightY }}
        className="absolute w-[520px] h-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.06] bg-[radial-gradient(circle,var(--accent-gold)_0%,transparent_70%)]"
      />
    </div>
  );
}
