/**
 * Zero-Latency Crystal-Blue Arrow Cursor & Fluid Liquid Reveal Controller:
 * - Strictly desktop fine pointers ((hover: hover) and (pointer: fine))
 * - Disabled automatically on prefers-reduced-motion: reduce and touch input
 * - Synchronous 0ms transform lock on arrow tip (zero CSS transition delay)
 * - Cached rect tracking for liquid reveal targets (zero layout thrashing on mousemove)
 * - Fluid organic liquid cursor-reveal lens + glacial ice crystal trail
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
    'position:fixed;inset:0;pointer-events:none;z-index:9999;overflow:hidden;opacity:0;';

  // Fluid organic liquid reveal lens following the pointer smoothly without blocking selection/clicks
  const liquidLens = document.createElement('div');
  liquidLens.id = 'rr-liquid-lens';
  liquidLens.style.cssText =
    'position:fixed;top:0;left:0;width:190px;height:190px;border-radius:44% 56% 52% 48% / 48% 44% 56% 52%;pointer-events:none;opacity:0;will-change:transform,opacity;background:radial-gradient(circle at 38% 38%, rgba(56,189,248,0.16) 0%, rgba(214,180,74,0.12) 44%, rgba(23,70,181,0.06) 72%, transparent 100%);filter:blur(6px);';
  overlay.appendChild(liquidLens);

  // Glacial sapphire/frost-cyan crystal trail pool (14 pooled nodes, zero allocation churn)
  const isDarkTheme = () => root.dataset.theme === 'dark';
  const FREEZE_POOL_SIZE = 14;
  const freezeCrystals: { el: HTMLSpanElement; life: number; x: number; y: number; vx: number; vy: number }[] = [];
  for (let i = 0; i < FREEZE_POOL_SIZE; i++) {
    const flake = document.createElement('span');
    const size = i % 3 === 0 ? 10 : i % 2 === 0 ? 8 : 6;
    flake.style.cssText =
      `position:fixed;top:0;left:0;width:${size}px;height:${size}px;clip-path:polygon(50% 0%, 64% 36%, 100% 50%, 64% 64%, 50% 100%, 36% 64%, 0% 50%, 36% 36%);background:radial-gradient(circle, #E0F2FE 0%, #38BDF8 48%, #1746B5 100%);pointer-events:none;opacity:0;will-change:transform,opacity;`;
    overlay.appendChild(flake);
    freezeCrystals.push({ el: flake, life: 0, x: -100, y: -100, vx: 0, vy: 0 });
  }
  let freezeIdx = 0;

  // Expanding glacial frost ring on brisk movement / click
  const frostRing = document.createElement('span');
  frostRing.style.cssText =
    'position:fixed;top:0;left:0;width:32px;height:32px;border-radius:9999px;border:1.5px solid rgba(2,132,199,0.72);pointer-events:none;opacity:0;will-change:transform,opacity;';
  overlay.appendChild(frostRing);
  let frostRingLife = 0;
  let frostRingX = -100;
  let frostRingY = -100;

  // 4-node compact photon trail (no excessive latency accumulation)
  const TRAIL_COUNT = 4;
  const trailNodes: { el: HTMLSpanElement; x: number; y: number }[] = [];
  for (let i = 0; i < TRAIL_COUNT; i++) {
    const mote = document.createElement('span');
    const size = Math.max(3, 5.5 - i * 0.7);
    mote.style.cssText =
      `position:fixed;top:0;left:0;width:${size}px;height:${size}px;border-radius:9999px;background:radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(56,189,248,0.68) 60%, rgba(23,70,181,0) 100%);pointer-events:none;opacity:0;will-change:transform,opacity;`;
    overlay.appendChild(mote);
    trailNodes.push({ el: mote, x: -100, y: -100 });
  }

  // Zero-lag Arrow SVG Silhouette (tip anchored precisely at (2, 2); no CSS transition on transform/filter)
  const arrowWrapper = document.createElement('div');
  arrowWrapper.style.cssText =
    'position:fixed;top:0;left:0;width:28px;height:28px;pointer-events:none;will-change:transform;filter:drop-shadow(0 2px 5px rgba(23,70,181,0.34));';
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
      <path d="M2.5 2.5L22.5 13.8L13.7 15.8L9.6 24.4L2.5 2.5Z" fill="#E4EEF8" fill-opacity="0.22"/>
      <polygon points="2.5,2.5 9.6,24.4 12.2,14.6" fill="url(#rr-cursor-left)"/>
      <polygon points="2.5,2.5 22.5,13.8 13.7,15.8 12.2,14.6" fill="url(#rr-cursor-right)"/>
      <polygon points="12.2,14.6 13.7,15.8 9.6,24.4" fill="#163A6B" fill-opacity="0.9"/>
      <path d="M2.5 2.5L22.5 13.8L13.7 15.8L9.6 24.4L2.5 2.5Z" stroke="#0F1B33" stroke-width="1.25" stroke-linejoin="round"/>
      <line x1="2.9" y1="3.1" x2="12.2" y2="14.6" stroke="#FFFFFF" stroke-width="0.95" stroke-opacity="0.82"/>
    </svg>
  `;

  overlay.appendChild(arrowWrapper);
  document.body.appendChild(overlay);

  // Cache liquid reveal surfaces once and refresh rects only on scroll/resize
  const revealTargets = Array.from(
    document.querySelectorAll<HTMLElement>('[data-liquid-reveal], [data-liquid-surface]'),
  );
  let cachedRects: DOMRect[] = [];
  let rectsDirty = true;

  const refreshRectsIfNeeded = () => {
    if (!rectsDirty) return;
    cachedRects = revealTargets.map((el) => el.getBoundingClientRect());
    rectsDirty = false;
  };

  let mouseX = -100;
  let mouseY = -100;
  let lensX = -100;
  let lensY = -100;
  let lensMorphPhase = 0;
  let active = false;
  let hovering = false;
  let pressed = false;
  let speedEnergy = 0;
  let rafId = 0;
  let idleFrames = 0;

  const interactiveSelector = 'a, button, summary, [role="button"], [role="switch"], [data-magnetic]';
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

  const syncArrowImmediate = () => {
    const scale = pressed ? 0.88 : hovering ? 1.09 : 1.0;
    const tilt = pressed ? -8 : hovering ? -3 : 0;
    arrowWrapper.style.transform = `translate3d(${mouseX - 2}px, ${mouseY - 2}px, 0) scale(${scale}) rotate(${tilt}deg)`;
  };

  const updateLiquidSurfaces = () => {
    if (!revealTargets.length) return;
    refreshRectsIfNeeded();
    for (let i = 0; i < revealTargets.length; i++) {
      const el = revealTargets[i];
      const rect = cachedRects[i];
      if (!rect) continue;
      const pad = 36;
      const inside =
        mouseX >= rect.left - pad &&
        mouseX <= rect.right + pad &&
        mouseY >= rect.top - pad &&
        mouseY <= rect.bottom + pad;
      if (inside) {
        const lx = (((mouseX - rect.left) / Math.max(1, rect.width)) * 100).toFixed(2);
        const ly = (((mouseY - rect.top) / Math.max(1, rect.height)) * 100).toFixed(2);
        el.style.setProperty('--lx', `${lx}%`);
        el.style.setProperty('--ly', `${ly}%`);
        if (el.getAttribute('data-liquid-active') !== 'true') {
          el.setAttribute('data-liquid-active', 'true');
        }
      } else if (el.getAttribute('data-liquid-active') === 'true') {
        el.removeAttribute('data-liquid-active');
      }
    }
  };

  const ensureLoop = () => {
    if (!rafId) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const tick = () => {
    rafId = 0;
    speedEnergy = Math.min(1, speedEnergy * 0.82);

    // Smooth liquid lens glide (follows immediately without pulling the arrow itself)
    lensX += (mouseX - lensX) * 0.28;
    lensY += (mouseY - lensY) * 0.28;
    lensMorphPhase += 0.08 + speedEnergy * 0.14;
    const lensScale = 0.86 + speedEnergy * 0.26 + (hovering ? 0.12 : 0);
    const lensOpacity = active ? Math.min(0.92, 0.34 + speedEnergy * 0.52 + (hovering ? 0.18 : 0)) : 0;
    liquidLens.style.opacity = lensOpacity.toFixed(3);
    liquidLens.style.transform = `translate3d(${(lensX - 95).toFixed(1)}px, ${(lensY - 95).toFixed(1)}px, 0) scale(${lensScale.toFixed(2)}) rotate(${(lensMorphPhase * 12).toFixed(1)}deg)`;

    // Update cached liquid reveal surfaces cleanly inside RAF
    updateLiquidSurfaces();

    // Compact 4-node photon trail (no excessive latency)
    let leadX = mouseX + 5;
    let leadY = mouseY + 7;
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const node = trailNodes[i];
      const followRate = Math.max(0.38, 0.72 - i * 0.09);
      node.x += (leadX - node.x) * followRate;
      node.y += (leadY - node.y) * followRate;
      const nodeOpacity = active && speedEnergy > 0.04 ? speedEnergy * (0.68 - i * 0.15) : 0;
      if (nodeOpacity > 0.01) {
        node.el.style.opacity = nodeOpacity.toFixed(3);
        node.el.style.transform = `translate3d(${node.x.toFixed(1)}px, ${node.y.toFixed(1)}px, 0)`;
      } else if (node.el.style.opacity !== '0') {
        node.el.style.opacity = '0';
      }
      leadX = node.x;
      leadY = node.y;
    }

    // Glacial freeze crystals along movement vector
    const dark = isDarkTheme();
    let crystalAlive = false;
    for (let i = 0; i < FREEZE_POOL_SIZE; i++) {
      const crystal = freezeCrystals[i];
      if (crystal.life > 0.03) {
        crystalAlive = true;
        crystal.life *= 0.91;
        crystal.x += crystal.vx;
        crystal.y += crystal.vy;
        crystal.vx *= 0.92;
        crystal.vy *= 0.92;
        const cScale = 0.65 + crystal.life * 0.9;
        crystal.el.style.opacity = (crystal.life * (dark ? 0.88 : 0.96)).toFixed(3);
        crystal.el.style.transform = `translate3d(${crystal.x.toFixed(1)}px, ${crystal.y.toFixed(1)}px, 0) rotate(${(i * 30 + crystal.life * 52).toFixed(1)}deg) scale(${cScale.toFixed(2)})`;
      } else if (crystal.el.style.opacity !== '0') {
        crystal.el.style.opacity = '0';
      }
    }

    if (frostRingLife > 0.03) {
      crystalAlive = true;
      frostRingLife *= 0.86;
      const ringScale = 0.55 + (1 - frostRingLife) * 1.15;
      frostRing.style.opacity = (frostRingLife * (dark ? 0.65 : 0.78)).toFixed(3);
      frostRing.style.transform = `translate3d(${(frostRingX - 16).toFixed(1)}px, ${(frostRingY - 16).toFixed(1)}px, 0) scale(${ringScale.toFixed(2)})`;
    } else if (frostRing.style.opacity !== '0') {
      frostRing.style.opacity = '0';
    }

    const stillMoving = speedEnergy > 0.04 || crystalAlive || Math.abs(mouseX - lensX) > 0.8;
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

    hovering = Boolean(target?.closest(interactiveSelector));
    // Immediate 0ms arrow positioning directly on mousemove
    syncArrowImmediate();

    if (!active) {
      lensX = mouseX;
      lensY = mouseY;
      for (const node of trailNodes) {
        node.x = mouseX;
        node.y = mouseY;
      }
      setActive(true);
    } else if (stepDist > 1.5) {
      speedEnergy = Math.min(1, speedEnergy + Math.min(0.45, stepDist / 40));
      if (stepDist > 2.2) {
        const c = freezeCrystals[freezeIdx];
        freezeIdx = (freezeIdx + 1) % FREEZE_POOL_SIZE;
        c.x = mouseX + ((freezeIdx % 5) - 2) * 4;
        c.y = mouseY + ((freezeIdx % 3) - 1) * 4;
        c.vx = ((mouseX - prevX) / Math.max(1, stepDist)) * -0.5 + ((freezeIdx % 3) - 1) * 0.12;
        c.vy = ((mouseY - prevY) / Math.max(1, stepDist)) * -0.5 + 0.22;
        c.life = Math.min(1, 0.78 + stepDist / 44);
        if (stepDist > 28 && frostRingLife < 0.22) {
          frostRingX = mouseX;
          frostRingY = mouseY;
          frostRingLife = 0.7;
        }
      }
    }

    ensureLoop();
  };

  const onMouseDown = () => {
    if (!active) return;
    pressed = true;
    speedEnergy = Math.max(speedEnergy, 0.35);
    frostRingX = mouseX;
    frostRingY = mouseY;
    frostRingLife = 0.92;
    syncArrowImmediate();
    ensureLoop();
  };

  const onMouseUp = () => {
    pressed = false;
    syncArrowImmediate();
    ensureLoop();
  };

  const onMouseLeave = () => {
    setActive(false);
    hovering = false;
    speedEnergy = 0;
    for (const el of revealTargets) {
      if (el.getAttribute('data-liquid-active') === 'true') {
        el.removeAttribute('data-liquid-active');
      }
    }
    ensureLoop();
  };

  const onTouchStart = () => {
    setActive(false);
  };

  const onViewportChange = () => {
    rectsDirty = true;
  };

  document.addEventListener('mousemove', onMouseMove, { passive: true });
  document.addEventListener('mousedown', onMouseDown, { passive: true });
  document.addEventListener('mouseup', onMouseUp, { passive: true });
  document.documentElement.addEventListener('mouseleave', onMouseLeave);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('scroll', onViewportChange, { passive: true });
  window.addEventListener('resize', onViewportChange, { passive: true });

  return () => {
    cancelAnimationFrame(rafId);
    document.removeEventListener('mousemove', onMouseMove);
    document.removeEventListener('mousedown', onMouseDown);
    document.removeEventListener('mouseup', onMouseUp);
    document.documentElement.removeEventListener('mouseleave', onMouseLeave);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('scroll', onViewportChange);
    window.removeEventListener('resize', onViewportChange);
    root.classList.remove('rr-cursor-active');
    overlay.remove();
  };
}
