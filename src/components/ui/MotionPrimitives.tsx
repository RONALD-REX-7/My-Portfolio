import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

interface ScrollParallaxProps {
  children: ReactNode;
  offset?: number;
  className?: string;
}

/** Scroll-driven subtle parallax container; automatically flattens under prefers-reduced-motion without SSR hydration mismatch. */
export function ScrollParallax({ children, offset = 24, className = '' }: ScrollParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const shouldReduce = useReducedMotion();

  useEffect(() => {
    setMounted(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <MotionConfig reducedMotion="user">
      <div ref={ref} className={className}>
        <motion.div style={mounted && !shouldReduce ? { y } : undefined}>{children}</motion.div>
      </div>
    </MotionConfig>
  );
}

interface InteractiveSurfaceProps {
  children: ReactNode;
  className?: string;
}

/** Tactile hover/press surface wrapper respecting reduced-motion preferences. */
export function InteractiveSurface({ children, className = '' }: InteractiveSurfaceProps) {
  const shouldReduce = useReducedMotion();

  return (
    <MotionConfig reducedMotion="user">
      <motion.div
        whileHover={shouldReduce ? undefined : { y: -2 }}
        whileTap={shouldReduce ? undefined : { scale: 0.99 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className={className}
      >
        {children}
      </motion.div>
    </MotionConfig>
  );
}
