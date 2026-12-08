/**
 * Session-once progressive scroll-reveal observer without React hydration cost.
 * - Exempts #home so the hero viewport is always immediately visible.
 * - Supports varied reveal styles via data-reveal="fade-up|fade-left|fade-right|zoom-fade|blur-fade".
 * - Triggers only once per browser session using sessionStorage.
 */
const SESSION_KEY = 'rr_scroll_reveals_done';

function readDoneSet(): Set<string> {
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === 'string')) : new Set();
  } catch {
    return new Set();
  }
}

function saveDoneSet(done: Set<string>): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(Array.from(done)));
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

export function initScrollReveals(): () => void {
  const targets = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]')).filter(
    (el) => !el.closest('#home'),
  );
  if (!targets.length) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.setAttribute('data-reveal-state', 'visible'));
    return () => {};
  }

  const doneSet = readDoneSet();
  const pathPrefix = window.location.pathname;
  const keyMap = new WeakMap<HTMLElement, string>();

  const vh = window.innerHeight || 900;
  targets.forEach((el, idx) => {
    const idAttr = el.id || el.getAttribute('data-reveal-id') || `idx-${idx}`;
    const storageKey = `${pathPrefix}:${idAttr}`;
    keyMap.set(el, storageKey);

    const delay = el.getAttribute('data-reveal-delay');
    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);

    if (doneSet.has(storageKey)) {
      el.setAttribute('data-reveal-state', 'visible');
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.94) {
      el.setAttribute('data-reveal-state', 'visible');
      doneSet.add(storageKey);
    } else {
      el.setAttribute('data-reveal-state', 'pending');
    }
  });

  saveDoneSet(doneSet);

  const io = new IntersectionObserver(
    (entries) => {
      let updated = false;
      for (const entry of entries) {
        if (entry.isIntersecting) {
          const targetEl = entry.target as HTMLElement;
          targetEl.setAttribute('data-reveal-state', 'visible');
          const key = keyMap.get(targetEl);
          if (key && !doneSet.has(key)) {
            doneSet.add(key);
            updated = true;
          }
          io.unobserve(targetEl);
        }
      }
      if (updated) {
        saveDoneSet(doneSet);
      }
    },
    { threshold: 0.08, rootMargin: '0px 0px -28px 0px' },
  );

  targets.forEach((el) => {
    if (el.getAttribute('data-reveal-state') === 'pending') {
      io.observe(el);
    }
  });

  return () => io.disconnect();
}
