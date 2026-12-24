import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';

const KNOT_FRACTIONS = [0.06, 0.19, 0.34, 0.49, 0.64, 0.79, 0.94];

/**
 * Generates a graceful, true-pixel-scale SVG ribbon path weaving through the container.
 * 1 SVG unit === 1 CSS pixel -> ZERO circle stretching, ZERO dashoffset mismatch!
 */
function buildThreadPath(w, h) {
  const cx = w * 0.5;
  const amp = Math.min(w * 0.36, 260);
  const segs = 7;
  const stepY = h / segs;

  let d = `M ${cx.toFixed(1)} 0`;
  for (let i = 0; i < segs; i++) {
    const y0 = i * stepY;
    const y1 = (i + 1) * stepY;
    const dir = i % 2 === 0 ? -1 : 1;
    const xTarget = i === segs - 1 ? cx : cx + dir * amp;
    const cp1x = i === 0 ? cx : cx - dir * amp * 0.85;
    const cp2x = i === segs - 1 ? cx : xTarget;
    d += ` C ${cp1x.toFixed(1)} ${(y0 + stepY * 0.36).toFixed(1)}, ${cp2x.toFixed(1)} ${(y1 - stepY * 0.36).toFixed(1)}, ${xTarget.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d;
}

/**
 * Pixel-exact, zero-React-render sacred Nadachadi silk thread.
 * Parent calls `threadRef.current.setProgress(p)` directly from the RAF loop!
 */
const SacredThread = React.forwardRef(function SacredThread({ hostRef }, ref) {
  const [size, setSize] = useState({ w: 400, h: 3200 });
  const [knots, setKnots] = useState([]);

  const mainPathRef = useRef(null);
  const auraPathRef = useRef(null);
  const goldPathRef = useRef(null);
  const tipRef = useRef(null);
  const knotRefs = useRef([]);
  const lenRef = useRef(3200);
  const lastPRef = useRef(0);

  // Measure real pixel dimensions with ResizeObserver
  useEffect(() => {
    const host = hostRef?.current;
    if (!host) return undefined;

    const measure = () => {
      const w = Math.max(280, Math.round(host.clientWidth));
      const h = Math.max(1200, Math.round(host.scrollHeight));
      setSize((prev) => (prev.w === w && Math.abs(prev.h - h) < 8 ? prev : { w, h }));
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(host);
    return () => ro.disconnect();
  }, [hostRef]);

  const d = buildThreadPath(size.w, size.h);

  // Compute exact path length & knot positions once path updates
  useEffect(() => {
    const path = mainPathRef.current;
    if (!path) return;
    const len = path.getTotalLength();
    lenRef.current = len;

    [mainPathRef.current, auraPathRef.current, goldPathRef.current].forEach((el) => {
      if (!el) return;
      el.style.strokeDasharray = `${len}`;
    });

    setKnots(
      KNOT_FRACTIONS.map((f) => {
        const pt = path.getPointAtLength(len * f);
        return { f, x: pt.x, y: pt.y };
      })
    );

    // Re-apply last progress cleanly
    const p = Math.max(0.015, Math.min(1, lastPRef.current));
    const offset = len * (1 - p);
    [mainPathRef.current, auraPathRef.current, goldPathRef.current].forEach((el) => {
      if (el) el.style.strokeDashoffset = `${offset}`;
    });
    if (tipRef.current) {
      const pt = path.getPointAtLength(len * p);
      tipRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
    }
  }, [d]);

  // Direct DOM imperative update -> LOCKED 60-120fps, ZERO React re-renders!
  useImperativeHandle(ref, () => ({
    setProgress(rawP) {
      const p = Math.max(0.015, Math.min(1, rawP));
      lastPRef.current = p;
      const len = lenRef.current;
      const offset = len * (1 - p);

      if (mainPathRef.current) mainPathRef.current.style.strokeDashoffset = `${offset}`;
      if (auraPathRef.current) auraPathRef.current.style.strokeDashoffset = `${offset}`;
      if (goldPathRef.current) goldPathRef.current.style.strokeDashoffset = `${offset}`;

      const path = mainPathRef.current;
      if (path && tipRef.current) {
        const pt = path.getPointAtLength(len * p);
        tipRef.current.setAttribute('transform', `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
      }

      knotRefs.current.forEach((node, idx) => {
        if (!node) return;
        const lit = p >= KNOT_FRACTIONS[idx] - 0.015;
        node.style.opacity = lit ? '1' : '0.22';
        node.style.transform = lit ? 'scale(1)' : 'scale(0.65)';
      });
    },
  }));

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        width={size.w}
        height={size.h}
        viewBox={`0 0 ${size.w} ${size.h}`}
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id="nadachadiSilk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4af37" />
            <stop offset="16%" stopColor="#b91c34" />
            <stop offset="50%" stopColor="#8b1526" />
            <stop offset="84%" stopColor="#b91c34" />
            <stop offset="100%" stopColor="#d4af37" />
          </linearGradient>
        </defs>

        {/* Faint stitched guide line */}
        <path
          d={d}
          fill="none"
          stroke="#d4af37"
          strokeWidth="2"
          strokeOpacity="0.22"
          strokeDasharray="6 10"
          strokeLinecap="round"
        />

        {/* Soft warm silk aura */}
        <path
          ref={auraPathRef}
          d={d}
          fill="none"
          stroke="#f7e2a8"
          strokeWidth="12"
          strokeOpacity="0.32"
          strokeLinecap="round"
        />

        {/* Main crimson Nadachadi strand */}
        <path
          ref={mainPathRef}
          d={d}
          fill="none"
          stroke="url(#nadachadiSilk)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Spun gold filament inside */}
        <path
          ref={goldPathRef}
          d={d}
          fill="none"
          stroke="#f7e2a8"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeOpacity="0.9"
        />

        {/* True-round golden knots along the path */}
        {knots.map((k, idx) => (
          <g key={idx} transform={`translate(${k.x.toFixed(1)} ${k.y.toFixed(1)})`}>
            <g
              ref={(el) => {
                knotRefs.current[idx] = el;
              }}
              style={{
                opacity: 0.22,
                transform: 'scale(0.65)',
                transformOrigin: '0 0',
                transition: 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.22,1,0.36,1)',
              }}
            >
              <circle r="13" fill="#f7e2a8" opacity="0.28" />
              <circle r="6" fill="#d4af37" stroke="#8b1526" strokeWidth="2" />
              <circle r="2" fill="#fff8e6" />
            </g>
          </g>
        ))}

        {/* Live traveling golden bead at exact tip of thread */}
        <g ref={tipRef} transform={`translate(${size.w / 2} 0)`}>
          <circle r="16" fill="#f7e2a8" opacity="0.32" />
          <circle r="8" fill="#d4af37" stroke="#fff8e6" strokeWidth="2.5" />
          <circle r="3" fill="#8b1526" />
        </g>
      </svg>
    </div>
  );
});

export default SacredThread;
