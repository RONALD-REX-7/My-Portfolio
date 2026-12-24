import { useEffect, useRef } from 'react';

/**
 * Enhanced Idea 3D Background Canvas:
 * - Multi-layered tapered 3D silk ribbons (champagne gold, rose-gold, sapphire-ice) with specular crest highlights
 * - Asymmetric broken multi-plane orbital rings with fading comet satellites & micro-ticks
 * - Subtle drifting dust specks tying ribbons & orbits together
 * - Strictly behind all content (z-0, pointer-events: none), paused when tab hidden, disabled on reduced motion
 */
export function HybridBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let startTime = performance.now();
    let paused = false;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const dust = Array.from({ length: 28 }, (_, i) => ({
      bx: ((i * 73.1 + 11) % 100) / 100,
      by: ((i * 41.7 + 7) % 100) / 100,
      r: 1.1 + (i % 3) * 0.75,
      spd: 0.28 + (i % 5) * 0.08,
      ph: i * 0.9,
      tone: i % 3,
    }));

    const drawRibbon = (
      t: number,
      y0Ratio: number,
      y1Ratio: number,
      amp: number,
      freq: number,
      phase: number,
      maxThick: number,
      colors: [string, string, string],
      crestColor: string,
      scrollShift: number,
    ) => {
      const steps = 84;
      const topPts: Array<[number, number]> = [];
      const botPts: Array<[number, number]> = [];

      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = -60 + u * (width + 120);
        const baseY =
          height * (y0Ratio + (y1Ratio - y0Ratio) * u) +
          scrollShift +
          Math.sin(u * freq + t * 0.48 + phase) * amp +
          Math.cos(u * 1.9 - t * 0.34 + phase * 0.7) * (amp * 0.38);
        const twist = 0.22 + 0.78 * Math.sin(u * Math.PI);
        const thick = maxThick * twist * (0.62 + 0.38 * Math.sin(u * 5.2 - t * 0.55 + phase));
        topPts.push([x, baseY]);
        botPts.push([x, baseY + thick]);
      }

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(topPts[0][0], topPts[0][1]);
      for (let i = 1; i <= steps; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
      for (let i = steps; i >= 0; i--) ctx.lineTo(botPts[i][0], botPts[i][1]);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, height * y0Ratio, width, height * y1Ratio);
      grad.addColorStop(0, colors[0]);
      grad.addColorStop(0.5, colors[1]);
      grad.addColorStop(1, colors[2]);
      ctx.fillStyle = grad;
      ctx.fill();

      // Delicate specular highlight along ribbon crest
      ctx.beginPath();
      ctx.moveTo(topPts[0][0], topPts[0][1]);
      for (let i = 1; i <= steps; i++) ctx.lineTo(topPts[i][0], topPts[i][1]);
      ctx.strokeStyle = crestColor;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.restore();
    };

    const drawOrbital = (
      cx: number,
      cy: number,
      rx: number,
      ry: number,
      rot: number,
      t: number,
      segments: Array<[number, number]>,
      strokeCol: string,
      lw: number,
      comet?: { spd: number; ph: number; rgb: string },
      ticks = false,
    ) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rot);

      if (ticks) {
        for (let k = 0; k < 24; k++) {
          const a = (k / 24) * Math.PI * 2 + t * 0.08;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * (rx - 4), Math.sin(a) * (ry - 3));
          ctx.lineTo(Math.cos(a) * (rx + 4), Math.sin(a) * (ry + 3));
          ctx.strokeStyle = strokeCol;
          ctx.globalAlpha = k % 6 === 0 ? 0.55 : 0.22;
          ctx.lineWidth = k % 6 === 0 ? 1.4 : 0.8;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      for (let i = 0; i < segments.length; i++) {
        const [a0, a1] = segments[i];
        const drift = t * (0.18 + i * 0.04);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, a0 + drift, a1 + drift);
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = lw;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      if (comet) {
        const ang = t * comet.spd + comet.ph;
        for (let k = 1; k <= 12; k++) {
          const ta = ang - k * 0.045 * Math.sign(comet.spd);
          const alpha = Math.max(0, 0.42 - k * 0.034);
          ctx.beginPath();
          ctx.arc(Math.cos(ta) * rx, Math.sin(ta) * ry, Math.max(0.8, 3.6 - k * 0.24), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${comet.rgb},${alpha.toFixed(3)})`;
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * rx, Math.sin(ang) * ry, 3.8, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${comet.rgb},0.92)`;
        ctx.fill();
      }

      ctx.restore();
    };

    const draw = (now: number) => {
      if (paused) return;
      const t = (now - startTime) / 1000;
      const dark = document.documentElement.dataset.theme === 'dark';
      const scrollY = window.scrollY || 0;
      const scrollShift = Math.sin(scrollY * 0.0012) * 18;

      ctx.clearRect(0, 0, width, height);

      // 1. Multi-layer 3D twisted silk ribbons (strictly subtle behind content)
      if (dark) {
        drawRibbon(
          t, 0.14, 0.72, 54, 4.2, 0.2, 56,
          ['rgba(214,180,74,0.03)', 'rgba(253,224,71,0.18)', 'rgba(180,83,9,0.04)'],
          'rgba(253,230,138,0.28)',
          scrollShift,
        );
        drawRibbon(
          t, 0.80, 0.24, 62, 3.6, 2.1, 44,
          ['rgba(56,189,248,0.02)', 'rgba(56,189,248,0.14)', 'rgba(29,78,216,0.03)'],
          'rgba(125,211,252,0.22)',
          -scrollShift * 0.7,
        );
        drawRibbon(
          t, 0.56, 0.88, 36, 4.8, 4.0, 28,
          ['rgba(217,154,168,0.02)', 'rgba(217,154,168,0.13)', 'rgba(214,180,74,0.05)'],
          'rgba(251,207,232,0.18)',
          scrollShift * 0.4,
        );
      } else {
        drawRibbon(
          t, 0.14, 0.72, 54, 4.2, 0.2, 56,
          ['rgba(214,180,74,0.03)', 'rgba(214,180,74,0.18)', 'rgba(180,120,25,0.03)'],
          'rgba(214,180,74,0.34)',
          scrollShift,
        );
        drawRibbon(
          t, 0.80, 0.24, 62, 3.6, 2.1, 44,
          ['rgba(23,70,181,0.02)', 'rgba(56,189,248,0.12)', 'rgba(23,70,181,0.03)'],
          'rgba(23,70,181,0.18)',
          -scrollShift * 0.7,
        );
        drawRibbon(
          t, 0.56, 0.88, 36, 4.8, 4.0, 28,
          ['rgba(217,154,168,0.03)', 'rgba(217,154,168,0.16)', 'rgba(214,180,74,0.04)'],
          'rgba(190,115,134,0.22)',
          scrollShift * 0.4,
        );
      }

      // 2. Asymmetric multi-plane broken orbital rings + comet satellites
      const goldStroke = dark ? 'rgba(253,224,71,0.26)' : 'rgba(196,148,28,0.28)';
      const blueStroke = dark ? 'rgba(96,165,250,0.24)' : 'rgba(23,70,181,0.18)';
      const roseStroke = dark ? 'rgba(217,154,168,0.22)' : 'rgba(190,115,134,0.22)';

      drawOrbital(
        width * 0.88, height * 0.20, Math.min(260, width * 0.22), Math.min(104, height * 0.14),
        -0.38, t, [[0.1, 2.35], [3.2, 5.55]], goldStroke, 1.8,
        { spd: 0.45, ph: 0.4, rgb: dark ? '253,224,71' : '196,148,28' },
        true,
      );
      drawOrbital(
        width * 0.88, height * 0.20, Math.min(180, width * 0.15), Math.min(72, height * 0.10),
        0.52, -t * 0.85, [[0.5, 3.0], [4.0, 5.9]], blueStroke, 1.2,
      );
      drawOrbital(
        width * 0.10, height * 0.82, Math.min(290, width * 0.24), Math.min(118, height * 0.16),
        0.28, -t * 0.72, [[0.2, 2.5], [3.3, 5.7]], blueStroke, 1.6,
        { spd: -0.38, ph: 2.1, rgb: dark ? '125,211,252' : '23,70,181' },
      );
      drawOrbital(
        width * 0.10, height * 0.82, Math.min(210, width * 0.17), Math.min(82, height * 0.11),
        -0.46, t * 0.65, [[0.9, 3.4]], roseStroke, 1.3,
        { spd: 0.52, ph: 4.1, rgb: dark ? '251,207,232' : '190,115,134' },
      );

      // 3. Soft drifting dust specks
      for (let i = 0; i < dust.length; i++) {
        const d = dust[i];
        const px = d.bx * width + Math.sin(t * d.spd + d.ph) * 24;
        const py = d.by * height + Math.cos(t * d.spd * 0.75 + d.ph) * 20;
        const alpha = 0.22 + 0.18 * Math.sin(t * 1.1 + d.ph);
        ctx.beginPath();
        ctx.arc(px, py, d.r, 0, Math.PI * 2);
        ctx.fillStyle =
          d.tone === 0
            ? `rgba(${dark ? '253,224,71' : '196,148,28'},${alpha.toFixed(3)})`
            : d.tone === 1
              ? `rgba(${dark ? '125,211,252' : '23,70,181'},${(alpha * 0.85).toFixed(3)})`
              : `rgba(${dark ? '217,154,168' : '190,115,134'},${(alpha * 0.8).toFixed(3)})`;
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      paused = document.visibilityState !== 'visible';
      if (!paused) {
        startTime = performance.now();
        rafId = requestAnimationFrame(draw);
      } else {
        cancelAnimationFrame(rafId);
      }
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(draw);

    return () => {
      paused = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
