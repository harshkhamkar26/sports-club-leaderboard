import React from 'react';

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

interface ThemeSwitcherProps {
  align?: 'left' | 'right';
}

export default function ThemeSwitcher({ align = 'right' }: ThemeSwitcherProps) {
  const [open, setOpen] = React.useState(false);
  const [theme, setTheme] = React.useState<'dark' | 'light'>('light');
  const [lightVariant, setLightVariant] = React.useState<LightVariant>('sapphire-mist');
  const ref = React.useRef<HTMLDivElement>(null);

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
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const applyTheme = (nextTheme: 'dark' | 'light', nextVariant?: LightVariant) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    try {
      localStorage.setItem('uai_theme_mode', nextTheme);
    } catch {
      // ignore storage errors
    }
    if (nextVariant) {
      setLightVariant(nextVariant);
      document.documentElement.setAttribute('data-light-variant', nextVariant);
      try {
        localStorage.setItem('uai_light_variant', nextVariant);
      } catch {
        // ignore storage errors
      }
    }
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Appearance settings (${theme === 'dark' ? 'Dark' : 'Light'} mode)`}
        title="Switch Dark / Light theme shades"
        className="w-9 h-9 rounded-full border border-[var(--border-strong)] bg-[var(--bg-raised)] hover:bg-[var(--bg-card)] text-[var(--text-primary)] flex items-center justify-center transition-colors shadow-sm"
      >
        <span className="material-symbols-outlined text-[18px] text-[var(--accent-gold)]">
          {theme === 'dark' ? 'dark_mode' : 'light_mode'}
        </span>
      </button>

      {open && (
        <div
          className={`absolute mt-2 w-60 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-card)] p-2.5 shadow-2xl z-50 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <p className="px-2 pt-1 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--text-muted)]">
            Theme &amp; Light Shades
          </p>

          <button
            type="button"
            onClick={() => {
              applyTheme('dark');
              setOpen(false);
            }}
            className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all mb-1 ${
              theme === 'dark'
                ? 'bg-[var(--accent-blue-tint)] text-[var(--text-primary)] border border-[var(--accent-blue)]'
                : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]'
            }`}
          >
            <span className="flex items-center gap-2.5">
              <span className="w-4 h-4 rounded-full bg-[#141B2D] border border-[#96B4FF]/60 inline-block" />
              Dark Navy (Brand)
            </span>
            {theme === 'dark' && (
              <span className="material-symbols-outlined text-sm text-[var(--accent-blue)]">check</span>
            )}
          </button>

          <div className="my-1.5 border-t border-[var(--border-subtle)]" />
          <p className="px-2 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Light Modes (Lighter Shades)
          </p>

          <div className="space-y-1">
            {LIGHT_VARIANTS.map((variant) => {
              const active = theme === 'light' && lightVariant === variant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => {
                    applyTheme('light', variant.id);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[var(--accent-gold-tint)] text-[var(--text-primary)] border border-[var(--accent-gold-border)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-raised)]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="w-4 h-4 rounded-full border shrink-0"
                      style={{
                        backgroundColor: variant.swatchBg,
                        borderColor: variant.swatchAccent,
                        boxShadow: `inset 0 0 0 3px ${variant.swatchAccent}33`,
                      }}
                    />
                    <span>{variant.label}</span>
                    {variant.recommended && (
                      <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-[var(--accent-blue-tint)] text-[var(--accent-blue)] font-bold">
                        Best
                      </span>
                    )}
                  </span>
                  {active && (
                    <span className="material-symbols-outlined text-sm text-[var(--accent-gold)]">check</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
