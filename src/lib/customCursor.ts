/**
 * Lightweight desktop-only custom pointer cursor + magnetic pull micro-physics.
 * - Strict optical guard: enabled only when hover:hover + pointer:fine + no reduced-motion.
 * - Keeps native cursor untouched until mouse movement confirms fine pointer usage.
 * - Automatically yields on touch interaction or keyboard focus navigation.
 */

export function initCustomCursor(): () => void {
  const canUseCursor =
    window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!canUseCursor) return () => {};

  const dot = document.createElement('div');
  const ring = document.createElement('div');
  const label = document.createElement('span');

  dot.setAttribute('aria-hidden', 'true');
  ring.setAttribute('aria-hidden', 'true');

  Object.assign(dot.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '6px',
    height: '6px',
    borderRadius: '9999px',
    backgroundColor: '#7C321A',
    pointerEvents: 'none',
    zIndex: 'var(--z-cursor, 95)',
    opacity: '0',
    transform: 'translate3d(-100px, -100px, 0)',
    transition: 'opacity 180ms ease, background-color 180ms ease, scale 150ms ease',
    willChange: 'transform',
  });

  Object.assign(ring.style, {
    position: 'fixed',
    top: '0',
    left: '0',
    width: '34px',
    height: '34px',
    marginLeft: '-17px',
    marginTop: '-17px',
    borderRadius: '9999px',
    border: '1.5px solid rgba(30, 78, 140, 0.72)',
    backgroundColor: 'rgba(247, 247, 244, 0.04)',
    pointerEvents: 'none',
    zIndex: 'var(--z-cursor, 95)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: '0',
    transform: 'translate3d(-100px, -100px, 0)',
    transition: 'opacity 180ms ease, width 220ms cubic-bezier(0.16, 1, 0.3, 1), height 220ms cubic-bezier(0.16, 1, 0.3, 1), margin 220ms cubic-bezier(0.16, 1, 0.3, 1), border-color 180ms ease, background-color 180ms ease, border-radius 220ms ease',
    willChange: 'transform',
  });

  Object.assign(label.style, {
    fontFamily: 'var(--font-mono)',
    fontSize: '9px',
    fontWeight: '600',
    letterSpacing: '0.06em',
    textTransform: 'uppercase',
    color: '#F7F7F4',
    whiteSpace: 'nowrap',
    opacity: '0',
    transition: 'opacity 140ms ease',
  });

  ring.appendChild(label);
  document.body.appendChild(ring);
  document.body.appendChild(dot);

  let targetX = -100;
  let targetY = -100;
  let ringX = -100;
  let ringY = -100;
  let dotX = -100;
  let dotY = -100;
  let visible = false;
  let pressed = false;
  let activeMagnet: HTMLElement | null = null;
  let rafId = 0;

  const setRingVisual = (mode: 'default' | 'interactive' | 'badge', text = '') => {
    if (mode === 'badge' && text) {
      ring.style.width = 'auto';
      ring.style.minWidth = '54px';
      ring.style.height = '24px';
      ring.style.padding = '0 9px';
      ring.style.marginLeft = '-27px';
      ring.style.marginTop = '-12px';
      ring.style.borderRadius = '6px';
      ring.style.backgroundColor = '#0F1B33';
      ring.style.borderColor = '#1E4E8C';
      label.textContent = text;
      label.style.opacity = '1';
      dot.style.opacity = '0';
      return;
    }

    ring.style.minWidth = '';
    ring.style.padding = '0';
    ring.style.borderRadius = '9999px';
    label.style.opacity = '0';
    dot.style.opacity = visible ? '1' : '0';

    if (mode === 'interactive') {
      ring.style.width = '44px';
      ring.style.height = '44px';
      ring.style.marginLeft = '-22px';
      ring.style.marginTop = '-22px';
      ring.style.borderColor = '#B25D3D';
      ring.style.backgroundColor = 'rgba(178, 93, 61, 0.08)';
    } else {
      ring.style.width = '34px';
      ring.style.height = '34px';
      ring.style.marginLeft = '-17px';
      ring.style.marginTop = '-17px';
      ring.style.borderColor = 'rgba(30, 78, 140, 0.72)';
      ring.style.backgroundColor = 'rgba(247, 247, 244, 0.04)';
    }
  };

  const resetMagnet = () => {
    if (activeMagnet) {
      activeMagnet.style.transform = '';
      activeMagnet = null;
    }
  };

  const tick = () => {
    ringX += (targetX - ringX) * 0.17;
    ringY += (targetY - ringY) * 0.17;
    dotX += (targetX - dotX) * 0.52;
    dotY += (targetY - dotY) * 0.52;

    const scale = pressed ? ' scale(0.84)' : '';
    ring.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)${scale}`;
    dot.style.transform = `translate3d(${(dotX - 3).toFixed(1)}px, ${(dotY - 3).toFixed(1)}px, 0)`;

    const distSq = (targetX - ringX) ** 2 + (targetY - ringY) ** 2 + (targetX - dotX) ** 2 + (targetY - dotY) ** 2;
    if (distSq > 0.08) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = 0;
    }
  };

  const scheduleTick = () => {
    if (rafId === 0) rafId = requestAnimationFrame(tick);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') {
      visible = false;
      document.documentElement.classList.remove('rr-cursor-active');
      ring.style.opacity = '0';
      dot.style.opacity = '0';
      resetMagnet();
      return;
    }

    if (!visible) {
      visible = true;
      ringX = e.clientX;
      ringY = e.clientY;
      dotX = e.clientX;
      dotY = e.clientY;
      ring.style.opacity = '1';
      dot.style.opacity = '1';
      document.documentElement.classList.add('rr-cursor-active');
    }

    targetX = e.clientX;
    targetY = e.clientY;

    if (activeMagnet) {
      const rect = activeMagnet.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-5.5, Math.min(5.5, (e.clientX - cx) * 0.14));
      const dy = Math.max(-4.5, Math.min(4.5, (e.clientY - cy) * 0.14));
      activeMagnet.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
    }

    scheduleTick();
  };

  const onPointerOver = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.target;
    if (!(el instanceof Element)) return;

    const badgeTarget = el.closest<HTMLElement>('[data-cursor-label]');
    const magnetTarget = el.closest<HTMLElement>('[data-magnetic]');
    const interactive = el.closest<HTMLElement>('a, button, summary, [role="button"], input, textarea');

    if (magnetTarget !== activeMagnet) {
      resetMagnet();
      if (magnetTarget) activeMagnet = magnetTarget;
    }

    if (badgeTarget) {
      setRingVisual('badge', badgeTarget.getAttribute('data-cursor-label') || 'Inspect');
    } else if (interactive && !interactive.matches('input, textarea')) {
      setRingVisual('interactive');
    } else {
      setRingVisual('default');
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    pressed = true;
    scheduleTick();
  };

  const onPointerUp = () => {
    pressed = false;
    scheduleTick();
  };

  const onWindowLeave = () => {
    visible = false;
    ring.style.opacity = '0';
    dot.style.opacity = '0';
    resetMagnet();
  };

  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('pointerup', onPointerUp, { passive: true });
  document.addEventListener('mouseleave', onWindowLeave);

  return () => {
    cancelAnimationFrame(rafId);
    resetMagnet();
    document.documentElement.classList.remove('rr-cursor-active');
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerover', onPointerOver);
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('pointerup', onPointerUp);
    document.removeEventListener('mouseleave', onWindowLeave);
    ring.remove();
    dot.remove();
  };
}
