/**
 * Progressive scroll-reveal observer without React hydration cost.
 * Keeps elements visible by default; transitions smoothly on scroll when JS executes
 * and prefers-reduced-motion is disabled.
 */
export function initScrollReveals(): () => void {
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'));
  if (!targets.length) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.setAttribute('data-reveal-state', 'visible'));
    return () => {};
  }

  const vh = window.innerHeight || 900;
  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    const delay = el.getAttribute('data-reveal-delay');
    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
    if (rect.top < vh * 0.96) {
      el.setAttribute('data-reveal-state', 'visible');
    } else {
      el.setAttribute('data-reveal-state', 'pending');
    }
  });

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          (entry.target as HTMLElement).setAttribute('data-reveal-state', 'visible');
          io.unobserve(entry.target);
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
