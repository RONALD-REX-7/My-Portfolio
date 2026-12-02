import { useEffect, useRef } from 'react';
import { mountTelemetryCore } from '../lib/webglTelemetryEngine';

/** Zero-dependency WebGL2 React adapter preserved for backwards compatibility. */
export default function EngineeringLatticeCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const handle = mountTelemetryCore(container);
    return () => handle?.destroy();
  }, []);

  return (
    <div
      ref={containerRef}
      className="h-full w-full"
      role="img"
      aria-label="Interactive WebGL2 connected engineering telemetry core"
    />
  );
}
