import { useCallback, useRef } from 'react';
import { EngineeringCanvasStage } from './ui/EngineeringCanvasStage';

export function SignalTelemetryCanvas() {
  const probeRef = useRef<{ xRatio: number | null }>({ xRatio: null });

  const drawFrame = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number, timeSec: number) => {
      ctx.clearRect(0, 0, width, height);

      // Calibrated drafting grid lines
      ctx.strokeStyle = 'rgba(15, 27, 51, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 24; x < width; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 20; y < height; y += 28) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      const midY = height * 0.54;
      const sampleSignal = (x: number) => {
        const phase = x * 0.032 - timeSec * 1.6;
        return midY + Math.sin(phase) * 18 + Math.cos(phase * 0.45) * 8;
      };

      // Primary continuous sensor wave (Blueprint Cobalt)
      ctx.beginPath();
      ctx.strokeStyle = '#1E4E8C';
      ctx.lineWidth = 2;
      for (let x = 0; x <= width; x += 3) {
        const y = sampleSignal(x);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary digital threshold envelope line (Copper Ink)
      ctx.beginPath();
      ctx.strokeStyle = '#7C321A';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      for (let x = 0; x <= width; x += 4) {
        const y = midY - 22 + Math.sin(x * 0.015 - timeSec * 0.8) * 5;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Interactive pointer caliper probe line + node marker
      const ratio = probeRef.current.xRatio;
      if (ratio !== null && ratio >= 0 && ratio <= 1) {
        const px = ratio * width;
        const py = sampleSignal(px);

        ctx.beginPath();
        ctx.strokeStyle = 'rgba(178, 93, 61, 0.65)';
        ctx.lineWidth = 1;
        ctx.moveTo(px, 0);
        ctx.lineTo(px, height);
        ctx.stroke();

        ctx.beginPath();
        ctx.fillStyle = '#B25D3D';
        ctx.arc(px, py, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    [],
  );

  return (
    <div
      data-cursor-label="Probe"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width > 0) {
          probeRef.current.xRatio = (e.clientX - rect.left) / rect.width;
        }
      }}
      onPointerLeave={() => {
        probeRef.current.xRatio = null;
      }}
      className="h-32 w-full overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <EngineeringCanvasStage
        ariaLabel="Animated dual-channel telemetry and threshold waveform graphic"
        drawFrame={drawFrame}
      />
    </div>
  );
}
