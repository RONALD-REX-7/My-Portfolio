import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';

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
      data-hydrated={mounted ? 'true' : undefined}
      data-magnetic
      onClick={handleToggle}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      title={isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
      whileHover={{ scale: 1.05, y: -1 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className="animate-btn-shimmer relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-sm)] border border-[var(--gold)]/70 bg-[var(--bg-half-white)] text-[var(--ink-primary)] shadow-[var(--glow-silver),var(--shadow-xs)] hover:border-[var(--blue-accent)] hover:text-[var(--blue-accent)] focus-visible:outline-[var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[var(--focus-ring-color)]"
    >
      <AnimatePresence mode="wait" initial={false}>
        {isDark ? (
          <motion.span
            key="sun-icon"
            initial={{ rotate: -90, opacity: 0, scale: 0.55 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: 90, opacity: 0, scale: 0.55 }}
            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            className="inline-flex items-center justify-center text-[var(--gold)]"
          >
            <Sun className="h-4 w-4" aria-hidden="true" />
          </motion.span>
        ) : (
          <motion.span
            key="moon-icon"
            initial={{ rotate: 90, opacity: 0, scale: 0.55 }}
            animate={{ rotate: 0, opacity: 1, scale: 1 }}
            exit={{ rotate: -90, opacity: 0, scale: 0.55 }}
            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            className="inline-flex items-center justify-center text-[var(--blue-accent)]"
          >
            <Moon className="h-4 w-4" aria-hidden="true" />
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
