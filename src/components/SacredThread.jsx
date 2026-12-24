import React, { useEffect, useRef, useState } from 'react';

// Continuous winding Nadachadi (sacred red-and-gold Gujarati thread) path in normalized 0..1000 x 0..1000 space
const THREAD_D = [
  'M 500 0',
  'C 500 55, 220 85, 220 145',
  'C 220 205, 790 225, 790 285',
  'C 790 345, 500 365, 500 420',
  'C 500 475, 190 500, 190 560',
  'C 190 620, 810 645, 810 705',
  'C 810 765, 250 795, 250 855',
  'C 250 915, 500 930, 500 970',
  'L 500 1000',
].join(' ');

const KNOT_STOPS = [0.0, 0.14, 0.28, 0.42, 0.56, 0.70, 0.85, 0.97];

export default function SacredThread({ progress }) {
  const pathRef = useRef(null);
  const [totalLen, setTotalLen] = useState(3200);
  const [tip, setTip] = useState({ x: 500, y: 0 });
  const [knots, setKnots] = useState([]);

  useEffect(() => {
    const p = pathRef.current;
    if (!p) return;
    const len = p.getTotalLength();
    setTotalLen(len);
    const pts = KNOT_STOPS.map((stop) => {
      const pt = p.getPointAtLength(len * stop);
      return { stop, x: pt.x, y: pt.y };
    });
    setKnots(pts);
  }, []);

  useEffect(() => {
    const p = pathRef.current;
    if (!p || !totalLen) return;
    const clamped = Math.max(0.002, Math.min(1, progress));
    const pt = p.getPointAtLength(totalLen * clamped);
    setTip({ x: pt.x, y: pt.y });
  }, [progress, totalLen]);

  const dashOffset = totalLen * (1 - Math.max(0.02, Math.min(1, progress)));

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
        className="w-full h-full block"
      >
        <defs>
          <linearGradient id="nadachadiRed" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d4af37" />
            <stop offset="18%" stopColor="#c41e3a" />
            <stop offset="50%" stopColor="#9e1427" />
            <stop offset="82%" stopColor="#c41e3a" />
            <stop offset="100%" stopColor="#f7e2a8" />
          </linearGradient>
          <filter id="threadGlow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Faint ghost guide path so users sense the continuous journey */}
        <path
          d={THREAD_D}
          fill="none"
          stroke="#d4af37"
          strokeWidth="2.5"
          strokeOpacity="0.2"
          strokeDasharray="6 10"
          vectorEffect="non-scaling-stroke"
        />

        {/* Soft glowing aura trail */}
        <path
          ref={pathRef}
          d={THREAD_D}
          fill="none"
          stroke="#f7e2a8"
          strokeWidth="8"
          strokeOpacity="0.28"
          strokeLinecap="round"
          strokeDasharray={totalLen}
          strokeDashoffset={dashOffset}
          vectorEffect="non-scaling-stroke"
        />

        {/* Primary crimson sacred Nadachadi strand */}
        <path
          d={THREAD_D}
          fill="none"
          stroke="url(#nadachadiRed)"
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeDasharray={totalLen}
          strokeDashoffset={dashOffset}
          vectorEffect="non-scaling-stroke"
        />

        {/* Braided gold silk thread intertwined over the crimson strand */}
        <path
          d={THREAD_D}
          fill="none"
          stroke="#f7e2a8"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={`${totalLen}`}
          strokeDashoffset={dashOffset}
          vectorEffect="non-scaling-stroke"
          style={{ opacity: 0.9 }}
        />

        {/* Blooming golden knots along the pulled path */}
        {knots.map((k, idx) => {
          const lit = progress >= k.stop - 0.015;
          return (
            <g
              key={idx}
              transform={`translate(${k.x} ${k.y})`}
              style={{
                opacity: lit ? 1 : 0.22,
                transition: 'opacity 0.5s ease',
              }}
            >
              {lit && (
                <circle r="13" fill="#f7e2a8" opacity="0.22" />
              )}
              <circle
                r={lit ? 5.5 : 3.5}
                fill={lit ? '#f7e2a8' : '#d4af37'}
                stroke="#8b1526"
                strokeWidth="1.6"
              />
            </g>
          );
        })}

        {/* Live traveling gold bead / diya tip leading the thread */}
        <g transform={`translate(${tip.x} ${tip.y})`} filter="url(#threadGlow)">
          <circle r="15" fill="#f7e2a8" opacity="0.35" />
          <circle r="8" fill="#d4af37" stroke="#fff8e6" strokeWidth="2.5" />
          <circle r="3" fill="#8b1526" />
        </g>
      </svg>
    </div>
  );
}
