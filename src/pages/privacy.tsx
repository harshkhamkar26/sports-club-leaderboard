import React from 'react';
import Layout from '@/components/Layout';
import CinematicBackground from '@/components/cinema/CinematicBackground';

export default function PrivacyPolicy() {
  return (
    <Layout title="Privacy Policy | Universal AI University Sports">
      <CinematicBackground tone="ops" />
      <div className="relative z-10 w-full min-h-screen pt-28 sm:pt-32 pb-20 sm:pb-24 px-4 sm:px-5">
        <div className="max-w-3xl mx-auto bg-[var(--bg-card)] p-5 sm:p-8 md:p-12 rounded-2xl sm:rounded-3xl border border-[var(--border-subtle)] space-y-4 text-[var(--text-secondary)]">
          <h1 className="font-display text-3xl font-black uppercase tracking-widest text-[var(--accent-gold)]">
            Privacy Policy
          </h1>
          <p className="text-xs text-[var(--text-muted)]">Last updated: December 2026</p>

          <p>
            At Universal AI University Sports Club, we are committed to protecting your privacy. This Privacy Policy explains how your personal information is collected, used, and disclosed by the UAi Sports &amp; Sporty platform.
          </p>

          <h2 className="font-display text-xl font-bold text-[var(--text-primary)] pt-2">1. Information We Collect</h2>
          <p>
            We collect information you provide directly to us, such as when you submit contact forms, register for events, or interact with the platform. This includes names, emails, and student IDs.
          </p>

          <h2 className="font-display text-xl font-bold text-[var(--text-primary)] pt-2">2. How We Use Your Information</h2>
          <p>
            We use the information we collect primarily to provide, maintain, protect and improve our platform including Men&apos;s &amp; Women&apos;s division standings, school participation reports, and live event broadcasts.
          </p>

          <h2 className="font-display text-xl font-bold text-[var(--text-primary)] pt-2">3. Contact Us</h2>
          <p>
            If you have any questions about this Privacy Policy, please contact us at the address provided in our footer.
          </p>
        </div>
      </div>
    </Layout>
  );
}
