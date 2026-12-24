import React, { useEffect, useRef } from 'react';

const PETAL_COLORS = [
  { fill: '#b91c3a', edge: '#7a0f24' },
  { fill: '#d64561', edge: '#961e38' },
  { fill: '#e5798c', edge: '#b53f57' },
  { fill: '#f3b7c2', edge: '#c96f80' },
  { fill: '#a61c30', edge: '#660c1b' },
];

function createPetal(w, h, startTop = false) {
  const palette = PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)];
  const size = 5 + Math.random() * 7.5;
  return {
    x: Math.random() * w,
    y: startTop ? -18 - Math.random() * 40 : Math.random() * h,
    size,
    vy: 24 + Math.random() * 30, // gentle snowfall speed (px/sec)
    vx: -10 + Math.random() * 20,
    swayAmp: 16 + Math.random() * 24,
    swayFreq: 0.7 + Math.random() * 0.9,
    swayPhase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: -1.1 + Math.random() * 2.2,
    flipPhase: Math.random() * Math.PI * 2,
    flipFreq: 1.2 + Math.random() * 1.4,
    alpha: 0.58 + Math.random() * 0.34,
    fill: palette.fill,
    edge: palette.edge,
  };
}

/**
 * Silky 60fps HiDPI canvas snowfall of tumbling Gujarati rose petals.
 * - Gentle breeze drift that subtly reacts to scroll velocity
 * - Realistic 3D cosine flip + curved rose-petal silhouette
 * - Zero React re-renders, pointer-events: none, respects prefers-reduced-motion
 */
export default function RosePetalFall({ active = true, density = 'normal' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let w = window.innerWidth || 390;
    let h = window.innerHeight || 844;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      w = window.innerWidth || 390;
      h = window.innerHeight || 844;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const baseCount = density === 'light' ? 16 : w < 640 ? 24 : 36;
    const petals = Array.from({ length: baseCount }, () => createPetal(w, h, false));

    let lastScrollY = window.scrollY || 0;
    let scrollWind = 0;

    const onScroll = () => {
      const sy = window.scrollY || 0;
      const dy = sy - lastScrollY;
      lastScrollY = sy;
      scrollWind = Math.max(-45, Math.min(45, scrollWind + dy * 0.14));
    };

    let rafId = 0;
    let last = performance.now();

    const drawPetal = (p, t) => {
      const flip = Math.cos(t * p.flipFreq + p.flipPhase);
      const scaleX = 0.25 + Math.abs(flip) * 0.75;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(scaleX, 1);
      ctx.globalAlpha = p.alpha;

      const s = p.size;
      ctx.beginPath();
      // Organic curved rose petal shape (heart-tipped leaf)
      ctx.moveTo(0, -s);
      ctx.bezierCurveTo(s * 0.95, -s * 0.85, s * 1.15, s * 0.35, 0, s);
      ctx.bezierCurveTo(-s * 1.15, s * 0.35, -s * 0.95, -s * 0.85, 0, -s);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, -s, 0, s);
      grad.addColorStop(0, p.fill);
      grad.addColorStop(1, p.edge);
      ctx.fillStyle = grad;
      ctx.fill();

      // Delicate translucent petal highlight vein
      ctx.strokeStyle = 'rgba(255, 240, 244, 0.35)';
      ctx.lineWidth = 0.6;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.6);
      ctx.quadraticCurveTo(s * 0.12, 0, 0, s * 0.75);
      ctx.stroke();

      ctx.restore();
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const t = now / 1000;

      ctx.clearRect(0, 0, w, h);
      scrollWind *= 0.93;

      for (let i = 0; i < petals.length; i++) {
        const p = petals[i];
        p.y += p.vy * dt + Math.max(0, -scrollWind * 0.12) * dt;
        p.x += (p.vx + Math.sin(t * p.swayFreq + p.swayPhase) * p.swayAmp + scrollWind * 0.35) * dt;
        p.rot += p.rotSpeed * dt;

        // Respawn smoothly at top or wrap sides
        if (p.y > h + 24) {
          petals[i] = createPetal(w, h, true);
        } else if (p.x < -30) {
          p.x = w + 24;
        } else if (p.x > w + 30) {
          p.x = -24;
        }

        drawPetal(petals[i], t);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [active, density]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-20 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
