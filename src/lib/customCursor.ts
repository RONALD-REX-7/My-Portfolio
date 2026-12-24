/**
 * Zero-Latency Prismatic Crystal Cursor, Snowflake/Star Drop Trail & Light Water Ripple Controller:
 * - Strictly desktop fine pointers ((hover: hover) and (pointer: fine))
 * - Disabled automatically on prefers-reduced-motion: reduce and touch input
 * - Real-cursor-sized (24x24px) sharp faceted SVG matching the uploaded prismatic blue crystal cursor
 * - High-contrast outer bevel & iridescent rainbow prism facets visible on both light & dark themes
 * - Singleton overlay so it never duplicates, stalls, or hides behind modals
 * - Delicate, light translucent water-like concentric ripples on empty-space clicks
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
  document.querySelectorAll('#rr-cursor-layer').forEach((el) => el.remove());

  const overlay = document.createElement('div');
  overlay.id = 'rr-cursor-layer';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:2147483000;overflow:hidden;opacity:0;';

  const isDarkTheme = () => root.dataset.theme === 'dark';

  interface Particle {
    el: HTMLSpanElement;
    life: number;
    decay: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    rot: number;
    rotSpeed: number;
  }

  const PARTICLE_POOL_SIZE = 36;
  const particles: Particle[] = [];
  const lightPalette = [
    'radial-gradient(circle, #38BDF8 0%, #0284C7 55%, #1E3A8A 100%)',
    'radial-gradient(circle, #7DD3FC 0%, #1D4ED8 60%, #0F172A 100%)',
    'radial-gradient(circle, #F59E0B 0%, #B45309 65%, #78350F 100%)',
    'radial-gradient(circle, #EC4899 0%, #9D174D 62%, #4C1D95 100%)',
  ];
  const darkPalette = [
    'radial-gradient(circle, #FFFFFF 0%, #7DD3FC 48%, #1746B5 100%)',
    'radial-gradient(circle, #FFFFFF 0%, #BAE6FD 52%, #38BDF8 100%)',
    'radial-gradient(circle, #FFFBEB 0%, #FDE68A 48%, #D6B44A 100%)',
    'radial-gradient(circle, #FDF2F8 0%, #D99AA8 50%, #74A3FF 100%)',
  ];
  const initialDark = isDarkTheme();

  for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
    const flake = document.createElement('span');
    const isStar = i % 2 === 0;
    const size = isStar ? (i % 6 === 0 ? 13 : 10) : i % 3 === 0 ? 12 : 9;
    const clip = isStar
      ? 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)'
      : 'polygon(50% 0%, 58% 24%, 82% 14%, 72% 38%, 96% 50%, 72% 62%, 82% 86%, 58% 76%, 50% 100%, 42% 76%, 18% 86%, 28% 62%, 4% 50%, 28% 38%, 18% 14%, 42% 24%)';
    const pal = initialDark ? darkPalette : lightPalette;
    flake.style.cssText =
      `position:fixed;top:0;left:0;width:${size}px;height:${size}px;clip-path:${clip};background:${pal[i % pal.length]};pointer-events:none;opacity:0;will-change:transform,opacity;`;
    overlay.appendChild(flake);
    particles.push({ el: flake, life: 0, decay: 0.93, x: -100, y: -100, vx: 0, vy: 0, rot: 0, rotSpeed: 0 });
  }
  let lastAppliedDark = initialDark;
  let particleIdx = 0;

  // Light, delicate water-like concentric ripples on empty-space click
  const rippleLayer = document.createElement('div');
  rippleLayer.id = 'rr-ripple-layer';
  rippleLayer.setAttribute('aria-hidden', 'true');
  document.querySelectorAll('#rr-ripple-layer').forEach((el) => el.remove());
  rippleLayer.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:2147482999;overflow:hidden;';

  interface WaterRipple {
    el: HTMLSpanElement;
    progress: number;
    active: boolean;
    x: number;
    y: number;
    speed: number;
    delay: number;
  }

  const RIPPLE_POOL = 6;
  const waterRipples: WaterRipple[] = [];
  for (let i = 0; i < RIPPLE_POOL; i++) {
    const ring = document.createElement('span');
    ring.style.cssText =
      'position:fixed;top:0;left:0;width:26px;height:26px;border-radius:9999px;border:1.25px solid rgba(125,211,252,0.45);background:radial-gradient(circle, rgba(255,255,255,0.14) 0%, rgba(186,230,253,0.06) 55%, transparent 72%);box-shadow:0 0 8px rgba(186,230,253,0.25);pointer-events:none;opacity:0;will-change:transform,opacity;';
    rippleLayer.appendChild(ring);
    waterRipples.push({ el: ring, progress: 0, active: false, x: -100, y: -100, speed: 0.025, delay: 0 });
  }
  let rippleCursor = 0;

  const spawnWaterRipple = (x: number, y: number) => {
    const dark = isDarkTheme();
    for (let k = 0; k < 2; k++) {
      const r = waterRipples[rippleCursor];
      rippleCursor = (rippleCursor + 1) % RIPPLE_POOL;
      r.x = x;
      r.y = y;
      r.progress = 0;
      r.delay = k * 0.16;
      r.speed = k === 0 ? 0.028 : 0.022;
      r.active = true;
      r.el.style.borderColor = dark ? 'rgba(186,230,253,0.34)' : 'rgba(125,211,252,0.48)';
      r.el.style.boxShadow = dark
        ? '0 0 10px rgba(186,230,253,0.2), inset 0 0 6px rgba(255,255,255,0.12)'
        : '0 0 10px rgba(186,230,253,0.32), inset 0 0 6px rgba(255,255,255,0.38)';
    }
  };

  // Exact uploaded Glass Cursor PNG (15x27px preserves 1077x1913 aspect ratio, zero bending, zero watermark)
  const arrowWrapper = document.createElement('div');
  arrowWrapper.style.cssText =
    'position:fixed;top:0;left:0;width:15px;height:27px;pointer-events:none;will-change:transform;transform-origin:1px 1px;transition:none;';
  const cursorImg = document.createElement('img');
  cursorImg.src = '/images/brand/crystal-cursor.png';
  cursorImg.alt = 'Prismatic blue crystal cursor';
  cursorImg.draggable = false;
  cursorImg.width = 15;
  cursorImg.height = 27;
  cursorImg.style.cssText =
    'display:block;width:15px;height:27px;object-fit:contain;user-select:none;pointer-events:none;';
  arrowWrapper.appendChild(cursorImg);

  overlay.appendChild(arrowWrapper);
  document.body.appendChild(rippleLayer);
  document.body.appendChild(overlay);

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
  let active = false;
  let hovering = false;
  let pressed = false;
  let rafId = 0;
  let lastSpawnX = -100;
  let lastSpawnY = -100;

  const interactiveSelector = 'a, button, summary, [role="button"], [role="switch"], [data-magnetic]';
  const emptySpaceBlockSelector =
    'a, button, input, textarea, select, option, label, summary, iframe, [role="button"], [role="switch"], [role="dialog"]';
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
    const scale = pressed ? 0.92 : hovering ? 1.08 : 1.0;
    arrowWrapper.style.transform = `translate3d(${mouseX - 1}px, ${mouseY - 1}px, 0) scale(${scale})`;
  };

  const updateLiquidSurfaces = () => {
    if (!revealTargets.length || !active) return;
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

  const spawnTrailBurst = (x: number, y: number, count: number) => {
    for (let n = 0; n < count; n++) {
      const p = particles[particleIdx];
      particleIdx = (particleIdx + 1) % PARTICLE_POOL_SIZE;
      const jitterX = (Math.random() - 0.5) * 14;
      const jitterY = (Math.random() - 0.5) * 8;
      p.x = x + jitterX;
      p.y = y + 4 + jitterY;
      p.vx = (Math.random() - 0.5) * 0.8;
      p.vy = 0.6 + Math.random() * 1.05;
      p.rot = Math.random() * 360;
      p.rotSpeed = (Math.random() - 0.5) * 4.8;
      p.life = 0.92;
      p.decay = 0.942 - Math.random() * 0.02;
    }
  };

  const tick = () => {
    rafId = 0;
    updateLiquidSurfaces();

    const dark = isDarkTheme();
    if (dark !== lastAppliedDark) {
      lastAppliedDark = dark;
      const pal = dark ? darkPalette : lightPalette;
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        particles[i].el.style.background = pal[i % pal.length];
      }
    }
    let particleAlive = false;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = particles[i];
      if (p.life > 0.03) {
        particleAlive = true;
        p.life *= p.decay;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.024;
        p.vx *= 0.985;
        p.rot += p.rotSpeed;
        const scale = 0.45 + p.life * 0.8;
        p.el.style.opacity = (p.life * (dark ? 0.88 : 0.92)).toFixed(3);
        p.el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) rotate(${p.rot.toFixed(1)}deg) scale(${scale.toFixed(2)})`;
      } else if (p.el.style.opacity !== '0') {
        p.el.style.opacity = '0';
      }
    }

    let rippleAlive = false;
    for (const r of waterRipples) {
      if (!r.active) continue;
      if (r.delay > 0) {
        r.delay -= 0.016;
        rippleAlive = true;
        continue;
      }
      r.progress += r.speed;
      if (r.progress < 1) {
        rippleAlive = true;
        const ease = 1 - Math.pow(1 - r.progress, 3);
        const scale = 0.45 + ease * 4.0;
        const alpha = (1 - r.progress) * (dark ? 0.52 : 0.62);
        r.el.style.opacity = alpha.toFixed(3);
        r.el.style.transform = `translate3d(${(r.x - 13).toFixed(1)}px, ${(r.y - 13).toFixed(1)}px, 0) scale(${scale.toFixed(2)})`;
      } else {
        r.active = false;
        r.el.style.opacity = '0';
      }
    }

    if (particleAlive || rippleAlive) {
      ensureLoop();
    }
  };

  const onMouseMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') {
      setActive(false);
      return;
    }

    const target = event.target instanceof Element ? event.target : null;
    if (
      target &&
      (target.closest(nativeCursorSelector) ||
        (target instanceof HTMLElement && target.isContentEditable))
    ) {
      setActive(false);
      return;
    }

    mouseX = event.clientX;
    mouseY = event.clientY;
    hovering = Boolean(target?.closest(interactiveSelector));
    syncArrowImmediate();

    if (!active) {
      setActive(true);
      lastSpawnX = mouseX;
      lastSpawnY = mouseY;
    }

    const moved = Math.hypot(mouseX - lastSpawnX, mouseY - lastSpawnY);
    if (moved > 8) {
      spawnTrailBurst(mouseX + 4, mouseY + 8, moved > 28 ? 3 : 2);
      lastSpawnX = mouseX;
      lastSpawnY = mouseY;
    }

    ensureLoop();
  };

  const onMouseDown = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    pressed = true;
    mouseX = event.clientX;
    mouseY = event.clientY;

    const target = event.target instanceof Element ? event.target : null;
    if (!target?.closest(emptySpaceBlockSelector)) {
      spawnWaterRipple(mouseX, mouseY);
    }

    if (active) {
      syncArrowImmediate();
    }
    ensureLoop();
  };

  const onMouseUp = () => {
    pressed = false;
    if (active) {
      syncArrowImmediate();
    }
  };

  const hideAndReset = () => {
    setActive(false);
    hovering = false;
    pressed = false;
    for (const el of revealTargets) {
      if (el.getAttribute('data-liquid-active') === 'true') {
        el.removeAttribute('data-liquid-active');
      }
    }
  };

  const onVisibilityChange = () => {
    if (document.visibilityState !== 'visible') hideAndReset();
  };

  const onViewportChange = () => {
    rectsDirty = true;
  };

  document.addEventListener('pointermove', onMouseMove, { passive: true });
  document.addEventListener('pointerdown', onMouseDown, { passive: true });
  document.addEventListener('pointerup', onMouseUp, { passive: true });
  document.documentElement.addEventListener('mouseleave', hideAndReset);
  window.addEventListener('blur', hideAndReset);
  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('touchstart', hideAndReset, { passive: true });
  window.addEventListener('scroll', onViewportChange, { passive: true });
  window.addEventListener('resize', onViewportChange, { passive: true });

  return () => {
    cancelAnimationFrame(rafId);
    document.removeEventListener('pointermove', onMouseMove);
    document.removeEventListener('pointerdown', onMouseDown);
    document.removeEventListener('pointerup', onMouseUp);
    document.documentElement.removeEventListener('mouseleave', hideAndReset);
    window.removeEventListener('blur', hideAndReset);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('touchstart', hideAndReset);
    window.removeEventListener('scroll', onViewportChange);
    window.removeEventListener('resize', onViewportChange);
    root.classList.remove('rr-cursor-active');
    overlay.remove();
    rippleLayer.remove();
  };
}
