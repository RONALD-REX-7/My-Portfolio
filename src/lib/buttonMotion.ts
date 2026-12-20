import { animate } from 'motion';

/**
 * Universal Button & CTA Micro-Interaction Controller
 * - RAF-coalesced direction-aware spotlight (--bx, --by) without spring queuing overhead
 * - Differentiated magnetic pull, tactile press compression, spring release & click ripple
 * - Zero interference with disabled states, 3D carousel slides, or reduced-motion users
 */
export function initButtonMotion(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    return () => {};
  }

  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const selector =
    'button:not([disabled]):not([data-view-pdf] img), a[data-magnetic], a.animate-btn-shimmer, button.animate-btn-shimmer, a.btn-anim-aurora, button.btn-anim-aurora, a.btn-anim-pulse-ring, button.btn-anim-pulse-ring, a.btn-anim-slide-arrow, button.btn-anim-slide-arrow, a.btn-anim-prism, button.btn-anim-prism, button.btn-anim-eclipse';

  const resolveButtonTarget = (rawTarget: EventTarget | null): HTMLElement | null => {
    if (!(rawTarget instanceof Element)) return null;
    const el = rawTarget.closest<HTMLElement>(selector);
    if (!el) return null;
    if (el.hasAttribute('data-view-pdf') && el.querySelector('img')) return null;
    if (el.closest('#rr-signature-intro')) return null;
    return el;
  };

  const spawnRipple = (el: HTMLElement, clientX: number, clientY: number) => {
    const style = getComputedStyle(el);
    if (style.position === 'static') {
      el.style.position = 'relative';
    }
    if (!el.classList.contains('btn-anim-pulse-ring') && style.overflow !== 'hidden') {
      el.style.overflow = 'hidden';
    }

    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const size = Math.max(rect.width, rect.height) * 2.05;
    const x = clientX ? clientX - rect.left - size / 2 : rect.width / 2 - size / 2;
    const y = clientY ? clientY - rect.top - size / 2 : rect.height / 2 - size / 2;

    const ripple = document.createElement('span');
    ripple.className = 'rr-btn-ripple';
    ripple.setAttribute('aria-hidden', 'true');
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    el.appendChild(ripple);

    window.setTimeout(() => {
      ripple.remove();
    }, 580);
  };

  let activeMagnetic: HTMLElement | null = null;
  let activeRect: DOMRect | null = null;
  let pendingX = 0;
  let pendingY = 0;
  let moveRaf = 0;

  const flushPointerMove = () => {
    moveRaf = 0;
    if (!finePointer || !activeMagnetic || !activeRect) return;
    const relX = pendingX - activeRect.left;
    const relY = pendingY - activeRect.top;
    const pctX = Math.max(0, Math.min(100, (relX / Math.max(1, activeRect.width)) * 100));
    const pctY = Math.max(0, Math.min(100, (relY / Math.max(1, activeRect.height)) * 100));
    activeMagnetic.style.setProperty('--bx', `${pctX.toFixed(1)}%`);
    activeMagnetic.style.setProperty('--by', `${pctY.toFixed(1)}%`);

    const normX = relX / Math.max(1, activeRect.width) - 0.5;
    const normY = relY / Math.max(1, activeRect.height) - 0.5;
    const pullStrength = activeMagnetic.getAttribute('data-btn-variant') === 'aurora' ? 7 : 5.5;
    activeMagnetic.style.setProperty('--mag-x', `${(normX * pullStrength).toFixed(2)}px`);
    activeMagnetic.style.setProperty('--mag-y', `${(normY * 4).toFixed(2)}px`);
  };

  const onPointerOver = (e: PointerEvent) => {
    if (!finePointer) return;
    const el = resolveButtonTarget(e.target);
    if (!el || el === activeMagnetic) return;
    activeMagnetic = el;
    activeRect = el.getBoundingClientRect();
    pendingX = e.clientX;
    pendingY = e.clientY;
    flushPointerMove();

    const variant = el.getAttribute('data-btn-variant');
    if (variant === 'prism') {
      animate(el, { y: -3, scale: 1.035 }, { type: 'spring', stiffness: 430, damping: 20 });
    } else if (variant === 'aurora') {
      animate(el, { y: -3.5, scale: 1.04 }, { type: 'spring', stiffness: 460, damping: 20 });
    } else if (variant === 'slide-arrow') {
      animate(el, { y: -2, scale: 1.02 }, { type: 'spring', stiffness: 440, damping: 22 });
    } else {
      animate(el, { y: -2.5, scale: 1.025 }, { type: 'spring', stiffness: 440, damping: 22 });
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!finePointer || !activeMagnetic) return;
    pendingX = e.clientX;
    pendingY = e.clientY;
    if (!moveRaf) {
      moveRaf = requestAnimationFrame(flushPointerMove);
    }
  };

  const onPointerOut = (e: PointerEvent) => {
    if (!activeMagnetic) return;
    const related = e.relatedTarget instanceof Node ? e.relatedTarget : null;
    if (related && activeMagnetic.contains(related)) return;
    const target = activeMagnetic;
    activeMagnetic = null;
    activeRect = null;
    if (moveRaf) {
      cancelAnimationFrame(moveRaf);
      moveRaf = 0;
    }
    target.style.removeProperty('--mag-x');
    target.style.removeProperty('--mag-y');
    animate(target, { x: 0, y: 0, scale: 1 }, { type: 'spring', stiffness: 360, damping: 22 });
  };

  const onPointerDown = (e: PointerEvent) => {
    const el = resolveButtonTarget(e.target);
    if (!el) return;
    spawnRipple(el, e.clientX, e.clientY);
    animate(el, { scale: 0.94, y: 1 }, { duration: 0.08 });
  };

  const onPointerUp = (e: PointerEvent) => {
    const el = resolveButtonTarget(e.target) ?? activeMagnetic;
    if (!el) return;
    const restScale = finePointer && el === activeMagnetic ? 1.03 : 1;
    const restY = finePointer && el === activeMagnetic ? -2.5 : 0;
    animate(el, { scale: restScale, y: restY }, { type: 'spring', stiffness: 480, damping: 20 });
  };

  const onWindowChange = () => {
    if (activeMagnetic) {
      activeRect = activeMagnetic.getBoundingClientRect();
    }
  };

  // Interactive 3D perspective card tilt for credential previews ([data-tilt-card])
  const onTiltMove = (e: PointerEvent) => {
    if (!finePointer) return;
    const card = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tilt-card]') : null;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = (px * 3.8).toFixed(2);
    const rotX = (-py * 3.8).toFixed(2);
    card.style.transform = `perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale3d(1.008, 1.008, 1.008)`;
  };

  const onTiltLeave = (e: PointerEvent) => {
    const card = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-tilt-card]') : null;
    if (!card) return;
    const related = e.relatedTarget instanceof Node ? e.relatedTarget : null;
    if (related && card.contains(related)) return;
    card.style.transform = '';
  };

  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointermove', onTiltMove, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  document.addEventListener('pointerout', onTiltLeave, { passive: true });
  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('pointerup', onPointerUp, { passive: true });
  window.addEventListener('scroll', onWindowChange, { passive: true });
  window.addEventListener('resize', onWindowChange, { passive: true });

  return () => {
    if (moveRaf) cancelAnimationFrame(moveRaf);
    document.removeEventListener('pointerover', onPointerOver);
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointermove', onTiltMove);
    document.removeEventListener('pointerout', onPointerOut);
    document.removeEventListener('pointerout', onTiltLeave);
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('scroll', onWindowChange);
    window.removeEventListener('resize', onWindowChange);
  };
}
