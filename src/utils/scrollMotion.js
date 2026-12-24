import { useEffect } from 'react';

export const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));

export const seg = (p, start, end) => clamp((p - start) / (end - start || 0.0001));

export const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t), 3);

export const easeInOutCubic = (t) => {
  const x = clamp(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/**
 * Single centralized 60fps scroll engine (zero React re-renders during scroll!).
 *
 * For every element inside `containerRef`:
 *  - On the container itself: writes `--p` (0 -> 1 overall scroll progress)
 *  - On any element with `[data-scroll-item]`: computes real viewport arrival progress
 *    (0 when entering bottom of viewport -> 1 when centered comfortably on screen)
 *    and writes `--sp` (0 -> 1) and `--sp-inv` (1 -> 0) directly via inline CSS vars.
 *  - On any element with `[data-scroll-sticky]`: writes `--hp` (0 -> 1) across its pinned range.
 *  - Calls optional `onProgress(smoothP)` callback inside RAF so SVG paths & beads move
 *    at locked 60-120fps without triggering React renders!
 */
export function useScrollChoreography(containerRef, onProgress, active = true) {
  useEffect(() => {
    if (!active) return undefined;
    const container = containerRef.current;
    if (!container) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let running = true;
    const itemCurrent = new WeakMap();
    let smoothGlobal = 0;
    let smoothHero = 0;

    const applyAll = (instant = false) => {
      const vh = window.innerHeight || 1;
      const cRect = container.getBoundingClientRect();
      const total = Math.max(1, container.offsetHeight - vh);
      const targetGlobal = clamp(-cRect.top / total);

      if (instant || prefersReduced) smoothGlobal = targetGlobal;
      else smoothGlobal += (targetGlobal - smoothGlobal) * 0.14;

      if (Math.abs(targetGlobal - smoothGlobal) < 0.0005) smoothGlobal = targetGlobal;
      container.style.setProperty('--p', smoothGlobal.toFixed(4));
      if (onProgress) onProgress(smoothGlobal);

      // Pinned hero curtain progress
      const heroEl = container.querySelector('[data-scroll-sticky]');
      if (heroEl) {
        const hRect = heroEl.getBoundingClientRect();
        const hTotal = Math.max(1, heroEl.offsetHeight - vh);
        const targetHero = clamp(-hRect.top / hTotal);
        if (instant || prefersReduced) smoothHero = targetHero;
        else smoothHero += (targetHero - smoothHero) * 0.16;
        if (Math.abs(targetHero - smoothHero) < 0.0005) smoothHero = targetHero;
        heroEl.style.setProperty('--hp', smoothHero.toFixed(4));
      }

      // Per-element exact viewport progress (works identically on EVERY screen height!)
      const items = container.querySelectorAll('[data-scroll-item]');
      let needsMore = Math.abs(targetGlobal - smoothGlobal) > 0.0006;

      items.forEach((el) => {
        const r = el.getBoundingClientRect();
        // Start animating when top hits 96% of viewport, reach crisp 1.0 when top hits 56% of viewport
        const startY = vh * 0.96;
        const endY = vh * 0.54;
        const raw = clamp((startY - r.top) / (startY - endY || 1));
        const eased = easeOutCubic(raw);

        const prev = itemCurrent.has(el) ? itemCurrent.get(el) : instant ? eased : 0;
        const next = instant || prefersReduced ? eased : prev + (eased - prev) * 0.18;
        const finalVal = Math.abs(eased - next) < 0.001 ? eased : next;
        itemCurrent.set(el, finalVal);

        el.style.setProperty('--sp', finalVal.toFixed(4));
        el.style.setProperty('--sp-inv', (1 - finalVal).toFixed(4));

        if (Math.abs(eased - finalVal) > 0.001) needsMore = true;
      });

      return needsMore;
    };

    const scheduleTick = () => {
      if (rafId || !running) return;
      rafId = window.requestAnimationFrame(loop);
    };

    const loop = () => {
      rafId = 0;
      if (!running) return;
      const keepGoing = applyAll(false);
      if (keepGoing) {
        rafId = window.requestAnimationFrame(loop);
      }
    };

    // Initial instant snap so above-the-fold hero is crisp on frame 1!
    applyAll(true);

    window.addEventListener('scroll', scheduleTick, { passive: true });
    window.addEventListener('resize', scheduleTick, { passive: true });

    // Recompute if container height changes (images load, filter changes)
    let ro = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(scheduleTick);
      ro.observe(container);
    }

    return () => {
      running = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleTick);
      window.removeEventListener('resize', scheduleTick);
      if (ro) ro.disconnect();
    };
  }, [containerRef, onProgress, active]);
}
