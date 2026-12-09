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
      role="switch"
      aria-checked={isDark}
      data-theme-toggle
      data-btn-variant="eclipse"
      data-hydrated={mounted ? 'true' : undefined}
      onClick={handleToggle}
      aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      title={isDark ? 'Dark Mode: Solar Eclipse active (click to switch to Light Mode)' : 'Light Mode: Golden Sun active (click to switch to Dark Mode)'}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`btn-anim-eclipse group relative inline-flex h-[34px] w-[68px] shrink-0 cursor-pointer items-center rounded-full border p-[3px] transition-colors duration-300 focus-visible:outline-[var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[var(--focus-ring-color)] ${
        isDark
          ? 'border-[#D6B44A]/85 bg-gradient-to-r from-[#070B16] via-[#111A33] to-[#1D2847] shadow-[0_0_18px_rgba(214,180,74,0.42),inset_0_1px_6px_rgba(0,0,0,0.65)]'
          : 'border-[#D6B44A] bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#E0F2FE] shadow-[0_2px_10px_rgba(214,180,74,0.34),inset_0_1px_3px_rgba(255,255,255,0.9)]'
      }`}
    >
      {/* Atmospheric Track Accents: daylight glow on right vs starlight specks on left */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden rounded-full transition-opacity duration-300 ${
          isDark ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <span className="absolute left-2.5 top-2 h-1 w-1 rounded-full bg-[#FDE68A]/85 shadow-[0_0_4px_#FDE68A]" />
        <span className="absolute left-5 top-5 h-[3px] w-[3px] rounded-full bg-[#93C5FD]/80" />
        <span className="absolute left-7 top-2.5 h-[2px] w-[2px] rounded-full bg-white/80" />
      </span>

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden rounded-full transition-opacity duration-300 ${
          isDark ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span className="absolute right-2.5 top-2 h-2 w-3.5 rounded-full bg-white/85 blur-[0.5px]" />
        <span className="absolute right-4 bottom-1.5 h-1.5 w-2.5 rounded-full bg-white/75 blur-[0.5px]" />
      </span>

      {/* Sliding Sun -> Eclipsed Sun Ellipse Orb */}
      <motion.span
        aria-hidden="true"
        animate={{
          x: isDark ? 34 : 0,
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
        className="relative z-10 flex h-[26px] w-[26px] items-center justify-center rounded-full"
      >
        {/* Outer atmospheric corona aura */}
        <motion.span
          animate={{
            scale: isDark ? [1.05, 1.22, 1.05] : [1, 1.12, 1],
            opacity: isDark ? [0.75, 1, 0.75] : [0.55, 0.85, 0.55],
          }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute -inset-1 rounded-full"
          style={{
            background: isDark
              ? 'radial-gradient(circle, rgba(253,224,71,0.58) 38%, rgba(214,180,74,0.28) 65%, transparent 78%)'
              : 'radial-gradient(circle, rgba(250,204,21,0.62) 35%, rgba(245,158,11,0.22) 68%, transparent 80%)',
          }}
        />

        {/* Sun / Eclipsed Sun Ellipse SVG */}
        <motion.svg
          width="26"
          height="26"
          viewBox="0 0 26 26"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          animate={{
            scaleX: isDark ? 0.94 : 1,
            scaleY: isDark ? 1.04 : 1,
          }}
          transition={{ type: 'spring', stiffness: 320, damping: 22 }}
          className="relative z-10 h-[26px] w-[26px] overflow-visible"
        >
          <defs>
            <radialGradient id="rr-sun-core" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#FACC15" />
              <stop offset="100%" stopColor="#D97706" />
            </radialGradient>
            <linearGradient id="rr-eclipse-rim" x1="2" y1="2" x2="24" y2="24" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="50%" stopColor="#F59E0B" />
              <stop offset="100%" stopColor="#B45309" />
            </linearGradient>
          </defs>

          {/* Solar Photosphere */}
          <circle
            cx="13"
            cy="13"
            r="11.2"
            fill={isDark ? 'url(#rr-eclipse-rim)' : 'url(#rr-sun-core)'}
            stroke={isDark ? '#FDE68A' : '#B45309'}
            strokeWidth={isDark ? '1.1' : '0.8'}
          />

          {/* Eclipsing Dark Lunar Disc that glides across during Dark Mode */}
          <motion.ellipse
            cy="13"
            rx="9.4"
            ry="10.2"
            animate={{
              cx: isDark ? 13.8 : 28,
              opacity: isDark ? 1 : 0,
            }}
            transition={{ type: 'spring', stiffness: 310, damping: 24 }}
            fill="#0A0F1F"
          />

          {/* Diamond-Ring Atmospheric Flare on Dark Eclipse Rim */}
          <motion.circle
            cx="5.2"
            cy="8.2"
            r="1.7"
            fill="#FEF9C3"
            animate={{
              scale: isDark ? [0.85, 1.35, 0.85] : 0,
              opacity: isDark ? [0.8, 1, 0.8] : 0,
            }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '5.2px 8.2px' }}
          />
        </motion.svg>
      </motion.span>
    </motion.button>
  );
}
