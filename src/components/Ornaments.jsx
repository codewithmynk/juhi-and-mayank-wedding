import React from 'react';

export function GalgotaIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="14" fill="#e87a14" />
      <circle cx="20" cy="20" r="10.5" fill="#f7a01d" />
      <circle cx="20" cy="20" r="6.5" fill="#ffc940" />
      <circle cx="20" cy="20" r="3" fill="#d4550a" />
    </svg>
  );
}

export function AsopalavIcon() {
  return (
    <svg viewBox="0 0 36 56" aria-hidden="true">
      <path
        d="M18 2 C30 16 30 38 18 54 C6 38 6 16 18 2Z"
        fill="#2d6a36"
        stroke="#1b4721"
        strokeWidth="1.2"
      />
      <path
        d="M18 6 V50 M18 18 l-7 -5 M18 18 l7 -5 M18 29 l-8 -5 M18 29 l8 -5 M18 40 l-6 -4 M18 40 l6 -4"
        stroke="#85bd7a"
        strokeWidth="1"
        fill="none"
        opacity="0.8"
      />
    </svg>
  );
}

export function Toran() {
  const positions = [];
  for (let x = 48; x < 1440; x += 96) positions.push(x);

  return (
    <div className="toran" aria-hidden="true">
      <svg viewBox="0 0 1440 84" preserveAspectRatio="xMidYMin slice">
        <path
          d="M0 18 Q48 28 96 20 T192 20 T288 20 T384 20 T480 20 T576 20 T672 20 T768 20 T864 20 T960 20 T1056 20 T1152 20 T1248 20 T1344 20 T1440 20"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2.2"
        />
        {positions.map((x) => {
          const delay = (x % 5) * -0.45;
          return (
            <g key={x} transform={`translate(${x} 20)`}>
              <g className="sway" style={{ animationDelay: `${delay}s` }}>
                <path
                  d="M0 4 C13 18 13 42 0 58 C-13 42 -13 18 0 4Z"
                  fill="#2d6a36"
                  stroke="#1b4721"
                  strokeWidth="1.2"
                />
                <path
                  d="M0 8 V52 M0 22 l-6 -5 M0 22 l6 -5 M0 35 l-6 -5 M0 35 l6 -5"
                  stroke="#8ec782"
                  strokeWidth="1"
                  fill="none"
                  opacity="0.8"
                />
              </g>
              <circle cx="0" cy="2" r="9.5" fill="#e87a14" />
              <circle cx="0" cy="2" r="6.5" fill="#f7a01d" />
              <circle cx="0" cy="2" r="3" fill="#ffd257" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function FloralFloat() {
  const pts = [
    { l: '4%', t: '14%', kind: 'gal', d: '0s' },
    { l: '90%', t: '18%', kind: 'leaf', d: '-1.8s' },
    { l: '6%', t: '76%', kind: 'leaf', d: '-3.2s' },
    { l: '89%', t: '78%', kind: 'gal', d: '-2.1s' },
  ];
  return (
    <div className="floral-float" aria-hidden="true">
      {pts.map((p, i) => (
        <div
          key={i}
          className={`fl-item ${p.kind === 'leaf' ? 'leaf' : ''}`}
          style={{ left: p.l, top: p.t, animationDelay: p.d }}
        >
          {p.kind === 'leaf' ? <AsopalavIcon /> : <GalgotaIcon />}
        </div>
      ))}
    </div>
  );
}

export function Divider({ className = '' }) {
  return (
    <svg
      className={`block mx-auto ${className}`}
      viewBox="0 0 160 24"
      width="160"
      height="24"
      aria-hidden="true"
    >
      <line x1="0" y1="12" x2="62" y2="12" stroke="currentColor" strokeOpacity="0.55" />
      <line x1="98" y1="12" x2="160" y2="12" stroke="currentColor" strokeOpacity="0.55" />
      <circle cx="80" cy="12" r="4.5" fill="currentColor" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * Math.PI) / 4;
        return (
          <line
            key={i}
            x1={80 + 7 * Math.cos(a)}
            y1={12 + 7 * Math.sin(a)}
            x2={80 + 10 * Math.cos(a)}
            y2={12 + 10 * Math.sin(a)}
            stroke="currentColor"
            strokeLinecap="round"
          />
        );
      })}
    </svg>
  );
}

export function JaliPattern({ id }) {
  return (
    <svg className="gate-jali" aria-hidden="true">
      <defs>
        <pattern id={id} width="64" height="64" patternUnits="userSpaceOnUse">
          <path d="M32 0 L64 32 L32 64 L0 32 Z" fill="none" stroke="#f5dec0" strokeWidth="1" />
          <circle cx="32" cy="32" r="11" fill="none" stroke="#f5dec0" strokeWidth="0.9" />
          <path
            d="M32 21 C38 27 38 37 32 43 C26 37 26 27 32 21Z"
            fill="none"
            stroke="#f0c7ce"
            strokeWidth="0.8"
          />
          <circle cx="32" cy="32" r="2.2" fill="#f5dec0" />
          <path
            d="M0 0 Q16 16 32 0 M64 0 Q48 16 32 0 M0 64 Q16 48 32 64 M64 64 Q48 48 32 64"
            fill="none"
            stroke="#f5dec0"
            strokeWidth="0.7"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function GateHaar({ side }) {
  const xs =
    side === 'l'
      ? [
          [38, 600, 0],
          [92, 420, -1.2],
        ]
      : [
          [262, 600, -0.4],
          [208, 420, -1.5],
        ];

  return (
    <div className="gate-haar" aria-hidden="true">
      <svg
        viewBox="0 0 300 720"
        preserveAspectRatio={side === 'l' ? 'xMinYMin slice' : 'xMaxYMin slice'}
      >
        {xs.map(([x, len, delay], idx) => {
          const beads = [];
          for (let y = 26; y < len; y += 26) {
            const isYellow = (y / 26) % 2 === 0;
            beads.push(
              <g key={y} transform={`translate(${x} ${y})`}>
                <path
                  d="M-12 0 C-18 -6 -22 -2 -16 6 C-12 8 -6 4 -12 0Z"
                  fill="#2d6a36"
                  stroke="#18401e"
                  strokeWidth="0.8"
                />
                <path
                  d="M12 0 C18 -6 22 -2 16 6 C12 8 6 4 12 0Z"
                  fill="#2d6a36"
                  stroke="#18401e"
                  strokeWidth="0.8"
                />
                <circle r="10.5" fill={isYellow ? '#f7b519' : '#e86a12'} />
                <circle r="7" fill={isYellow ? '#ffd94a' : '#ff9b26'} />
                <circle r="2.8" fill="#fff2b2" />
              </g>
            );
          }
          return (
            <g key={idx} className="haar-sway" style={{ animationDelay: `${delay}s` }}>
              <line x1={x} y1="0" x2={x} y2={len + 18} stroke="#d4af37" strokeWidth="1.5" />
              {beads}
              <circle cx={x} cy={len + 12} r="6" fill="#a61c30" stroke="#f7e2a8" strokeWidth="1.2" />
              <path d={`M${x} ${len + 18} l-5 14 h10 Z`} fill="#f7e2a8" />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export function WaxSeal({ lang }) {
  const petals = [];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 360;
    petals.push(
      <ellipse
        key={i}
        cx="110"
        cy="18"
        rx="4"
        ry="8"
        fill="#f5dec0"
        opacity="0.78"
        transform={`rotate(${a} 110 110)`}
      />
    );
  }
  return (
    <svg viewBox="0 0 220 220" aria-hidden="true" className="w-full h-full block">
      <defs>
        <radialGradient id="waxGold" cx="0.38" cy="0.32" r="0.72">
          <stop offset="0" stopColor="#fff8e6" />
          <stop offset="0.45" stopColor="#f3d285" />
          <stop offset="0.85" stopColor="#c99635" />
          <stop offset="1" stopColor="#8b1526" />
        </radialGradient>
      </defs>
      {petals}
      <circle cx="110" cy="110" r="88" fill="url(#waxGold)" stroke="#f7e2a8" strokeWidth="2" />
      <circle
        cx="110"
        cy="110"
        r="78"
        fill="none"
        stroke="#fff8e6"
        strokeWidth="1"
        strokeDasharray="3 4"
        opacity="0.85"
      />
      <circle cx="110" cy="110" r="70" fill="none" stroke="#fff8e6" strokeWidth="0.7" opacity="0.6" />
      <text
        x="110"
        y="94"
        textAnchor="middle"
        fontSize={lang === 'gu' ? '26' : '28'}
        fontFamily={lang === 'gu' ? 'Rasa,serif' : 'Cormorant Garamond,Georgia,serif'}
        fontWeight="700"
        fill="#5c0a16"
      >
        {lang === 'gu' ? 'જુહી' : 'Juhi'}
      </text>
      <text
        x="110"
        y="118"
        textAnchor="middle"
        fontSize="16"
        fontFamily="Cormorant Garamond,Georgia,serif"
        fontStyle="italic"
        fill="#8b1526"
      >
        &amp;
      </text>
      <text
        x="110"
        y="146"
        textAnchor="middle"
        fontSize={lang === 'gu' ? '26' : '28'}
        fontFamily={lang === 'gu' ? 'Rasa,serif' : 'Cormorant Garamond,Georgia,serif'}
        fontWeight="700"
        fill="#5c0a16"
      >
        {lang === 'gu' ? 'મયંક' : 'Mynk'}
      </text>
    </svg>
  );
}
