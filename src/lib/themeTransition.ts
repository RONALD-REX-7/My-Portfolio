export type PortfolioTheme = 'light' | 'dark';

type ViewTransitionLike = {
  ready: Promise<void>;
  finished: Promise<void>;
};

type DocumentWithViewTransition = Document & {
  startViewTransition?: (updateCallback: () => void) => ViewTransitionLike;
};

/**
 * Applies the selected theme using the View Transitions API with a 550ms
 * Radial Eclipse Expand animation originating from `originEl` so all elements
 * update simultaneously. Falls back to an instant switch when reduced motion
 * is preferred or View Transitions are unsupported.
 */
export function applyThemeWithTransition(
  nextTheme: PortfolioTheme,
  originEl?: HTMLElement | null,
): void {
  if (typeof document === 'undefined') return;

  const commitTheme = () => {
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem('rr_theme', nextTheme);
    } catch {
      // Ignore storage failures in restricted contexts
    }
    const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.content = nextTheme === 'dark' ? '#0D1120' : '#F4E3F7';
    }
  };

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const doc = document as DocumentWithViewTransition;

  if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
    commitTheme();
    return;
  }

  let x = window.innerWidth / 2;
  let y = window.innerHeight / 2;

  if (originEl) {
    const rect = originEl.getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.top + rect.height / 2;
  }

  const maxRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y),
  );

  const root = document.documentElement;
  root.classList.add('theme-transitioning');

  const transition = doc.startViewTransition(() => {
    commitTheme();
  });

  transition.ready
    .then(() => {
      root.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 1750,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      );
    })
    .catch(() => {
      // Ignore animation abort errors if another transition interrupts
    });

  transition.finished.finally(() => {
    root.classList.remove('theme-transitioning');
  });
}
