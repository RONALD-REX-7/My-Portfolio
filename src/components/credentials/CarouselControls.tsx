import { motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface CarouselControlsProps {
  activeIndex: number;
  total: number;
  activeTitle: string;
  isPaused: boolean;
  reducedMotion: boolean;
  onPrev: () => void;
  onNext: () => void;
  onTogglePause: () => void;
  onSelectIndex: (index: number) => void;
}

export function CarouselControls({
  activeIndex,
  total,
  activeTitle,
  isPaused,
  reducedMotion,
  onPrev,
  onNext,
  onTogglePause,
  onSelectIndex,
}: CarouselControlsProps) {
  return (
    <div className="mt-6 flex flex-col gap-4 border-t border-[var(--silver)] pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <motion.button
          type="button"
          onClick={onPrev}
          aria-label="Previous certificate"
          whileHover={{ scale: 1.04, x: -1 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="animate-btn-shimmer inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--blue-accent)] hover:text-[var(--blue-accent)]"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Previous</span>
        </motion.button>

        <motion.button
          type="button"
          onClick={onNext}
          aria-label="Next certificate"
          whileHover={{ scale: 1.04, x: 1 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          className="animate-btn-shimmer inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)] hover:border-[var(--blue-accent)] hover:text-[var(--blue-accent)]"
        >
          <span>Next</span>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </motion.button>

        <motion.button
          type="button"
          onClick={onTogglePause}
          disabled={reducedMotion}
          aria-pressed={isPaused}
          whileHover={reducedMotion ? undefined : { scale: 1.04 }}
          whileTap={reducedMotion ? undefined : { scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 420, damping: 24 }}
          aria-label={
            reducedMotion
              ? 'Reduced motion active - automatic rotation disabled'
              : isPaused
                ? 'Resume automatic rotation'
                : 'Pause automatic rotation'
          }
          className="animate-btn-shimmer inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--silver)] bg-[var(--bg-surface-elevated)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-secondary)] hover:border-[var(--blue-accent)] hover:text-[var(--ink-primary)] disabled:cursor-not-allowed disabled:opacity-55"
        >
          {isPaused || reducedMotion ? (
            <>
              <Play className="h-3 w-3" aria-hidden="true" />
              <span>{reducedMotion ? 'Reduced Motion' : 'Resume'}</span>
            </>
          ) : (
            <>
              <Pause className="h-3 w-3" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </motion.button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-0.5" role="group" aria-label="Select certificate slide">
          {Array.from({ length: total }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectIndex(idx)}
              aria-label={`Show certificate ${idx + 1} of ${total}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className="group inline-flex h-7 min-w-7 items-center justify-center rounded-full px-1 transition-colors"
            >
              <span
                aria-hidden="true"
                className={`block h-2.5 rounded-full transition-all duration-300 ${
                  idx === activeIndex
                    ? 'w-6 bg-[var(--navy-surface)] shadow-[var(--glow-silver)]'
                    : 'w-2.5 bg-[var(--border-strong)]/60 group-hover:bg-[var(--blue-accent)]'
                }`}
              />
            </button>
          ))}
        </div>

        <p className="text-xs text-[var(--ink-secondary)]" aria-live="polite">
          <span className="font-semibold text-[var(--ink-primary)]">
            {activeIndex + 1} / {total}
          </span>{' '}
          · {activeTitle}
        </p>
      </div>
    </div>
  );
}
