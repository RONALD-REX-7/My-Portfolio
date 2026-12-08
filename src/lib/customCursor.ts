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
    'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;opacity:0;transition:opacity 180ms ease;';

  // Frosted ice crystal freezing particles on movement (high-contrast glacial sapphire/cyan in light mode, icy prism in dark mode)
  const isDarkTheme = () => root.dataset.theme === 'dark';
  const FREEZE_POOL_SIZE = 22;
  const freezeCrystals: { el: HTMLSpanElement; life: number; x: number; y: number; vx: number; vy: number }[] = [];
  for (let i = 0; i < FREEZE_POOL_SIZE; i++) {
    const flake = document.createElement('span');
    const size = i % 3 === 0 ? 10 : i % 2 === 0 ? 8 : 6;
    flake.style.cssText =
      `position:fixed;top:0;left:0;width:${size}px;height:${size}px;clip-path:polygon(50% 0%, 64% 36%, 100% 50%, 64% 64%, 50% 100%, 36% 64%, 0% 50%, 36% 36%);background:radial-gradient(circle, #E0F2FE 0%, #38BDF8 48%, #1746B5 100%);filter:drop-shadow(0 0 6px rgba(2,132,199,0.68)) drop-shadow(0 0 3px rgba(23,70,181,0.52));pointer-events:none;opacity:0;will-change:transform,opacity;`;
    overlay.appendChild(flake);
    freezeCrystals.push({ el: flake, life: 0, x: -100, y: -100, vx: 0, vy: 0 });
  }
  let freezeIdx = 0;

  // Expanding glacial frost ring on brisk movement / click
  const frostRing = document.createElement('span');
  frostRing.style.cssText =
    'position:fixed;top:0;left:0;width:34px;height:34px;border-radius:9999px;border:1.5px solid rgba(2,132,199,0.75);box-shadow:0 0 14px rgba(56,189,248,0.52), inset 0 0 10px rgba(23,70,181,0.22);pointer-events:none;opacity:0;will-change:transform,opacity;';
  overlay.appendChild(frostRing);
  let frostRingLife = 0;
  let frostRingX = -100;
  let frostRingY = -100;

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

  overlay.appendChild(arrowWrapper);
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

  const interactiveSelector = 'a, button, summary, [role="button"], [data-magnetic]';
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

  const syncArrowTransform = () => {
    const scale = pressed ? 0.88 : hovering ? 1.09 : 1.0;
    const tilt = pressed ? -8 : hovering ? -3 : 0;
    arrowWrapper.style.transform = `translate3d(${arrowX - 2}px, ${arrowY - 2}px, 0) scale(${scale}) rotate(${tilt}deg)`;
    const glowAlpha = hovering ? 0.65 : 0.36 + speedEnergy * 0.34;
    const glowSpread = hovering ? 11 : 6 + speedEnergy * 7;
    arrowWrapper.style.filter = `drop-shadow(0 0 ${glowSpread.toFixed(1)}px rgba(30, 78, 140, ${glowAlpha.toFixed(2)}))`;
  };

  const tick = () => {
    rafId = 0;
    // 0ms latency: cursor locks directly to raw mouseX/mouseY with zero lerp lag
    arrowX = mouseX;
    arrowY = mouseY;

    speedEnergy = Math.min(1, speedEnergy * 0.84);
    syncArrowTransform();

    // Update kinetic light trail nodes smoothly behind zero-lag arrow tip
    let leadX = arrowX + 5;
    let leadY = arrowY + 7;
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const node = trailNodes[i];
      const followRate = Math.max(0.24, 0.56 - i * 0.06);
      node.x += (leadX - node.x) * followRate;
      node.y += (leadY - node.y) * followRate;
      const nodeOpacity = active && speedEnergy > 0.03 ? speedEnergy * (0.72 - i * 0.12) : 0;
      node.el.style.opacity = nodeOpacity.toFixed(3);
      node.el.style.transform = `translate3d(${node.x}px, ${node.y}px, 0)`;
      leadX = node.x;
      leadY = node.y;
    }

    // Frosted-ice freezing crystal shimmer particles crystallizing along pointer path
    const dark = isDarkTheme();
    let crystalAlive = false;
    for (let i = 0; i < FREEZE_POOL_SIZE; i++) {
      const crystal = freezeCrystals[i];
      if (crystal.life > 0.02) {
        crystalAlive = true;
        crystal.life *= 0.935;
        crystal.x += crystal.vx;
        crystal.y += crystal.vy;
        crystal.vx *= 0.93;
        crystal.vy *= 0.93;
        const cScale = 0.65 + crystal.life * 0.95;
        crystal.el.style.opacity = (crystal.life * (dark ? 0.88 : 0.96)).toFixed(3);
        crystal.el.style.transform = `translate3d(${crystal.x.toFixed(1)}px, ${crystal.y.toFixed(1)}px, 0) rotate(${(i * 30 + crystal.life * 55).toFixed(1)}deg) scale(${cScale.toFixed(2)})`;
      } else if (crystal.el.style.opacity !== '0') {
        crystal.el.style.opacity = '0';
      }
    }

    if (frostRingLife > 0.02) {
      crystalAlive = true;
      frostRingLife *= 0.88;
      const ringScale = 0.55 + (1 - frostRingLife) * 1.15;
      frostRing.style.opacity = (frostRingLife * (dark ? 0.65 : 0.78)).toFixed(3);
      frostRing.style.transform = `translate3d(${(frostRingX - 17).toFixed(1)}px, ${(frostRingY - 17).toFixed(1)}px, 0) scale(${ringScale.toFixed(2)})`;
    } else if (frostRing.style.opacity !== '0') {
      frostRing.style.opacity = '0';
    }

    const stillMoving = speedEnergy > 0.03 || crystalAlive;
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

    const prevX = mouseX;
    const prevY = mouseY;
    const stepDist = active ? Math.hypot(event.clientX - prevX, event.clientY - prevY) : 0;
    mouseX = event.clientX;
    mouseY = event.clientY;
    arrowX = mouseX;
    arrowY = mouseY;

    if (!active) {
      for (const node of trailNodes) {
        node.x = mouseX;
        node.y = mouseY;
      }
      setActive(true);
    } else if (stepDist > 1) {
      speedEnergy = Math.min(1, speedEnergy + Math.min(0.48, stepDist / 38));
      if (stepDist > 1.8) {
        const count = stepDist > 18 ? 2 : 1;
        for (let n = 0; n < count; n++) {
          const c = freezeCrystals[freezeIdx];
          freezeIdx = (freezeIdx + 1) % FREEZE_POOL_SIZE;
          c.x = mouseX + ((freezeIdx % 5) - 2) * 4.5;
          c.y = mouseY + ((freezeIdx % 3) - 1) * 4.5;
          c.vx = ((mouseX - prevX) / Math.max(1, stepDist)) * -0.55 + ((freezeIdx % 3) - 1) * 0.14;
          c.vy = ((mouseY - prevY) / Math.max(1, stepDist)) * -0.55 + 0.24;
          c.life = Math.min(1, 0.78 + stepDist / 42);
        }
        if (stepDist > 26 && frostRingLife < 0.25) {
          frostRingX = mouseX;
          frostRingY = mouseY;
          frostRingLife = 0.72;
        }
      }
    }

    const interactive = target?.closest(interactiveSelector);
    hovering = Boolean(interactive);
    syncArrowTransform();

    // Update Liquid Cursor Reveal strictly on Hero Logo & RONALD REX C H
    document.querySelectorAll<HTMLElement>('[data-liquid-reveal]').forEach((el) => {
      const rect = el.getBoundingClientRect();
      const inside =
        mouseX >= rect.left - 32 &&
        mouseX <= rect.right + 32 &&
        mouseY >= rect.top - 32 &&
        mouseY <= rect.bottom + 32;
      if (inside) {
        const lx = (((mouseX - rect.left) / Math.max(1, rect.width)) * 100).toFixed(2);
        const ly = (((mouseY - rect.top) / Math.max(1, rect.height)) * 100).toFixed(2);
        el.style.setProperty('--lx', `${lx}%`);
        el.style.setProperty('--ly', `${ly}%`);
        el.setAttribute('data-liquid-active', 'true');
      } else if (el.getAttribute('data-liquid-active') === 'true') {
        el.removeAttribute('data-liquid-active');
      }
    });

    ensureLoop();
  };

  const onMouseDown = () => {
    if (!active) return;
    pressed = true;
    speedEnergy = Math.max(speedEnergy, 0.35);
    frostRingX = mouseX;
    frostRingY = mouseY;
    frostRingLife = 0.95;
    syncArrowTransform();
    ensureLoop();
  };

  const onMouseUp = () => {
    pressed = false;
    syncArrowTransform();
    ensureLoop();
  };

  const onMouseLeave = () => {
    setActive(false);
    hovering = false;
    speedEnergy = 0;
    document.querySelectorAll<HTMLElement>('[data-liquid-reveal]').forEach((el) => {
      el.removeAttribute('data-liquid-active');
    });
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
