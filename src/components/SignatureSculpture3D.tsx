import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { SignatureSculptureEngine, type SculptureTheme } from '../lib/signatureSculptureEngine';

const LONG_PRESS_MS = 420;
const MOVE_CANCEL_PX = 10;

function readDocumentTheme(): SculptureTheme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function SignatureSculpture3D() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<SignatureSculptureEngine | null>(null);

  const [ready, setReady] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);

  const pressTimerRef = useRef<number | null>(null);
  const pressOriginRef = useRef<{ x: number; y: number } | null>(null);
  const didLongPressRef = useRef(false);
  const movedTooFarRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setFallbackMode(true);
      return;
    }

    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const engine = new SignatureSculptureEngine({
      canvas,
      theme: readDocumentTheme(),
      onReady: () => setReady(true),
      onError: () => setFallbackMode(true),
    });
    engineRef.current = engine;

    const ro = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      engine.resize(entry.contentRect.width, entry.contentRect.height);
    });
    ro.observe(container);

    const io = new IntersectionObserver(
      ([entry]) => {
        engine.setPaused(!entry?.isIntersecting || document.visibilityState !== 'visible');
      },
      { threshold: 0.05 },
    );
    io.observe(container);

    const onVisibility = () => {
      engine.setPaused(document.visibilityState !== 'visible');
    };
    document.addEventListener('visibilitychange', onVisibility);

    const themeObserver = new MutationObserver(() => {
      engine.setTheme(readDocumentTheme());
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setFallbackMode(true);
        engine.dispose();
        engineRef.current = null;
      }
    };
    mq.addEventListener('change', onMotionChange);

    return () => {
      if (pressTimerRef.current !== null) {
        window.clearTimeout(pressTimerRef.current);
      }
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      mq.removeEventListener('change', onMotionChange);
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  const clearHoldTimer = () => {
    if (pressTimerRef.current !== null) {
      window.clearTimeout(pressTimerRef.current);
      pressTimerRef.current = null;
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (fallbackMode || !engineRef.current) return;
    pressOriginRef.current = { x: e.clientX, y: e.clientY };
    didLongPressRef.current = false;
    movedTooFarRef.current = false;
    clearHoldTimer();
    pressTimerRef.current = window.setTimeout(() => {
      didLongPressRef.current = true;
      engineRef.current?.startHoldExplosion();
    }, LONG_PRESS_MS);
  };

  const handlePointerEnter = () => {
    engineRef.current?.setHovered(true);
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (container && engineRef.current) {
      const rect = container.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        engineRef.current.setHovered(true);
        engineRef.current.setPointer(nx, ny);
        engineRef.current.setHoverSpin(nx);
      }
    }

    if (pressOriginRef.current) {
      const dist = Math.hypot(
        e.clientX - pressOriginRef.current.x,
        e.clientY - pressOriginRef.current.y,
      );
      if (dist > MOVE_CANCEL_PX) {
        movedTooFarRef.current = true;
        clearHoldTimer();
      }
    }
  };

  const handlePointerEnd = () => {
    clearHoldTimer();
    if (didLongPressRef.current) {
      engineRef.current?.releaseHoldExplosion();
    } else if (!movedTooFarRef.current && pressOriginRef.current) {
      engineRef.current?.triggerSpin();
    }
    pressOriginRef.current = null;
  };

  const handlePointerLeave = () => {
    clearHoldTimer();
    if (didLongPressRef.current) {
      engineRef.current?.releaseHoldExplosion();
    }
    pressOriginRef.current = null;
    engineRef.current?.setHovered(false);
    engineRef.current?.setPointer(0, 0);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      engineRef.current?.triggerSpin();
    }
  };

  if (fallbackMode) {
    return (
      <div className="relative flex aspect-[5/4] w-full max-w-[440px] items-center justify-center">
        <img
          id="hero-initial-avatar"
          src="/images/brand/portfolio-initial-avatar.png"
          alt="Custom RR signature mark"
          width="400"
          height="400"
          loading="eager"
          decoding="async"
          className="h-auto max-h-[340px] w-full max-w-[340px] object-contain"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      id="hero-signature-sculpture"
      role="img"
      tabIndex={0}
      aria-label="Interactive 3D Vortexa Prism signature sculpture. Hover to illuminate and steer spin, click or press Enter to spin, press and hold to disperse and reassemble."
      onPointerEnter={handlePointerEnter}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerLeave}
      onPointerLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      className="relative flex aspect-[5/4] w-full max-w-[440px] touch-pan-y select-none items-center justify-center overflow-visible focus-visible:outline-[var(--focus-ring-width)] focus-visible:outline-offset-[var(--focus-ring-offset)] focus-visible:outline-[var(--focus-ring-color)]"
    >
      {!ready && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-24 w-24 animate-pulse rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.28)_0%,rgba(244,168,184,0.16)_55%,transparent_75%)] blur-md"
        />
      )}
      <canvas
        ref={canvasRef}
        id="hero-sculpture-canvas"
        className={`h-full w-full transition-opacity duration-500 ease-out ${
          ready ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
