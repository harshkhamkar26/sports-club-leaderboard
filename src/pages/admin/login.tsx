import React, { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import ThemeSwitcher from '@/components/ThemeSwitcher';

const DEMO_EMAIL = 'demo@uaiu.edu';
const DEMO_PASS = 'UAiSports@2026';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signIn('credentials', {
        redirect: false,
        email: email.trim(),
        password,
      });

      if (result?.error) {
        setError('Invalid email or password. Use your admin account or Demo Access below.');
      } else {
        await router.push('/admin/dashboard');
      }
    } catch {
      setError('Sign-in failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setDemoLoading(true);
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASS);
    try {
      const result = await signIn('credentials', {
        redirect: false,
        email: DEMO_EMAIL,
        password: DEMO_PASS,
      });

      if (result?.error) {
        setError('Unable to start demo session. Please check server configuration.');
      } else {
        await router.push('/admin/dashboard');
      }
    } catch {
      setError('Demo login request failed. Please try again.');
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Admin Sign In | Universal AI University (UAi)</title>
      </Head>

      <main className="flex flex-col lg:flex-row w-full min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] antialiased overflow-y-auto selection:bg-[var(--accent-gold-tint)]">
        {/* Left Side: Brand Panel */}
        <div className="hidden lg:flex w-[52%] relative flex-col justify-between p-10 border-r border-[var(--border-subtle)] bg-[var(--bg-page)] overflow-hidden">
          {/* Subtle Brand Grid */}
          <div
            className="absolute inset-0 opacity-[0.06] pointer-events-none"
            style={{
              backgroundImage:
                'linear-gradient(var(--border-strong) 1px, transparent 1px), linear-gradient(90deg, var(--border-strong) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />

          {/* Top Badge */}
          <div className="relative z-10 flex items-center justify-between">
            <Link
              href="/home"
              className="inline-flex items-center gap-3.5 bg-[var(--bg-card)] border border-[var(--border-subtle)] rounded-2xl p-2.5 pr-5 shadow-md hover:border-[var(--accent-gold-border)] transition-colors"
            >
              <div className="bg-[var(--bg-raised)] rounded-xl p-2 border border-[var(--border-subtle)]">
                <img
                  src="/images/uaiu-logo.png"
                  alt="Universal AI University (UAi)"
                  className="w-8 h-8 object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black tracking-tight text-[var(--text-primary)]">
                  Universal AI University (<span className="normal-case">UAi</span>)
                </span>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[var(--accent-gold)]">
                  Sports Command OS
                </span>
              </div>
            </Link>
          </div>

          {/* Center Brand Showcase */}
          <div className="relative z-10 flex flex-col items-center text-center my-auto py-8">
            <div className="bg-[var(--bg-card)] p-7 rounded-3xl shadow-xl border border-[var(--border-subtle)] mb-7 flex items-center gap-6">
              <img
                src="/images/uaiu-logo.png"
                alt="Universal AI University (UAi)"
                className="w-20 h-20 object-contain"
              />
              <span className="h-14 w-px bg-[var(--border-strong)]" />
              <img
                src="/images/sports-club-logo.png"
                alt="UAi Sports Club"
                className="w-20 h-20 object-contain"
              />
            </div>

            <h1 className="text-4xl xl:text-5xl font-black tracking-tight text-[var(--text-primary)] mb-3">
              <span className="normal-case">UAi</span> Athletics Command Center
            </h1>
            <p className="text-sm font-medium text-[var(--text-secondary)] max-w-md leading-relaxed mb-7">
              Manage Men&apos;s &amp; Women&apos;s divisions, import student rosters in official master Excel format, verify podium medals, and hand off seamlessly to future batches.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-gold-tint)] border border-[var(--accent-gold-border)] px-3.5 py-1.5 text-xs font-bold text-[var(--accent-gold)]">
                <span className="material-symbols-outlined text-sm">emoji_events</span>
                Sporty Championship
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-blue-tint)] border border-[var(--accent-blue)]/30 px-3.5 py-1.5 text-xs font-bold text-[var(--accent-blue)]">
                <span className="material-symbols-outlined text-sm">table_view</span>
                Master Excel Ready
              </span>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="relative z-10 flex justify-between items-center text-[var(--text-muted)] text-xs font-semibold border-t border-[var(--border-subtle)] pt-5">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-sm text-[var(--accent-gold)]">verified_user</span>
              <span>Protected Admin Portal • Dark &amp; 4 Light Modes</span>
            </div>
            <span>
              &copy; {new Date().getFullYear()} Universal AI University (<span className="normal-case">UAi</span>)
            </span>
          </div>
        </div>

        {/* Right Side: Sign-In Card */}
        <div className="w-full lg:w-[48%] flex flex-col justify-between p-5 sm:p-8 md:p-12 bg-[var(--bg-card)] relative min-h-screen lg:min-h-0">
          {/* Top Utility Bar with Theme Switcher */}
          <div className="flex items-center justify-between gap-3 mb-6">
            <Link
              href="/home"
              className="lg:hidden inline-flex items-center gap-2.5 min-w-0"
            >
              <img src="/images/uaiu-logo.png" alt="UAi" className="w-8 h-8 object-contain shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-black text-[var(--text-primary)] truncate">
                  <span className="normal-case">UAi</span> Sports Club
                </p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--accent-gold)]">
                  Admin Sign In
                </p>
              </div>
            </Link>
            <div className="hidden lg:flex items-center gap-2 text-xs font-semibold text-[var(--text-muted)]">
              <span className="material-symbols-outlined text-sm text-[var(--accent-gold)]">palette</span>
              <span>Theme Mode &amp; Shades</span>
            </div>
            <ThemeSwitcher align="right" />
          </div>

          <div className="w-full max-w-[420px] mx-auto my-auto">
            {/* Header */}
            <div className="flex flex-col items-center text-center mb-7">
              <div className="w-14 h-14 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-raised)] flex items-center justify-center mb-4 shadow-sm">
                <span className="material-symbols-outlined text-[var(--accent-blue)] text-2xl">admin_panel_settings</span>
              </div>
              <h2 className="text-3xl font-black tracking-tight text-[var(--text-primary)] mb-1.5">
                Admin Sign In
              </h2>
              <p className="text-xs sm:text-sm font-medium text-[var(--text-secondary)]">
                Sign in with your <span className="normal-case font-bold">UAi</span> Sports Admin account or launch Instant Presentation Access
              </p>
            </div>

            {error && (
              <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl text-center">
                <p className="text-red-500 dark:text-red-400 text-xs sm:text-sm font-semibold">{error}</p>
              </div>
            )}

            {/* Perpetual Dummy Presentation Access Card */}
            <div className="mb-6 rounded-2xl border border-[var(--accent-gold-border)] bg-[var(--accent-gold-tint)] p-4">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-[var(--accent-gold)]">
                    <span className="material-symbols-outlined text-xs">bolt</span>
                    Perpetual Demo Access
                  </span>
                  <h3 className="text-sm font-black text-[var(--text-primary)] mt-0.5">
                    Presentation &amp; Batch Handover Admin
                  </h3>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                  Always Active
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-3.5 bg-[var(--bg-card)] rounded-xl p-2.5 border border-[var(--border-subtle)]">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Email
                  </span>
                  <code className="font-mono font-bold text-[var(--text-primary)] select-all">{DEMO_EMAIL}</code>
                </div>
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Password
                  </span>
                  <code className="font-mono font-bold text-[var(--text-primary)] select-all">{DEMO_PASS}</code>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={demoLoading || loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl font-black text-xs uppercase tracking-wider bg-[var(--accent-gold)] text-[var(--on-accent)] hover:opacity-95 active:scale-[0.99] transition-all shadow-sm disabled:opacity-60"
              >
                <span className="material-symbols-outlined text-base">present_to_all</span>
                {demoLoading ? 'Starting Presentation Session...' : 'One-Click Demo Admin Login'}
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex py-2 items-center mb-5">
              <div className="flex-grow border-t border-[var(--border-subtle)]" />
              <span className="flex-shrink mx-3 text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)]">
                Or Sign In Manually
              </span>
              <div className="flex-grow border-t border-[var(--border-subtle)]" />
            </div>

            {/* Credentials Form */}
            <form className="space-y-4" onSubmit={handleLogin}>
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[var(--text-secondary)]" htmlFor="email">
                  Admin Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-[var(--text-muted)] text-lg">mail</span>
                  </div>
                  <input
                    className="block w-full pl-11 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)] font-medium transition-all"
                    id="email"
                    name="email"
                    placeholder="admin@uaiu.edu"
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <label className="block text-xs font-bold text-[var(--text-secondary)]" htmlFor="password">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="text-xs font-semibold text-[var(--accent-blue)] hover:underline"
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <span className="material-symbols-outlined text-[var(--text-muted)] text-lg">lock</span>
                  </div>
                  <input
                    className="block w-full pl-11 pr-4 py-3 bg-[var(--bg-input)] border border-[var(--border-strong)] rounded-xl text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-blue)] font-medium transition-all"
                    id="password"
                    name="password"
                    placeholder="Enter admin password"
                    required
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-bold text-sm text-[var(--on-accent)] bg-[var(--accent-blue)] hover:opacity-95 focus:outline-none focus:ring-4 focus:ring-[var(--accent-blue-tint)] transition-all shadow-md disabled:opacity-60"
                type="submit"
                disabled={loading || demoLoading}
              >
                <span className="material-symbols-outlined text-base">login</span>
                {loading ? 'Signing In...' : 'Sign In to Command Center'}
              </button>
            </form>
          </div>

          {/* Footer Links */}
          <div className="mt-8 pt-5 border-t border-[var(--border-subtle)] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
            <Link
              href="/home"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-blue)] hover:underline"
            >
              <span className="material-symbols-outlined text-sm">arrow_back</span>
              Back to Public Portal
            </Link>
            <p className="font-medium text-[var(--text-muted)]">
              Universal AI University (<span className="normal-case">UAi</span>) Sports Club
            </p>
          </div>
        </div>
      </main>
    </>
  );
}
