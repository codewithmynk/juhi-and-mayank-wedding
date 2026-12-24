import { useEffect, useRef } from 'react';

/**
 * Production delta-time requestAnimationFrame hook.
 * - Clamps dt to <= 0.05s so tab switching never teleports physics.
 * - Uses a ref for callback so restarting/updating props never resets the loop.
 */
export function useGameLoop(callback, active) {
  const cbRef = useRef(callback);

  useEffect(() => {
    cbRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!active) return undefined;
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      cbRef.current(dt, now / 1000);
      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafId);
  }, [active]);
}
