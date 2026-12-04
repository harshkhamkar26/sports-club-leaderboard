import { motion, useReducedMotion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';

export type CinematicTone = 'arena' | 'race' | 'live' | 'story' | 'ops';

interface Tone {
  accent: string;
  glow: string;
  glow2: string;
}

const TONES: Record<CinematicTone, Tone> = {
  arena: { accent: '#E3C572', glow: '#8EB4FF', glow2: '#3B66B8' },
  race: { accent: '#E3C572', glow: '#8EB4FF', glow2: '#5B62B8' },
  live: { accent: '#8EB4FF', glow: '#6AD4A8', glow2: '#3B66B8' },
  story: { accent: '#E3C572', glow: '#96A5C2', glow2: '#B4C0D8' },
  ops: { accent: '#E3C572', glow: '#8EB4FF', glow2: '#283352' },
};

interface Props {
  tone?: CinematicTone;
  className?: string;
}

export default function CinematicBackground({ tone = 'arena', className = '' }: Props) {
  const reducedMotion = useReducedMotion();
  const t = TONES[tone];

  const px = useMotionValue(-600);
  const py = useMotionValue(-600);
  const sx = useSpring(px, { stiffness: 60, damping: 20 });
  const sy = useSpring(py, { stiffness: 60, damping: 20 });
  const glowX = useTransform(sx, (v) => v * 0.05);
  const glowY = useTransform(sy, (v) => v * 0.05);

  const particles = Array.from({ length: 14 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      px.set(e.clientX);
      py.set(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [px, py]);

  return (
    <div aria-hidden className={`fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[var(--bg-page)] ${className}`}>
      <div
        className="absolute inset-0 opacity-90"
        style={{
          background:
            'radial-gradient(ellipse at 50% -15%, var(--bg-raised) 0%, var(--bg-card) 48%, var(--bg-page) 100%)',
        }}
      />

      <motion.div
        style={{ x: glowX, y: glowY }}
        className="absolute -top-40 left-1/4 h-[640px] w-[640px] rounded-full opacity-[0.12] blur-[140px]"
      >
        <div className="h-full w-full rounded-full" style={{ background: t.glow }} />
      </motion.div>
      <motion.div
        style={{ x: glowX, y: glowY }}
        className="absolute -bottom-48 right-1/4 h-[560px] w-[560px] rounded-full opacity-[0.09] blur-[160px]"
      >
        <div className="h-full w-full rounded-full" style={{ background: t.glow2 }} />
      </motion.div>

      <div className="absolute top-1/2 left-1/2 h-[620px] w-[620px] -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-full border border-[var(--border-subtle)] opacity-45">
        <div className="absolute inset-16 rounded-full border border-[var(--border-subtle)] opacity-70" />
        <div className="absolute inset-32 rounded-full border border-[var(--border-subtle)] opacity-50" />
      </div>

      <div className="absolute inset-0 opacity-[0.04] bg-[linear-gradient(var(--text-primary)_1px,transparent_1px),linear-gradient(90deg,var(--text-primary)_1px,transparent_1px)] bg-[size:120px_120px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />

      {!reducedMotion &&
        particles.map((_, i) => (
          <motion.span
            key={i}
            className="absolute h-[2px] w-[2px] rounded-full"
            style={{ left: `${(i * 41) % 100}%`, top: `${(i * 59) % 100}%`, background: t.accent }}
            animate={{ y: [0, -30, 0], opacity: [0.08, 0.36, 0.08] }}
            transition={{ duration: 8 + (i % 5) * 2.2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
          />
        ))}

      <motion.div
        style={{ x: sx, y: sy }}
        className="absolute h-[520px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.06]"
      >
        <div
          className="h-full w-full rounded-full"
          style={{ background: `radial-gradient(circle, ${t.accent} 0%, transparent 70%)` }}
        />
      </motion.div>
    </div>
  );
}
