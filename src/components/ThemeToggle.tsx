import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { applyThemeWithTransition, type PortfolioTheme } from '../lib/themeTransition';

function readActiveTheme(): PortfolioTheme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<PortfolioTheme>('light');
  const [mounted, setMounted] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [colliding, setColliding] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const collideTimerRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const didDragRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    setTheme(readActiveTheme());
    return () => {
      if (collideTimerRef.current !== null) window.clearTimeout(collideTimerRef.current);
    };
  }, []);

  const applyTheme = (next: PortfolioTheme) => {
    if (next === theme) return;
    setColliding(true);
    if (collideTimerRef.current !== null) window.clearTimeout(collideTimerRef.current);
    collideTimerRef.current = window.setTimeout(() => setColliding(false), 760);
    setTheme(next);
    applyThemeWithTransition(next, toggleBtnRef.current);
  };

  const handleToggle = () => {
    if (didDragRef.current) {
      didDragRef.current = false;
      return;
    }
    applyTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    dragStartXRef.current = e.clientX;
    didDragRef.current = false;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 4) {
      didDragRef.current = true;
    }
    const clamped = theme === 'dark' ? Math.max(-34, Math.min(0, dx)) : Math.max(0, Math.min(34, dx));
    setDragOffset(clamped);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    setDragOffset(0);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (theme === 'light' && dx > 8) {
      applyTheme('dark');
    } else if (theme === 'dark' && dx < -8) {
      applyTheme('light');
    }
  };

  const isDark = mounted ? theme === 'dark' : false;
  const orbX = (isDark ? 34 : 0) + dragOffset;

  return (
    <motion.button
      ref={toggleBtnRef}
      type="button"
      role="switch"
      aria-checked={isDark}
      data-theme-toggle
      data-btn-variant="eclipse"
      data-hydrated={mounted ? 'true' : undefined}
      onClick={handleToggle}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        dragStartXRef.current = null;
        setDragOffset(0);
      }}
      aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={`btn-anim-eclipse group relative inline-flex h-[34px] w-[68px] shrink-0 cursor-grab touch-none items-center rounded-full border p-[3px] transition-colors duration-300 active:cursor-grabbing focus-visible:outline-[var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[var(--focus-ring-color)] ${
        isDark
          ? 'border-[#D6B44A]/85 bg-gradient-to-r from-[#070B16] via-[#111A33] to-[#1D2847] shadow-[0_0_18px_rgba(214,180,74,0.42),inset_0_1px_6px_rgba(0,0,0,0.65)]'
          : 'border-[#D6B44A] bg-gradient-to-r from-[#FFFBEB] via-[#FEF3C7] to-[#E0F2FE] shadow-[0_2px_10px_rgba(214,180,74,0.34),inset_0_1px_3px_rgba(255,255,255,0.9)]'
      }`}
    >
      {/* Dark Theme: Twinkling stars on the left side */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden rounded-full transition-opacity duration-300 ${
          isDark ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <motion.span
          animate={{ opacity: [0.35, 1, 0.35], scale: [0.85, 1.25, 0.85] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute left-2.5 top-2 h-1 w-1 rounded-full bg-[#FDE68A] shadow-[0_0_5px_#FDE68A]"
        />
        <motion.span
          animate={{ opacity: [0.9, 0.25, 0.9], scale: [1.1, 0.8, 1.1] }}
          transition={{ duration: 2.3, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
          className="absolute left-5 top-5 h-[3px] w-[3px] rounded-full bg-[#93C5FD] shadow-[0_0_4px_#93C5FD]"
        />
        <motion.span
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
          className="absolute left-7 top-2.5 h-[2.5px] w-[2.5px] rounded-full bg-white"
        />
      </span>

      {/* Light Theme: White clouds on the right side */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden rounded-full transition-opacity duration-300 ${
          isDark ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <span className="absolute right-2 top-2 h-2.5 w-4.5 rounded-full bg-white/95 shadow-[0_1px_3px_rgba(148,163,184,0.35)]" />
        <span className="absolute right-3.5 top-1.5 h-2 w-2.5 rounded-full bg-white/95" />
        <span className="absolute right-4.5 bottom-1.5 h-2 w-3.5 rounded-full bg-white/90" />
      </span>

      {/* Center collision flash ring when Sun & Moon collide */}
      <motion.span
        aria-hidden="true"
        animate={{
          scale: colliding ? [0.2, 2.0, 0] : 0,
          opacity: colliding ? [0, 1, 0] : 0,
        }}
        transition={{ duration: 0.72, ease: 'easeInOut' }}
        className="pointer-events-none absolute left-1/2 top-1/2 z-20 h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          background:
            'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(253,224,71,0.82) 45%, rgba(147,197,253,0) 75%)',
        }}
      />

      {/* Sliding Sun -> Eclipsed Sun Ellipse Orb: visibly collides & squashes at center while switching */}
      <motion.span
        aria-hidden="true"
        animate={
          colliding
            ? {
                x: [isDark ? 0 : 34, 17, 17, orbX],
                scaleX: [1, 0.62, 1.28, 1],
                scaleY: [1, 1.38, 0.76, 1],
              }
            : {
                x: orbX,
                scaleX: dragOffset !== 0 ? 1.18 : 1,
                scaleY: dragOffset !== 0 ? 0.86 : 1,
              }
        }
        transition={
          colliding
            ? { duration: 0.74, times: [0, 0.42, 0.62, 1], ease: [0.22, 1, 0.36, 1] }
            : dragOffset !== 0
              ? { type: 'tween', duration: 0 }
              : { type: 'spring', stiffness: 420, damping: 20 }
        }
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
