import { useEffect, useRef } from 'react';

interface EngineeringCanvasStageProps {
  ariaLabel: string;
  drawFrame: (ctx: CanvasRenderingContext2D, width: number, height: number, timeSec: number) => void;
  className?: string;
}

/**
 * Reusable HTML5 Canvas 2D engineering graphics stage:
 * - Caps DPR at 2 for consumer hardware efficiency
 * - Pauses animation loop when offscreen (IntersectionObserver)
 * - Renders a single static frame (including on resize) when prefers-reduced-motion is active
 */
export function EngineeringCanvasStage({
  ariaLabel,
  drawFrame,
  className = '',
}: EngineeringCanvasStageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isVisibleRef = useRef(false);
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = motionQuery.matches;
    let rafId = 0;

    if (startTimeRef.current === null) {
      startTimeRef.current = performance.now();
    }

    const getElapsedSec = (now = performance.now()) => {
      if (reducedMotion || startTimeRef.current === null) return 0;
      return (now - startTimeRef.current) / 1000;
    };

    const drawOnce = (now = performance.now()) => {
      const rect = canvas.getBoundingClientRect();
      drawFrame(ctx, rect.width, rect.height, getElapsedSec(now));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawOnce();
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const render = (now: number) => {
      rafId = 0;
      drawOnce(now);
      if (!reducedMotion && isVisibleRef.current) {
        rafId = requestAnimationFrame(render);
      }
    };

    const startLoop = () => {
      if (rafId === 0 && !reducedMotion && isVisibleRef.current) {
        rafId = requestAnimationFrame(render);
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = Boolean(entry?.isIntersecting);
        if (isVisibleRef.current && !reducedMotion) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(canvas);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      reducedMotion = event.matches;
      if (reducedMotion) {
        stopLoop();
        drawOnce();
      } else if (isVisibleRef.current) {
        startLoop();
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [drawFrame]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label={ariaLabel}
      className={`block h-full w-full ${className}`}
    />
  );
}
