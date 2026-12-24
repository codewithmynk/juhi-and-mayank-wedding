import { useEffect, useRef, useState } from 'react';

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const seg = (p, start, end) => clamp((p - start) / (end - start || 0.0001));

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/**
 * Smoothly tracks scroll progress (0 -> 1) within a container element
 * using a damped requestAnimationFrame loop (Bythread-style silk feel).
 */
export function useSmoothContainerProgress(containerRef, active = true) {
  const [state, setState] = useState({ progress: 0, scrollY: 0, maxScroll: 1 });
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const computeTarget = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = Math.max(1, el.offsetHeight - vh);
      const passed = clamp(-rect.top, 0, total);
      targetRef.current = passed / total;
      if (prefersReduced) {
        currentRef.current = targetRef.current;
        setState({ progress: currentRef.current, scrollY: window.scrollY, maxScroll: total });
      }
    };

    const tick = () => {
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) > 0.00035) {
        currentRef.current += diff * 0.11;
        const el = containerRef.current;
        const vh = window.innerHeight || 1;
        const total = el ? Math.max(1, el.offsetHeight - vh) : 1;
        setState({
          progress: clamp(currentRef.current),
          scrollY: window.scrollY,
          maxScroll: total,
        });
      }
      rafRef.current = window.requestAnimationFrame(tick);
    };

    computeTarget();
    currentRef.current = targetRef.current;
    const el = containerRef.current;
    const vh = window.innerHeight || 1;
    setState({
      progress: currentRef.current,
      scrollY: window.scrollY,
      maxScroll: el ? Math.max(1, el.offsetHeight - vh) : 1,
    });

    window.addEventListener('scroll', computeTarget, { passive: true });
    window.addEventListener('resize', computeTarget, { passive: true });
    if (!prefersReduced) {
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      window.removeEventListener('scroll', computeTarget);
      window.removeEventListener('resize', computeTarget);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef, active]);

  return state;
}

/**
 * Returns smoothed local progress (0 -> 1) as a section travels through the viewport.
 */
export function elementViewportProgress(el, startRatio = 0.92, endRatio = 0.35) {
  if (!el || typeof window === 'undefined') return 0;
  const rect = el.getBoundingClientRect();
  const vh = window.innerHeight || 1;
  const startPx = vh * startRatio;
  const endPx = vh * endRatio;
  return clamp((startPx - rect.top) / (startPx - endPx || 1));
}
