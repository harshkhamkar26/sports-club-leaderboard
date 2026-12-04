import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { motion } from 'framer-motion';

export default function Splash() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const duration = 4000;
    const interval = 50;
    const steps = duration / interval;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      setProgress((currentStep / steps) * 100);
      if (currentStep >= steps) {
        clearInterval(timer);
        router.push('/sporty');
      }
    }, interval);

    return () => clearInterval(timer);
  }, [router]);

  const handleSkip = () => {
    router.push('/sporty');
  };

  return (
    <>
      <Head>
        <title>Universal AI University | Sporty of the Year</title>
      </Head>
      <main
        onClick={handleSkip}
        className="min-h-screen bg-[var(--bg-page)] flex flex-col items-center justify-center cursor-pointer overflow-hidden relative selection:bg-transparent"
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'linear-gradient(to bottom, var(--bg-page), var(--bg-card), var(--bg-page))',
          }}
        />
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
          className="relative z-10 bg-[var(--bg-card)] p-6 rounded-[2rem] border border-[var(--border-subtle)] shadow-2xl mb-12 backdrop-blur-md"
        >
          <img src="/images/uaiu-logo.png" alt="UAI" className="w-24 h-24 object-contain drop-shadow-xl" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4, ease: 'easeOut' }}
          className="text-center z-10"
        >
          <h1 className="font-display text-4xl md:text-6xl font-black tracking-tight mb-6">
            <span className="text-[var(--accent-blue)]">UNIVERSAL AI UNIV</span>
            <span className="text-[var(--accent-gold)]">ERSITY</span>
          </h1>

          <motion.h2
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="text-[var(--accent-blue)] font-display text-2xl font-bold tracking-widest uppercase mb-8"
          >
            Sporty of the Year
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 1.2 }}
            className="text-[var(--text-muted)] text-sm font-medium tracking-wide"
          >
            Where Champions Rise • Equal Grit, Unlimited Glory
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.5 }}
          className="absolute bottom-20 flex flex-col items-center z-10 w-full"
        >
          <div className="w-48 h-1 bg-[var(--bg-raised)] rounded-full mb-6 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[var(--accent-blue)] to-[var(--accent-gold)] transition-all duration-75 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-xs uppercase tracking-widest text-[var(--text-muted)]">Tap anywhere to enter</span>
        </motion.div>
      </main>
    </>
  );
}
