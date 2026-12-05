import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { signOut, useSession } from 'next-auth/react';
import CinematicBackground from '@/components/cinema/CinematicBackground';
import ThemeSwitcher from '@/components/ThemeSwitcher';

export default function AdminLayout({
  children,
  title = 'Operations Center | UAi Sports Club',
}: {
  children: React.ReactNode;
  title?: string;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const handleClose = () => setMobileOpen(false);
    router.events.on('routeChangeStart', handleClose);
    return () => {
      router.events.off('routeChangeStart', handleClose);
    };
  }, [router]);

  const NAV = [
    { href: '/admin/dashboard', icon: 'analytics', label: 'Command Center' },
    { href: '/admin/students', icon: 'group', label: 'Athletes & Excel' },
    { href: '/admin/events', icon: 'event', label: 'Sports & Events' },
    { href: '/admin/results', icon: 'emoji_events', label: 'Results & Medals' },
    { href: '/admin/broadcasts', icon: 'live_tv', label: 'Broadcasts' },
    { href: '/admin/rules', icon: 'rule', label: 'Point Rules' },
    { href: '/admin/audit', icon: 'history', label: 'Audit Logs' },
    { href: '/admin/roles', icon: 'admin_panel_settings', label: 'Access Control' },
  ];

  const activeNav = NAV.find((item) => router.pathname.startsWith(item.href));

  return (
    <>
      <Head>
        <title>{title}</title>
      </Head>
      <div className="flex h-screen overflow-hidden bg-[var(--bg-page)] text-[var(--text-primary)] font-sans antialiased">
        <CinematicBackground tone="ops" />

        {/* DESKTOP SIDEBAR */}
        <nav className="relative z-20 hidden md:flex flex-col h-full w-72 bg-[var(--bg-card)] backdrop-blur-xl border-r border-[var(--border-subtle)] shrink-0">
          <div className="px-6 pt-7 pb-5">
            <Link href="/home" className="flex items-center gap-3.5 group">
              <img
                src="/images/sports-club-logo.png"
                alt="UAi Sports Club"
                className="h-10 w-auto object-contain group-hover:scale-105 transition-transform"
              />
              <div className="flex flex-col min-w-0">
                <span className="text-[10px] font-black tracking-[0.22em] text-[var(--accent-gold)]">
                  <span className="normal-case">UAi</span> UNIVERSITY
                </span>
                <span className="font-display text-base font-black uppercase text-[var(--text-primary)] tracking-wide truncate">
                  Sports Club
                </span>
              </div>
            </Link>
          </div>

          <div className="px-6 pb-5 border-b border-[var(--border-subtle)]">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--text-muted)] mb-2">
              Operations Center
            </h2>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-[var(--status-success)] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--status-success)]" />
                </span>
                <span className="text-[11px] uppercase tracking-widest text-[var(--status-success)] font-bold">
                  System Online
                </span>
              </div>
              {session?.user?.role && (
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] border border-[var(--accent-gold-border)]">
                  {session.user.role === 'SUPER_ADMIN' ? 'Super Admin' : 'Coordinator'}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-col flex-1 overflow-y-auto px-3.5 py-5 gap-1.5 hide-scrollbar">
            {NAV.map((l) => {
              const active = router.pathname.startsWith(l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`flex items-center gap-3.5 px-4 py-2.5 rounded-xl transition-all duration-200 border-l-2 ${
                    active
                      ? 'bg-[var(--accent-gold-tint)] border-[var(--accent-gold)] text-[var(--text-primary)] font-bold'
                      : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${
                      active ? 'text-[var(--accent-gold)]' : 'text-[var(--text-muted)]'
                    }`}
                    style={{ fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    {l.icon}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider">{l.label}</span>
                </Link>
              );
            })}
          </div>

          <div className="p-4 border-t border-[var(--border-subtle)] bg-[var(--bg-card)] space-y-2">
            <Link
              href="/home"
              className="flex items-center justify-between w-full px-4 py-2.5 text-[var(--accent-blue)] bg-[var(--accent-blue-tint)] hover:opacity-90 rounded-xl transition-all text-xs font-bold uppercase tracking-wider"
            >
              <span>View Live Website</span>
              <span className="material-symbols-outlined text-sm">open_in_new</span>
            </Link>
            <button
              onClick={() => signOut({ callbackUrl: '/admin/login' })}
              className="flex items-center justify-between w-full px-4 py-2.5 text-[var(--status-live)] hover:bg-[var(--status-live-tint)] rounded-xl transition-all text-xs font-bold uppercase tracking-wider"
            >
              <span>Sign Out</span>
              <span className="material-symbols-outlined text-sm">power_settings_new</span>
            </button>
          </div>
        </nav>

        {/* MOBILE HEADER */}
        <nav className="md:hidden fixed w-full top-0 z-30 flex items-center justify-between px-4 py-2.5 bg-[var(--bg-header)] backdrop-blur-md border-b border-[var(--border-subtle)]">
          <Link href="/admin/dashboard" className="flex items-center gap-2.5 min-w-0">
            <img src="/images/sports-club-logo.png" alt="UAi Sports Club" className="h-8 w-auto object-contain shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-black text-[var(--text-primary)] truncate">
                <span className="normal-case">UAi</span> Operations
              </p>
              <p className="text-[10px] font-semibold text-[var(--accent-gold)] truncate">
                {activeNav?.label || 'Admin Portal'}
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-2 shrink-0">
            <ThemeSwitcher align="right" />
            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="flex h-10 w-10 items-center justify-center rounded-xl text-[var(--text-primary)] bg-[var(--bg-raised)] border border-[var(--border-subtle)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-gold)]"
              aria-label={mobileOpen ? 'Close admin menu' : 'Open admin menu'}
              aria-expanded={mobileOpen}
            >
              <span className="material-symbols-outlined text-xl">{mobileOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </nav>

        {/* MOBILE DRAWER */}
        {mobileOpen && (
          <div className="md:hidden fixed inset-x-0 top-14 bottom-0 z-20 bg-[var(--bg-card)] backdrop-blur-2xl flex flex-col justify-between p-5 overflow-y-auto border-b border-[var(--border-subtle)]">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <span className="flex h-2 w-2 relative">
                    <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-[var(--status-success)] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--status-success)]" />
                  </span>
                  <span className="text-[10px] uppercase tracking-widest text-[var(--status-success)] font-bold">
                    System Online
                  </span>
                </div>
                {session?.user?.email && (
                  <span className="text-[11px] font-semibold text-[var(--text-muted)] truncate max-w-[160px]">
                    {session.user.email}
                  </span>
                )}
              </div>
              {NAV.map((l) => {
                const active = router.pathname.startsWith(l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3.5 px-4 py-3 rounded-xl transition-colors border-l-2 ${
                      active
                        ? 'bg-[var(--accent-gold-tint)] border-[var(--accent-gold)] text-[var(--text-primary)] font-bold'
                        : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{l.icon}</span>
                    <span className="text-xs font-bold uppercase tracking-wider">{l.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="pt-4 border-t border-[var(--border-subtle)] mt-6 space-y-2">
              <Link
                href="/home"
                className="flex items-center justify-between w-full px-4 py-3 text-[var(--accent-blue)] bg-[var(--accent-blue-tint)] rounded-xl text-xs font-bold uppercase tracking-wider"
              >
                <span>View Live Website</span>
                <span className="material-symbols-outlined text-sm">open_in_new</span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: '/admin/login' })}
                className="flex items-center justify-between w-full px-4 py-3 text-[var(--status-live)] bg-[var(--status-live-tint)] rounded-xl transition-all text-xs font-bold uppercase tracking-wider"
              >
                <span>Sign Out</span>
                <span className="material-symbols-outlined text-sm">power_settings_new</span>
              </button>
            </div>
          </div>
        )}

        {/* MAIN CONTENT AREA */}
        <main className="relative z-10 flex-1 flex flex-col h-full overflow-y-auto bg-transparent pt-[60px] md:pt-0">
          {/* Desktop Top Utility Bar */}
          <div className="hidden md:flex items-center justify-between px-8 lg:px-12 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-header)] backdrop-blur-md sticky top-0 z-20">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="font-bold text-[var(--accent-gold)]">
                <span className="normal-case">UAi</span> Sports OS
              </span>
              <span className="text-[var(--text-muted)]">/</span>
              <span className="font-bold text-[var(--text-primary)]">{activeNav?.label || 'Command Center'}</span>
            </div>
            <div className="flex items-center gap-4">
              {session?.user?.email && (
                <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg-raised)] border border-[var(--border-subtle)] text-xs">
                  <span className="material-symbols-outlined text-sm text-[var(--accent-blue)]">person</span>
                  <span className="font-semibold text-[var(--text-secondary)]">{session.user.email}</span>
                </div>
              )}
              <ThemeSwitcher align="right" />
            </div>
          </div>

          <div className="flex-1 w-full max-w-[1600px] mx-auto p-5 sm:p-6 md:p-10">{children}</div>
        </main>
      </div>
    </>
  );
}
