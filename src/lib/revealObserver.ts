/**
 * Progressive scroll-reveal observer without React hydration cost.
 * - Exempts #home so the hero viewport is always immediately visible.
 * - Supports varied reveal styles (fade-up, fade-left, fade-right, zoom-fade, blur-fade, clip-reveal)
 *   and staggered timing via data-reveal-delay.
 * - Triggers once per page load (never replays when scrolling up/down repeatedly).
 */
export function initScrollReveals(): () => void {
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
    (el) => !el.closest('#home'),
  );
  if (!targets.length) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.setAttribute('data-reveal-state', 'settled'));
    return () => {};
  }

  const vh = window.innerHeight || 900;
  targets.forEach((el) => {
    const delay = el.getAttribute('data-reveal-delay');
    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);

    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.94) {
      el.setAttribute('data-reveal-state', 'settled');
    } else {
      el.setAttribute('data-reveal-state', 'pending');
    }
  });

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const targetEl = entry.target as HTMLElement;
          targetEl.setAttribute('data-reveal-state', 'visible');
          io.unobserve(targetEl);
        }
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
  );

  targets.forEach((el) => {
    if (el.getAttribute('data-reveal-state') === 'pending') {
      io.observe(el);
    }
  });

  return () => io.disconnect();
}
