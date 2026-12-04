/**
 * Classic Crystal-Blue Arrow Cursor Controller:
 * - Strictly desktop fine pointers ((hover: hover) and (pointer: fine))
 * - Disabled automatically on prefers-reduced-motion: reduce and touch input
 * - Faceted crystal sapphire/ice SVG arrow silhouette with translucent glow,
 *   5-node kinetic photon trail while moving, and zero continuous idle motion
 */

export function initCustomCursor(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return () => {};
  }

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (prefersReduced || !finePointer) {
    return () => {};
  }

  const root = document.documentElement;
  if (document.getElementById('rr-cursor-layer')) {
    return () => {};
  }

  const overlay = document.createElement('div');
  overlay.id = 'rr-cursor-layer';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:var(--z-cursor,95);overflow:hidden;opacity:0;transition:opacity 180ms ease;';

  // 5-node kinetic light trail behind pointer motion (fades cleanly when stationary)
  const TRAIL_COUNT = 5;
  const trailNodes: { el: HTMLSpanElement; x: number; y: number }[] = [];
  for (let i = 0; i < TRAIL_COUNT; i++) {
    const mote = document.createElement('span');
    const size = Math.max(3, 6 - i * 0.7);
    mote.style.cssText = `position:fixed;top:0;left:0;width:${size}px;height:${size}px;border-radius:9999px;background:radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(233,230,247,0.75) 55%, rgba(23,70,181,0) 100%);box-shadow:0 0 8px rgba(23,70,181,0.32);pointer-events:none;opacity:0;will-change:transform,opacity;`;
    overlay.appendChild(mote);
    trailNodes.push({ el: mote, x: -100, y: -100 });
  }

  // Classic Arrow SVG Silhouette (tip anchored precisely at (2, 2))
  const arrowWrapper = document.createElement('div');
  arrowWrapper.style.cssText =
    'position:fixed;top:0;left:0;width:28px;height:28px;pointer-events:none;will-change:transform,filter;filter:drop-shadow(0 2px 6px rgba(30,78,140,0.34));transition:filter 160ms ease;';
  arrowWrapper.innerHTML = `
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rr-cursor-left" x1="2" y1="2" x2="14" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.98"/>
          <stop offset="45%" stop-color="#E9E6F7" stop-opacity="0.94"/>
          <stop offset="100%" stop-color="#C7CDD6" stop-opacity="0.92"/>
        </linearGradient>
        <linearGradient id="rr-cursor-right" x1="2" y1="2" x2="22" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#E9E6F7" stop-opacity="0.92"/>
          <stop offset="100%" stop-color="#1746B5" stop-opacity="0.94"/>
        </linearGradient>
      </defs>
      <!-- Outer crystal glow silhouette -->
      <path d="M2.5 2.5L22.5 13.8L13.7 15.8L9.6 24.4L2.5 2.5Z" fill="#E4EEF8" fill-opacity="0.22"/>
      <!-- Left illuminated crystal facet -->
      <polygon points="2.5,2.5 9.6,24.4 12.2,14.6" fill="url(#rr-cursor-left)"/>
      <!-- Right deep sapphire bevel facet -->
      <polygon points="2.5,2.5 22.5,13.8 13.7,15.8 12.2,14.6" fill="url(#rr-cursor-right)"/>
      <!-- Lower prism chamfer -->
      <polygon points="12.2,14.6 13.7,15.8 9.6,24.4" fill="#163A6B" fill-opacity="0.9"/>
      <!-- Crisp structural ink edge + center specular spline -->
      <path d="M2.5 2.5L22.5 13.8L13.7 15.8L9.6 24.4L2.5 2.5Z" stroke="#0F1B33" stroke-width="1.25" stroke-linejoin="round"/>
      <line x1="2.9" y1="3.1" x2="12.2" y2="14.6" stroke="#FFFFFF" stroke-width="0.95" stroke-opacity="0.82"/>
    </svg>
  `;

  const badge = document.createElement('div');
  badge.style.cssText =
    'position:fixed;top:0;left:0;padding:3px 9px;border-radius:9999px;background:#0F1B33;color:#F7F7F4;border:1px solid rgba(158,188,224,0.45);font-family:"IBM Plex Mono",monospace;font-size:11px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;white-space:nowrap;opacity:0;pointer-events:none;box-shadow:0 4px 14px rgba(15,27,51,0.22);transition:opacity 140ms ease,transform 160ms ease;will-change:transform,opacity;';

  overlay.appendChild(arrowWrapper);
  overlay.appendChild(badge);
  document.body.appendChild(overlay);

  let mouseX = -100;
  let mouseY = -100;
  let arrowX = -100;
  let arrowY = -100;
  let active = false;
  let hovering = false;
  let pressed = false;
  let speedEnergy = 0;
  let rafId = 0;
  let idleFrames = 0;
  let currentLabel = '';

  const interactiveSelector = 'a, button, summary, [role="button"], [data-magnetic], [data-cursor-label]';
  const nativeCursorSelector = 'input, textarea, select, option, iframe';

  const setActive = (state: boolean) => {
    if (active === state) return;
    active = state;
    if (state) {
      root.classList.add('rr-cursor-active');
      overlay.style.opacity = '1';
    } else {
      root.classList.remove('rr-cursor-active');
      overlay.style.opacity = '0';
    }
  };

  const ensureLoop = () => {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const tick = () => {
    rafId = 0;
    const dx = mouseX - arrowX;
    const dy = mouseY - arrowY;
    arrowX += dx * 0.42;
    arrowY += dy * 0.42;

    speedEnergy = Math.min(1, speedEnergy * 0.84);

    const scale = pressed ? 0.88 : hovering ? 1.09 : 1.0;
    const tilt = pressed ? -8 : hovering ? -3 : 0;
    arrowWrapper.style.transform = `translate3d(${arrowX - 2}px, ${arrowY - 2}px, 0) scale(${scale}) rotate(${tilt}deg)`;

    const glowAlpha = hovering ? 0.62 : 0.34 + speedEnergy * 0.32;
    const glowSpread = hovering ? 10 : 6 + speedEnergy * 6;
    arrowWrapper.style.filter = `drop-shadow(0 0 ${glowSpread.toFixed(1)}px rgba(30, 78, 140, ${glowAlpha.toFixed(2)}))`;

    // Update kinetic light trail nodes smoothly toward arrow tip
    let leadX = arrowX + 5;
    let leadY = arrowY + 7;
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const node = trailNodes[i];
      const followRate = Math.max(0.18, 0.46 - i * 0.06);
      node.x += (leadX - node.x) * followRate;
      node.y += (leadY - node.y) * followRate;
      const nodeOpacity = active && speedEnergy > 0.03 ? speedEnergy * (0.68 - i * 0.12) : 0;
      node.el.style.opacity = nodeOpacity.toFixed(3);
      node.el.style.transform = `translate3d(${node.x}px, ${node.y}px, 0)`;
      leadX = node.x;
      leadY = node.y;
    }

    if (currentLabel) {
      badge.style.transform = `translate3d(${arrowX + 20}px, ${arrowY + 20}px, 0)`;
      badge.style.opacity = active ? '1' : '0';
    } else {
      badge.style.opacity = '0';
    }

    const stillMoving = Math.abs(dx) > 0.25 || Math.abs(dy) > 0.25 || speedEnergy > 0.03;
    if (stillMoving) {
      idleFrames = 0;
      ensureLoop();
    } else if (idleFrames < 2) {
      idleFrames += 1;
      ensureLoop();
    }
  };

  const onMouseMove = (event: MouseEvent) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target && (target.closest(nativeCursorSelector) || (target instanceof HTMLElement && target.isContentEditable))) {
      setActive(false);
      return;
    }

    const stepDist = active ? Math.hypot(event.clientX - mouseX, event.clientY - mouseY) : 0;
    mouseX = event.clientX;
    mouseY = event.clientY;
    if (!active) {
      arrowX = mouseX;
      arrowY = mouseY;
      for (const node of trailNodes) {
        node.x = mouseX;
        node.y = mouseY;
      }
      setActive(true);
    } else if (stepDist > 1.5) {
      speedEnergy = Math.min(1, speedEnergy + Math.min(0.45, stepDist / 45));
    }

    const interactive = target?.closest(interactiveSelector);
    hovering = Boolean(interactive);
    const nextLabel = interactive?.getAttribute('data-cursor-label')?.trim() || '';
    if (nextLabel !== currentLabel) {
      currentLabel = nextLabel;
      badge.textContent = nextLabel;
    }

    ensureLoop();
  };

  const onMouseDown = () => {
    if (!active) return;
    pressed = true;
    speedEnergy = Math.max(speedEnergy, 0.35);
    ensureLoop();
  };

  const onMouseUp = () => {
    pressed = false;
    ensureLoop();
  };

  const onMouseLeave = () => {
    setActive(false);
    hovering = false;
    currentLabel = '';
    speedEnergy = 0;
    ensureLoop();
  };

  const onTouchStart = () => {
    setActive(false);
  };

  document.addEventListener('mousemove', onMouseMove, { passive: true });
  document.addEventListener('mousedown', onMouseDown, { passive: true });
  document.addEventListener('mouseup', onMouseUp, { passive: true });
  document.documentElement.addEventListener('mouseleave', onMouseLeave);
  window.addEventListener('touchstart', onTouchStart, { passive: true });

  return () => {
    cancelAnimationFrame(rafId);
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mousedown', onMouseDown);
    document.removeEventListener('mouseup', onMouseUp);
    document.documentElement.removeEventListener('mouseleave', onMouseLeave);
    window.removeEventListener('touchstart', onTouchStart);
    root.classList.remove('rr-cursor-active');
    overlay.remove();
  };
}
