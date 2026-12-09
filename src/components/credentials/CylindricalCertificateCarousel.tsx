import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { Credential } from '../../data/credentials';
import { CarouselItem } from './CarouselItem';
import { CarouselControls } from './CarouselControls';

interface CylindricalCertificateCarouselProps {
  credentials: Credential[];
}

function normalizeIndex(index: number, length: number): number {
  return ((index % length) + length) % length;
}

function normalizeRelativeDeg(deg: number): number {
  let d = ((deg % 360) + 360) % 360;
  if (d > 180) d -= 360;
  return d;
}

export function CylindricalCertificateCarousel({ credentials }: CylindricalCertificateCarouselProps) {
  const total = credentials.length;
  const stepDeg = 360 / total;

  const rootRef = useRef<HTMLDivElement>(null);
  const [hydrated, setHydrated] = useState(false);
  const [angleDeg, setAngleDeg] = useState(0);
  const [snapAnimating, setSnapAnimating] = useState(false);

  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [interactionCooldown, setInteractionCooldown] = useState(false);

  const [geometry, setGeometry] = useState({ cardWidth: 320, radius: 330 });

  const dragStartXRef = useRef(0);
  const dragStartAngleRef = useRef(0);
  const cooldownTimerRef = useRef<number | null>(null);

  const activeIndex = normalizeIndex(Math.round(-angleDeg / stepDeg), total);
  const effectivePaused =
    reducedMotion ||
    !inView ||
    !tabVisible ||
    userPaused ||
    isDragging ||
    interactionCooldown;

  const triggerInteractionCooldown = useCallback(() => {
    setInteractionCooldown(true);
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
    }
    cooldownTimerRef.current = window.setTimeout(() => {
      setInteractionCooldown(false);
    }, 3000);
  }, []);

  const rotateToIndex = useCallback(
    (targetIdx: number) => {
      const normalizedCurrent = Math.round(-angleDeg / stepDeg);
      const currentMod = normalizeIndex(normalizedCurrent, total);
      let delta = targetIdx - currentMod;
      if (delta > total / 2) delta -= total;
      if (delta < -total / 2) delta += total;
      setSnapAnimating(!reducedMotion);
      setAngleDeg(-(normalizedCurrent + delta) * stepDeg);
      triggerInteractionCooldown();
    },
    [angleDeg, reducedMotion, stepDeg, total, triggerInteractionCooldown],
  );

  const handleStep = useCallback(
    (direction: -1 | 1) => {
      const snappedIndex = Math.round(-angleDeg / stepDeg) + direction;
      setSnapAnimating(!reducedMotion);
      setAngleDeg(-snappedIndex * stepDeg);
      triggerInteractionCooldown();
    },
    [angleDeg, reducedMotion, stepDeg, triggerInteractionCooldown],
  );

  useEffect(() => {
    setHydrated(true);
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMotion = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onMotion);

    const onVisibility = () => setTabVisible(document.visibilityState === 'visible');
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      mq.removeEventListener('change', onMotion);
      document.removeEventListener('visibilitychange', onVisibility);
      if (cooldownTimerRef.current !== null) window.clearTimeout(cooldownTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const updateGeometry = () => {
      const w = el.clientWidth;
      if (w < 540) {
        setGeometry({ cardWidth: Math.min(340, Math.max(270, w - 36)), radius: 330 });
      } else if (w < 920) {
        setGeometry({ cardWidth: 450, radius: 520 });
      } else {
        setGeometry({ cardWidth: 540, radius: 660 });
      }
    };

    updateGeometry();
    const ro = new ResizeObserver(updateGeometry);
    ro.observe(el);

    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.15 },
    );
    io.observe(el);

    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (effectivePaused) return;

    let rafId = 0;
    let lastTs = performance.now();
    setSnapAnimating(false);

    const tick = (now: number) => {
      const dt = Math.min(64, now - lastTs);
      lastTs = now;
      // Dynamic sinusoidal cadence (~7.5 deg/sec base with subtle organic momentum)
      const dynamicRate = 0.0075 + Math.sin(now * 0.0012) * 0.0022;
      setAngleDeg((prev) => prev - dt * dynamicRate);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [effectivePaused]);

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="Additional credentials and recognitions cylindrical showcase"
      data-hydrated={hydrated ? 'true' : undefined}
      data-paused={effectivePaused ? 'true' : 'false'}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          handleStep(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          handleStep(1);
        }
      }}
      onPointerDown={(e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        const target = e.target as HTMLElement;
        if (target.closest('article[aria-roledescription="slide"]')) {
          triggerInteractionCooldown();
        }
        if (target.closest('button, a')) return;
        setIsDragging(true);
        setSnapAnimating(false);
        dragStartXRef.current = e.clientX;
        dragStartAngleRef.current = angleDeg;
        triggerInteractionCooldown();
      }}
      onPointerMove={(e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragStartXRef.current;
        setAngleDeg(dragStartAngleRef.current + dx * 0.25);
      }}
      onPointerUp={() => {
        if (!isDragging) return;
        setIsDragging(false);
        const nearest = Math.round(-angleDeg / stepDeg);
        setSnapAnimating(!reducedMotion);
        setAngleDeg(-nearest * stepDeg);
        triggerInteractionCooldown();
      }}
      onPointerCancel={() => setIsDragging(false)}
      className="metallic-pearl-card rounded-[var(--radius-lg)] border border-[var(--silver)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-7"
    >
      {/* True CSS 3D Perspective Cylinder (Landscape Orientation) */}
      <div
        className="relative mx-auto h-[392px] w-full overflow-hidden touch-pan-y sm:h-[328px]"
        style={{ perspective: '1950px' }}
      >
        <div
          className="relative h-full w-full"
          style={{
            transformStyle: 'preserve-3d',
            transform: `translateZ(-${geometry.radius}px) rotateY(${angleDeg}deg)`,
            transition: snapAnimating ? 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
          }}
        >
          {credentials.map((cred, idx) => {
            const itemAngle = idx * stepDeg;
            const relativeDeg = normalizeRelativeDeg(itemAngle + angleDeg);
            return (
              <CarouselItem
                key={cred.id}
                credential={cred}
                index={idx}
                total={total}
                radiusPx={geometry.radius}
                cardWidthPx={geometry.cardWidth}
                isActive={idx === activeIndex}
                relativeDeg={relativeDeg}
                onSelectIndex={rotateToIndex}
                onCardClickPause={triggerInteractionCooldown}
              />
            );
          })}
        </div>
      </div>

      {/* Open Thumbnail Index Strip displaying all 6 actual certificates simultaneously */}
      <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6" aria-label="All 6 recognition certificate previews">
        {credentials.map((cred, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <motion.button
              key={cred.id}
              type="button"
              onClick={() => rotateToIndex(idx)}
              whileHover={{ y: -2, scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
              aria-current={isCurrent ? 'true' : undefined}
              className={`animate-btn-shimmer group flex flex-col overflow-hidden rounded-[var(--radius-sm)] border p-2 text-left transition ${
                isCurrent
                  ? 'border-[var(--blue-accent)] bg-[var(--bg-half-white)] ring-1 ring-[var(--blue-accent)]/30'
                  : 'border-[var(--silver)] bg-[var(--bg-surface-elevated)] hover:border-[var(--blue-accent)]'
              }`}
            >
              {cred.previewImageUrl && (
                <div className="mb-1.5 overflow-hidden rounded-[var(--radius-xs)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
                  <img
                    src={cred.previewImageUrl}
                    alt={`${cred.title} thumbnail`}
                    loading="eager"
                    decoding="async"
                    className="aspect-[4/3] w-full object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>
              )}
              <span className="line-clamp-2 text-xs font-semibold leading-tight text-[var(--ink-primary)]">
                {cred.title}
              </span>
            </motion.button>
          );
        })}
      </div>

      <CarouselControls
        activeIndex={activeIndex}
        total={total}
        activeTitle={credentials[activeIndex]?.title ?? ''}
        isPaused={userPaused}
        reducedMotion={reducedMotion}
        onPrev={() => handleStep(-1)}
        onNext={() => handleStep(1)}
        onTogglePause={() => setUserPaused((p) => !p)}
        onSelectIndex={rotateToIndex}
      />
    </div>
  );
}
