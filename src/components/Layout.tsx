import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { motion, useReducedMotion } from 'framer-motion';

const NAV_LINKS = [
  { href: '/home', label: 'Home', icon: 'home' },
  { href: '/events', label: 'Events', icon: 'stadium' },
  { href: '/leaderboard', label: 'Standings', icon: 'leaderboard' },
  { href: '/schools', label: 'Schools', icon: 'school' },
  { href: '/broadcast', label: 'Broadcast', icon: 'podcasts' },
  { href: '/athletes', label: 'Athletes', icon: 'directions_run' },
];

export type LightVariant = 'sapphire-mist' | 'champagne-ivory' | 'mint-breeze' | 'lavender-cloud';

export const LIGHT_VARIANTS: {
  id: LightVariant;
  label: string;
  swatchBg: string;
  swatchAccent: string;
  recommended?: boolean;
}[] = [
  {
    id: 'sapphire-mist',
    label: 'Sapphire Mist',
    swatchBg: '#EEF3FC',
    swatchAccent: '#1E4EB8',
    recommended: true,
  },
  {
    id: 'champagne-ivory',
    label: 'Champagne Ivory',
    swatchBg: '#F7F3EA',
    swatchAccent: '#8C5E08',
  },
  {
    id: 'mint-breeze',
    label: 'Mint Breeze',
    swatchBg: '#EDF7F4',
    swatchAccent: '#0F6E65',
  },
  {
    id: 'lavender-cloud',
    label: 'Lavender Cloud',
    swatchBg: '#F2EFFB',
    swatchAccent: '#4F38B8',
  },
];

interface LayoutProps {
  children: React.ReactNode;
  title?: string;
  description?: string;
  ogImage?: string;
}

export default function Layout({
  children,
  title = 'Universal AI University Athletics | Sporty',
  description = 'The official home of Universal AI University (UAi) Sports Club. Track Men and Women standings, school medals, events, and celebrate the Sporty of the Year.',
  ogImage = '/images/og-default.jpg',
}: LayoutProps) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const onSporty = router.pathname === '/sporty' || router.pathname === '/';
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = React.useState(false);
  const [theme, setTheme] = React.useState<'dark' | 'light'>('dark');
  const [lightVariant, setLightVariant] = React.useState<LightVariant>('sapphire-mist');
  const themeRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const current = document.documentElement.getAttribute('data-theme');
    if (current === 'light' || current === 'dark') {
      setTheme(current);
    }
    const v = document.documentElement.getAttribute('data-light-variant') as LightVariant | null;
    if (v && LIGHT_VARIANTS.some((item) => item.id === v)) {
      setLightVariant(v);
    }
  }, []);

  React.useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const applyTheme = (nextTheme: 'dark' | 'light', nextVariant?: LightVariant) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      localStorage.setItem('uai_theme', nextTheme);
    } catch {
      // ignore storage failure
    }
    if (nextVariant) {
      setLightVariant(nextVariant);
      document.documentElement.setAttribute('data-light-variant', nextVariant);
      try {
        localStorage.setItem('uai_light_variant', nextVariant);
      } catch {
        // ignore storage failure
      }
    }
  };

  React.useEffect(() => {
    const handleClose = () => setMobileMenuOpen(false);
    router.events.on('routeChangeStart', handleClose);
    return () => {
      router.events.off('routeChangeStart', handleClose);
    };
  }, [router]);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="theme-color" content={theme === 'dark' ? '#141B2D' : '#EEF3FC'} />

        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={ogImage} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta name="twitter:image" content={ogImage} />

        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div className="min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] selection:bg-[var(--accent-gold-tint)] selection:text-[var(--text-primary)]">
        {/* Header */}
        <header className="fixed top-0 z-50 w-full transition-all duration-500 bg-[var(--bg-header)] backdrop-blur-xl border-b border-[var(--border-subtle)] shadow-lg">
          <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-[var(--accent-gold-border)] to-transparent pointer-events-none" />
          <div className="mx-auto flex h-16 max-w-[1400px] items-center justify-between px-3.5 sm:px-6 md:px-10">
            <Link
              href="/home"
              className="flex items-center gap-2 sm:gap-3 shrink min-w-0"
              onClick={() => setMobileMenuOpen(false)}
            >
              <img
                alt="Universal AI University (UAi)"
                className="h-6 xs:h-7 sm:h-8 md:h-9 w-auto object-contain drop-shadow-md shrink-0 max-w-[105px] xs:max-w-[130px] sm:max-w-none"
                src="/images/uaiu-logo.png"
              />
              <span className="h-5 sm:h-6 w-px bg-[var(--border-strong)] shrink-0 hidden xs:block" />
              <div className="flex items-center gap-2 min-w-0">
                <img
                  alt="UAi Sports Club"
                  className="h-7 xs:h-8 sm:h-9 md:h-10 w-auto object-contain drop-shadow-lg shrink-0"
                  src="/images/sports-club-logo.png"
                />
                <motion.span
                  initial={reducedMotion ? undefined : { opacity: 0, letterSpacing: '0.5em' }}
                  animate={{ opacity: 1, letterSpacing: '0.12em' }}
                  transition={{ duration: 1 }}
                  className="hidden font-display text-sm font-semibold text-[var(--text-primary)] xl:block truncate"
                >
                  UAi SPORTS CLUB
                </motion.span>
              </div>
            </Link>

            <nav className="hidden items-center gap-5 lg:gap-6 md:flex" aria-label="Main">
              {NAV_LINKS.map((l) => {
                const active =
                  router.pathname === l.href ||
                  (l.href === '/schools' && router.pathname.startsWith('/schools')) ||
                  (l.href === '/sports' && router.pathname.startsWith('/sports'));
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    className={`font-sans text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                      active
                        ? 'text-[var(--accent-gold)]'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {l.label}
                  </Link>
                );
              })}
              <Link
                href="/sporty"
                className={`font-sans text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                  onSporty
                    ? 'text-[var(--accent-gold)] underline decoration-[var(--accent-gold-border)] underline-offset-4'
                    : 'text-[var(--accent-gold)] hover:text-[var(--accent-gold-hover)]'
                }`}
              >
                Sporty
              </Link>
            </nav>

            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <Link
                href="/live"
                className="hidden items-center gap-2 rounded-full border border-[var(--status-live)]/40 bg-[var(--status-live-tint)] px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-[var(--text-primary)] transition-colors hover:bg-[var(--status-live)]/25 xl:flex"
              >
                <span className="relative flex h-2 w-2">
                  <motion.span
                    className="absolute inline-flex h-full w-full rounded-full bg-[var(--status-live)]"
                    animate={reducedMotion ? undefined : { scale: [1, 1.8, 1], opacity: [1, 0.4, 1] }}
                    transition={{ duration: 1.6, repeat: Infinity }}
                  />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[var(--status-live)]" />
                </span>
                Live
              </Link>

              {/* Dual Mode & Light Shade Selector */}
              <div className="relative" ref={themeRef}>
                <button
                  type="button"
                  onClick={() => setThemeMenuOpen((prev) => !prev)}
                  className="flex h-9 sm:h-10 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 sm:px-3 text-[var(--text-secondary)] transition-colors hover:border-[var(--accent-gold-border)] hover:text-[var(--accent-gold)]"
                  aria-label="Theme mode and color palette"
                  aria-expanded={themeMenuOpen}
                  title="Switch Dark / Light Mode & Light Variations"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {theme === 'dark' ? 'dark_mode' : 'light_mode'}
                  </span>
                  <span className="hidden sm:inline font-sans text-[10px] font-bold uppercase tracking-wider">
                    {theme === 'dark' ? 'Dark' : 'Light'}
                  </span>
                  <span className="material-symbols-outlined text-[14px]">expand_more</span>
                </button>

                {themeMenuOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-3 shadow-2xl z-50">
                    <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2 px-1">
                      Display Mode
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 mb-3">
                      <button
                        type="button"
                        onClick={() => applyTheme('dark')}
                        className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border transition-all ${
                          theme === 'dark'
                            ? 'bg-[var(--accent-gold)] text-[var(--on-accent)] border-[var(--accent-gold)]'
                            : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-raised)]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">dark_mode</span>
                        <span>Dark</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => applyTheme('light', lightVariant)}
                        className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold border transition-all ${
                          theme === 'light'
                            ? 'bg-[var(--accent-gold)] text-[var(--on-accent)] border-[var(--accent-gold)]'
                            : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:bg-[var(--bg-raised)]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-sm">light_mode</span>
                        <span>Light</span>
                      </button>
                    </div>

                    <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--text-muted)] mb-2 px-1">
                      Light Mode Shades (4 Colors)
                    </div>
                    <div className="space-y-1.5">
                      {LIGHT_VARIANTS.map((v) => {
                        const active = theme === 'light' && lightVariant === v.id;
                        return (
                          <button
                            key={v.id}
                            type="button"
                            onClick={() => applyTheme('light', v.id)}
                            className={`w-full flex items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-semibold border transition-all ${
                              active
                                ? 'border-[var(--accent-gold)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                                : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span
                                className="h-4 w-4 rounded-full border shrink-0 flex items-center justify-center"
                                style={{ backgroundColor: v.swatchBg, borderColor: v.swatchAccent }}
                              >
                                <span
                                  className="h-2 w-2 rounded-full"
                                  style={{ backgroundColor: v.swatchAccent }}
                                />
                              </span>
                              <span className="truncate">{v.label}</span>
                            </div>
                            {v.recommended && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] shrink-0">
                                Best
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/search"
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                aria-label="Search"
              >
                <span className="material-symbols-outlined text-[19px]">search</span>
              </Link>
              <Link
                href="/admin/login"
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                aria-label="Admin"
              >
                <span className="material-symbols-outlined text-[19px]">account_circle</span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] md:hidden transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-gold)]"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
              >
                <span className="material-symbols-outlined text-2xl">
                  {mobileMenuOpen ? 'close' : 'menu'}
                </span>
              </button>
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="border-b border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 sm:px-6 py-5 backdrop-blur-2xl md:hidden shadow-2xl max-h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[var(--accent-gold)] text-xs">★</span>
                    <span className="font-sans text-[11px] font-bold tracking-[0.2em] text-[var(--accent-gold)]">
                      UAi ATHLETICS
                    </span>
                  </div>
                  <span className="font-sans text-[10px] font-medium uppercase tracking-widest text-[var(--text-muted)]">
                    2026–2027
                  </span>
                </div>

                <nav className="flex flex-col gap-1.5" aria-label="Mobile Navigation">
                  {NAV_LINKS.map((l) => {
                    const active =
                      router.pathname === l.href ||
                      (l.href === '/schools' && router.pathname.startsWith('/schools'));
                    return (
                      <Link
                        key={l.href}
                        href={l.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex h-12 items-center justify-between rounded-xl px-3.5 font-sans text-xs font-bold uppercase tracking-[0.18em] transition-colors ${
                          active
                            ? 'bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] border border-[var(--accent-gold-border)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)] hover:text-[var(--text-primary)] border border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`material-symbols-outlined text-lg ${
                              active ? 'text-[var(--accent-gold)]' : 'text-[var(--text-muted)]'
                            }`}
                          >
                            {l.icon}
                          </span>
                          <span className="truncate">{l.label}</span>
                        </div>
                        <span className="material-symbols-outlined text-sm opacity-50">chevron_right</span>
                      </Link>
                    );
                  })}

                  <Link
                    href="/sporty"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex h-12 items-center justify-between rounded-xl px-3.5 font-sans text-xs font-bold uppercase tracking-[0.18em] transition-colors mt-1 ${
                      onSporty
                        ? 'bg-[var(--accent-gold-tint)] text-[var(--accent-gold)] border border-[var(--accent-gold-border)]'
                        : 'bg-[var(--bg-raised)] text-[var(--accent-gold)] border border-[var(--border-subtle)]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-base shrink-0">🏆</span>
                      <span className="truncate">Sporty</span>
                    </div>
                    <span className="material-symbols-outlined text-sm opacity-60">chevron_right</span>
                  </Link>

                  <Link
                    href="/live"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex h-12 items-center justify-between rounded-xl border border-[var(--status-live)]/35 bg-[var(--status-live-tint)] px-3.5 font-sans text-xs font-bold uppercase tracking-[0.18em] text-[var(--text-primary)] transition-colors mt-1"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="relative flex h-2.5 w-2.5 shrink-0">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--status-live)] opacity-75" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--status-live)]" />
                      </span>
                      <span className="truncate">Watch Live Broadcast</span>
                    </div>
                    <span className="rounded bg-[var(--status-live)] px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-widest text-[var(--on-accent)] shrink-0">
                      LIVE
                    </span>
                  </Link>
                </nav>

                {/* Mobile Theme Mode & Light Variations */}
                <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => applyTheme('dark')}
                      className={`py-2 rounded-lg border text-xs font-bold ${
                        theme === 'dark'
                          ? 'bg-[var(--accent-gold)] text-[var(--on-accent)] border-[var(--accent-gold)]'
                          : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      Dark Mode
                    </button>
                    <button
                      type="button"
                      onClick={() => applyTheme('light', lightVariant)}
                      className={`py-2 rounded-lg border text-xs font-bold ${
                        theme === 'light'
                          ? 'bg-[var(--accent-gold)] text-[var(--on-accent)] border-[var(--accent-gold)]'
                          : 'bg-[var(--bg-input)] text-[var(--text-secondary)] border-[var(--border-subtle)]'
                      }`}
                    >
                      Light Mode
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {LIGHT_VARIANTS.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => applyTheme('light', v.id)}
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold ${
                          theme === 'light' && lightVariant === v.id
                            ? 'border-[var(--accent-gold)] bg-[var(--bg-raised)] text-[var(--text-primary)]'
                            : 'border-[var(--border-subtle)] bg-[var(--bg-input)] text-[var(--text-secondary)]'
                        }`}
                      >
                        <span
                          className="h-3 w-3 rounded-full border shrink-0"
                          style={{ backgroundColor: v.swatchBg, borderColor: v.swatchAccent }}
                        />
                        <span className="truncate">{v.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </header>

        {/* Content */}
        <main className="min-h-screen">{children}</main>

        {/* Footer */}
        <footer className="relative z-10 mt-24 overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent-gold-border)] to-transparent" />
          <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 md:grid-cols-4 md:px-10">
            <div className="md:col-span-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3.5 sm:gap-5 mb-6">
                  <img
                    alt="Universal AI University"
                    src="/images/uaiu-logo.png"
                    className="h-8 sm:h-10 w-auto object-contain drop-shadow-md opacity-95 max-w-[140px] sm:max-w-none"
                  />
                  <span className="h-6 sm:h-8 w-px bg-[var(--border-strong)]" />
                  <img
                    alt="UAi Sports Club"
                    src="/images/sports-club-logo.png"
                    className="h-11 sm:h-14 w-auto object-contain drop-shadow-xl opacity-90"
                  />
                </div>
                <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.4em] text-[var(--accent-gold)]">
                  Universal AI University
                </p>
                <h2 className="mt-2 font-display text-2xl md:text-3xl font-black leading-none text-[var(--text-primary)]">
                  UAi SPORTS CLUB
                </h2>
                <p className="mt-4 max-w-sm font-sans text-sm font-light text-[var(--text-secondary)] leading-relaxed">
                  The season continues. The legacy remains. Track Men&apos;s and Women&apos;s divisions, school medals, and campus champions.
                </p>

                <div className="mt-8 font-sans text-xs text-[var(--text-muted)] leading-relaxed max-w-xs">
                  <p className="font-bold text-[var(--text-secondary)] mb-1">Universal AI University Campus</p>
                  <p>Kushivili, Vadap,</p>
                  <p>Karjat, Maharashtra 410201,</p>
                  <p>India</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 pt-4">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.3em] text-[var(--text-secondary)] mb-2">
                Platform
              </h3>
              <Link
                href="/leaderboard"
                className="font-sans text-sm text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
              >
                Men&apos;s &amp; Women&apos;s Standings
              </Link>
              <Link
                href="/schools"
                className="font-sans text-sm text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
              >
                Schools &amp; Sports Drill-Down
              </Link>
              <Link
                href="/athletes"
                className="font-sans text-sm text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
              >
                Athlete Directory
              </Link>
              <Link
                href="/events"
                className="font-sans text-sm text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
              >
                Events &amp; Draws
              </Link>
              <Link
                href="/sporty"
                className="font-sans text-sm text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors"
              >
                Sporty of the Year
              </Link>
              <Link
                href="/contact"
                className="font-sans text-sm text-[var(--text-muted)] hover:text-[var(--accent-gold)] transition-colors mt-1"
              >
                Contact Us
              </Link>
            </div>

            <div className="flex flex-col items-start md:items-end gap-6 pt-4">
              <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.3em] text-[var(--text-secondary)]">
                Connect
              </h3>
              <a
                href="https://instagram.com/sportsclub_uai"
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col items-center gap-3"
              >
                <div className="bg-[#DDE5F4] p-2 rounded-xl border border-[var(--border-subtle)] shadow-md transition-shadow">
                  <img src="/images/insta-qr.png" alt="Instagram QR" className="w-24 h-24 object-contain rounded-lg" />
                </div>
                <div className="flex items-center gap-2 text-[var(--text-secondary)] group-hover:text-[var(--accent-gold)] transition-colors">
                  <span className="font-sans text-xs font-semibold tracking-wider">@SPORTSCLUB_UAI</span>
                  <span className="material-symbols-outlined text-sm">open_in_new</span>
                </div>
              </a>
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] py-6 px-5 flex flex-col md:flex-row justify-between items-center gap-4 bg-[var(--bg-input)]">
            <p className="font-sans text-[10px] tracking-[0.25em] text-[var(--text-muted)]">
              © {new Date().getFullYear()} UNIVERSAL AI UNIVERSITY — UAi SPORTS CLUB OS
            </p>
            <div className="flex items-center gap-6">
              <Link
                href="/privacy"
                className="font-sans text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="font-sans text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                Terms of Service
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
