import { useEffect, useState } from 'react';
import { motion } from 'motion/react';

type PortfolioTheme = 'light' | 'dark';

function readActiveTheme(): PortfolioTheme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<PortfolioTheme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setTheme(readActiveTheme());
  }, []);

  const handleToggle = () => {
    const next: PortfolioTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('rr_theme', next);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.content = next === 'dark' ? '#0D1120' : '#F4E3F7';
    }
  };

  const isDark = mounted ? theme === 'dark' : false;

  return (
    <motion.button
      type="button"
      data-theme-toggle
      data-btn-variant="eclipse"
      data-hydrated={mounted ? 'true' : undefined}
      data-magnetic
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      title={isDark ? 'Switch to Light Theme (Solar Emergence)' : 'Switch to Dark Theme (Solar Eclipse)'}
      whileHover={{ scale: 1.08, rotate: isDark ? -8 : 8 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      className={`btn-anim-eclipse relative inline-flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border transition-colors focus-visible:outline-[var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[var(--focus-ring-color)] ${
        isDark
          ? 'border-[#D6B44A]/85 bg-[#0D1120] text-[#FDE68A] shadow-[0_0_18px_rgba(214,180,74,0.48),inset_0_0_10px_rgba(214,180,74,0.22)] hover:border-[#FDE68A]'
          : 'border-[#D6B44A]/90 bg-[#FFFDF7] text-[#1746B5] shadow-[0_0_14px_rgba(214,180,74,0.42),0_2px_8px_rgba(23,70,181,0.16)] hover:border-[#1746B5]'
      }`}
    >
      {/* Orbital Corona Halo */}
      <motion.span
        aria-hidden="true"
        animate={{
          scale: isDark ? [1, 1.16, 1] : [0.94, 1.05, 0.94],
          opacity: isDark ? [0.75, 1, 0.75] : [0.45, 0.7, 0.45],
        }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-1 rounded-full"
        style={{
          background: isDark
            ? 'radial-gradient(circle, rgba(253,224,71,0.42) 32%, rgba(214,180,74,0.22) 60%, transparent 76%)'
            : 'radial-gradient(circle, rgba(214,180,74,0.34) 28%, rgba(56,189,248,0.16) 62%, transparent 78%)',
        }}
      />

      {/* Solar Eclipse SVG */}
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="relative z-10 h-6 w-6 overflow-visible"
      >
        <defs>
          <radialGradient id="rr-solar-corona" cx="50%" cy="50%" r="50%">
            <stop offset="55%" stopColor="#FDE047" stopOpacity="0.95" />
            <stop offset="82%" stopColor="#D6B44A" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#D6B44A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Outer Corona Flare Ring */}
        <motion.circle
          cx="12"
          cy="12"
          r="9.5"
          fill="url(#rr-solar-corona)"
          animate={{ scale: isDark ? 1.08 : 0.86, opacity: isDark ? 0.95 : 0.5 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          style={{ transformOrigin: '12px 12px' }}
        />

        {/* Corona Rays */}
        <motion.g
          stroke={isDark ? '#FDE68A' : '#D6B44A'}
          strokeWidth="1.3"
          strokeLinecap="round"
          animate={{ rotate: isDark ? 45 : 0, scale: isDark ? 1 : 0.9 }}
          transition={{ type: 'spring', stiffness: 220, damping: 20 }}
          style={{ transformOrigin: '12px 12px' }}
        >
          <line x1="12" y1="1.6" x2="12" y2="3.4" />
          <line x1="12" y1="20.6" x2="12" y2="22.4" />
          <line x1="1.6" y1="12" x2="3.4" y2="12" />
          <line x1="20.6" y1="12" x2="22.4" y2="12" />
          <line x1="4.7" y1="4.7" x2="6.0" y2="6.0" />
          <line x1="18.0" y1="18.0" x2="19.3" y2="19.3" />
          <line x1="19.3" y1="4.7" x2="18.0" y2="6.0" />
          <line x1="6.0" y1="18.0" x2="4.7" y2="19.3" />
        </motion.g>

        {/* Golden Solar Photosphere */}
        <circle
          cx="12"
          cy="12"
          r="6.2"
          fill={isDark ? '#FACC15' : '#F59E0B'}
          stroke="#D6B44A"
          strokeWidth="0.8"
        />

        {/* Occulting Lunar Disc (slides into totality in Dark Mode, slides away in Light Mode) */}
        <motion.circle
          r="5.4"
          animate={{
            cx: isDark ? 12 : 18.2,
            cy: isDark ? 12 : 7.8,
            opacity: isDark ? 1 : 0.92,
          }}
          transition={{ type: 'spring', stiffness: 310, damping: 24 }}
          fill={isDark ? '#0D1120' : '#1746B5'}
        />

        {/* Diamond-Ring Flare on Totality Edge */}
        <motion.circle
          cx="16.4"
          cy="7.6"
          r="1.35"
          fill="#FFFFFF"
          animate={{
            scale: isDark ? [0.9, 1.35, 0.9] : 0,
            opacity: isDark ? [0.8, 1, 0.8] : 0,
          }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '16.4px 7.6px' }}
        />
      </svg>
    </motion.button>
  );
}
