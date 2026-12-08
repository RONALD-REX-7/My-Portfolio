import { animate } from 'motion';

/**
 * Universal Button & CTA Micro-Interaction Controller
 * Combines motiondivision/motion spring physics with imskyleen/animate-ui
 * cursor-origin ripple, magnetic hover lift, and tactile press compression.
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
    // Skip full-bleed certificate preview image wrappers and 3D carousel slides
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

    const size = Math.max(rect.width, rect.height) * 1.8;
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
    }, 560);
  };

  let activeMagnetic: HTMLElement | null = null;

  const onPointerOver = (e: PointerEvent) => {
    if (!finePointer) return;
    const el = resolveButtonTarget(e.target);
    if (!el || el === activeMagnetic) return;
    activeMagnetic = el;
    const variant = el.getAttribute('data-btn-variant');
    if (variant === 'prism') {
      animate(el, { y: -2.5, scale: 1.02 }, { type: 'spring', stiffness: 420, damping: 20 });
    } else if (variant === 'aurora') {
      animate(el, { y: -2, scale: 1.025 }, { type: 'spring', stiffness: 480, damping: 22 });
    } else if (variant === 'slide-arrow') {
      animate(el, { y: -1.5, scale: 1.01 }, { type: 'spring', stiffness: 440, damping: 24 });
    } else {
      animate(el, { y: -1.5, scale: 1.015 }, { type: 'spring', stiffness: 460, damping: 24 });
    }
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!finePointer || !activeMagnetic) return;
    const rect = activeMagnetic.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / rect.width) * 5;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / rect.height) * 3;
    animate(activeMagnetic, { x: dx, y: dy - 1.5, scale: 1.015 }, { duration: 0.14 });
  };

  const onPointerOut = (e: PointerEvent) => {
    if (!activeMagnetic) return;
    const related = e.relatedTarget instanceof Node ? e.relatedTarget : null;
    if (related && activeMagnetic.contains(related)) return;
    const target = activeMagnetic;
    activeMagnetic = null;
    animate(target, { x: 0, y: 0, scale: 1 }, { type: 'spring', stiffness: 380, damping: 24 });
  };

  const onPointerDown = (e: PointerEvent) => {
    const el = resolveButtonTarget(e.target);
    if (!el) return;
    spawnRipple(el, e.clientX, e.clientY);
    animate(el, { scale: 0.96 }, { duration: 0.08 });
  };

  const onPointerUp = (e: PointerEvent) => {
    const el = resolveButtonTarget(e.target) ?? activeMagnetic;
    if (!el) return;
    const restScale = finePointer && el === activeMagnetic ? 1.015 : 1;
    animate(el, { scale: restScale }, { type: 'spring', stiffness: 460, damping: 22 });
  };

  document.addEventListener('pointerover', onPointerOver, { passive: true });
  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerout', onPointerOut, { passive: true });
  document.addEventListener('pointerdown', onPointerDown, { passive: true });
  document.addEventListener('pointerup', onPointerUp, { passive: true });

  return () => {
    document.removeEventListener('pointerover', onPointerOver);
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerout', onPointerOut);
    document.removeEventListener('pointerdown', onPointerDown);
    document.removeEventListener('pointerup', onPointerUp);
  };
}
