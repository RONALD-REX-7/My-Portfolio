import { Suspense, lazy, useEffect, useState } from 'react';

const EngineeringLatticeCanvas = lazy(() => import('./EngineeringLatticeCanvas'));

function EngineeringFallbackSvg() {
  return (
    <svg
      viewBox="0 0 400 320"
      className="h-full w-full"
      role="img"
      aria-label="Connected engineering systems, cloud IoT, and edge AI signal architecture diagram"
    >
      <defs>
        <pattern id="drafting-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#0F1B33" opacity="0.16" />
        </pattern>
      </defs>
      <rect width="400" height="320" rx="12" fill="#ECEEF2" />
      <rect width="400" height="320" rx="12" fill="url(#drafting-grid)" />

      {/* Concentric telemetry rings */}
      <circle cx="200" cy="152" r="102" fill="none" stroke="#B25D3D" strokeWidth="1.25" strokeDasharray="5 5" opacity="0.85" />
      <circle cx="200" cy="152" r="68" fill="none" stroke="#1E4E8C" strokeWidth="1.25" opacity="0.55" />

      {/* Signal lattice */}
      <polygon
        points="200,56 284,104 284,200 200,248 116,200 116,104"
        fill="#E4EEF8"
        fillOpacity="0.55"
        stroke="#0F1B33"
        strokeWidth="1.5"
      />
      <polygon points="200,88 254,152 200,216 146,152" fill="none" stroke="#1E4E8C" strokeWidth="1.6" />
      <line x1="116" y1="104" x2="284" y2="200" stroke="#0F1B33" strokeOpacity="0.24" strokeWidth="1" />
      <line x1="284" y1="104" x2="116" y2="200" stroke="#0F1B33" strokeOpacity="0.24" strokeWidth="1" />

      {/* Core & domain nodes */}
      <circle cx="200" cy="152" r="7" fill="#0F1B33" />
      <circle cx="200" cy="56" r="4.5" fill="#B25D3D" />
      <circle cx="284" cy="104" r="4.5" fill="#1E4E8C" />
      <circle cx="116" cy="200" r="4.5" fill="#1E4E8C" />
    </svg>
  );
}

export function EngineeringHeroVisual() {
  const [useWebGL, setUseWebGL] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const wideViewport = window.matchMedia('(min-width: 768px)').matches;
    if (reducedMotion || !wideViewport) return;

    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (gl) setUseWebGL(true);
    } catch {
      setUseWebGL(false);
    }
  }, []);

  return (
    <figure className="relative overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] shadow-[var(--shadow-sm)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5 font-mono text-[11px] text-[var(--ink-secondary)]">
        <span className="inline-flex items-center gap-2 font-medium text-[var(--ink-primary)]">
          <span className="h-2 w-2 rounded-full bg-[var(--blue-accent)]" aria-hidden="true" />
          {useWebGL ? 'Connected Systems Lattice · WebGL' : 'Connected Systems Schematic · SVG'}
        </span>
        <span className="text-[var(--copper-ink)]">MCU → IoT → Edge</span>
      </div>

      <div className="relative aspect-[5/4] w-full bg-[var(--bg-surface)]">
        {useWebGL ? (
          <Suspense fallback={<EngineeringFallbackSvg />}>
            <EngineeringLatticeCanvas />
          </Suspense>
        ) : (
          <EngineeringFallbackSvg />
        )}
      </div>

      <figcaption className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] font-mono text-[11px]">
        <div className="px-3 py-2.5">
          <p className="font-semibold text-[var(--ink-primary)]">01 · Silicon</p>
          <p className="mt-0.5 text-[var(--ink-muted)]">ATmega / ESP32-S3</p>
        </div>
        <div className="px-3 py-2.5">
          <p className="font-semibold text-[var(--ink-primary)]">02 · Cloud/IoT</p>
          <p className="mt-0.5 text-[var(--ink-muted)]">AWS &amp; LoRa Links</p>
        </div>
        <div className="px-3 py-2.5">
          <p className="font-semibold text-[var(--ink-primary)]">03 · Edge AI</p>
          <p className="mt-0.5 text-[var(--ink-muted)]">EWMA / TinyML</p>
        </div>
      </figcaption>
    </figure>
  );
}
