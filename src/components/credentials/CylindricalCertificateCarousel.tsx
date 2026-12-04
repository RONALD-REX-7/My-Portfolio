import { useCallback, useEffect, useRef, useState } from 'react';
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
  const [isHovered, setIsHovered] = useState(false);
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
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
    isHovered ||
    isFocusedWithin ||
    isDragging ||
    interactionCooldown;

  const triggerInteractionCooldown = useCallback(() => {
    setInteractionCooldown(true);
    if (cooldownTimerRef.current !== null) {
      window.clearTimeout(cooldownTimerRef.current);
    }
    cooldownTimerRef.current = window.setTimeout(() => {
      setInteractionCooldown(false);
    }, 4500);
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
        setGeometry({ cardWidth: Math.min(304, Math.max(250, w - 44)), radius: 280 });
      } else if (w < 920) {
        setGeometry({ cardWidth: 440, radius: 420 });
      } else {
        setGeometry({ cardWidth: 580, radius: 540 });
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
      // Gentle idle clockwise rotation (~6.5 deg/sec)
      setAngleDeg((prev) => prev - dt * 0.0065);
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
      data-hover-paused={isHovered ? 'true' : 'false'}
      tabIndex={0}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocusedWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusedWithin(false);
        }
      }}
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
      className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--shadow-sm)] sm:p-7"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--copper-ink)]">
          Wide 3D Cylindrical Showcase - Drag, Swipe, or Select Preview
        </p>
        <span data-carousel-status className="font-mono text-xs text-[var(--ink-secondary)]">
          {reducedMotion
            ? 'Static (Reduced Motion)'
            : userPaused
              ? 'Paused'
              : effectivePaused
                ? 'Paused (Hover)'
                : 'Auto-Rotating'}
        </span>
      </div>

      {/* True CSS 3D Perspective Cylinder */}
      <div
        data-cursor-label="Drag 3D"
        className="relative mx-auto h-[516px] w-full overflow-hidden touch-pan-y sm:h-[420px]"
        style={{ perspective: '1650px' }}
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
            <button
              key={cred.id}
              type="button"
              onClick={() => rotateToIndex(idx)}
              aria-current={isCurrent ? 'true' : undefined}
              className={`group flex flex-col overflow-hidden rounded-[var(--radius-sm)] border p-2 text-left transition ${
                isCurrent
                  ? 'border-[var(--navy-surface)] bg-[var(--ice-surface)]/45 ring-1 ring-[var(--navy-surface)]/25'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] hover:border-[var(--blue-accent)]'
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
            </button>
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
