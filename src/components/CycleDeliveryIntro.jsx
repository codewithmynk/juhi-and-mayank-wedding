import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, FastForward, Languages, Mail, Play } from 'lucide-react';
import { sfx } from '../utils/audio';
import { clamp, easeInOutCubic, easeOutCubic, seg } from '../utils/scrollMotion';

/**
 * Hand-crafted vintage royal bicycle courier SVG.
 * Wheels, pedals & ribbon are rotated imperatively via refs -> ZERO React re-renders at 60-120fps!
 */
const SPOKES = [0, 30, 60, 90, 120, 150];

function CycleSprite({ refs }) {
  const wheelLines = (
    <>
      {SPOKES.map((deg) => (
        <line
          key={deg}
          x1={-29 * Math.cos((deg * Math.PI) / 180)}
          y1={-29 * Math.sin((deg * Math.PI) / 180)}
          x2={29 * Math.cos((deg * Math.PI) / 180)}
          y2={29 * Math.sin((deg * Math.PI) / 180)}
          stroke="#c9a55c"
          strokeWidth="1.2"
        />
      ))}
    </>
  );

  return (
    <svg viewBox="0 0 280 185" className="w-full h-full overflow-visible" aria-hidden="true">
      <ellipse cx="132" cy="171" rx="92" ry="7" fill="rgba(74,7,17,0.22)" />

      {/* Ribbon behind seat */}
      <g ref={refs.ribbon}>
        <path
          d="M 98 92 Q 60 88, 22 102"
          fill="none"
          stroke="#a61c30"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M 98 92 Q 62 99, 28 113"
          fill="none"
          stroke="#d4af37"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </g>

      {/* Rear Wheel */}
      <g transform="translate(70 134)">
        <circle r="34" fill="none" stroke="#3b0711" strokeWidth="4.5" />
        <circle r="30.5" fill="none" stroke="#d4af37" strokeWidth="1.6" />
        <g ref={refs.wheelL}>{wheelLines}</g>
        <circle r="5" fill="#8b1526" stroke="#f7e2a8" strokeWidth="1.6" />
      </g>

      {/* Front Wheel */}
      <g transform="translate(198 134)">
        <circle r="34" fill="none" stroke="#3b0711" strokeWidth="4.5" />
        <circle r="30.5" fill="none" stroke="#d4af37" strokeWidth="1.6" />
        <g ref={refs.wheelR}>{wheelLines}</g>
        <circle r="5" fill="#8b1526" stroke="#f7e2a8" strokeWidth="1.6" />
      </g>

      {/* Rear rack & gift box */}
      <path d="M 70 134 L 84 96 L 112 96" fill="none" stroke="#8b1526" strokeWidth="3" strokeLinecap="round" />
      <rect x="48" y="83" width="32" height="14" rx="3" fill="#f7e2a8" stroke="#8b1526" strokeWidth="1.4" />
      <line x1="64" y1="83" x2="64" y2="97" stroke="#a61c30" strokeWidth="2.5" />

      {/* Royal maroon diamond frame */}
      <g stroke="#8b1526" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <line x1="70" y1="134" x2="124" y2="134" />
        <line x1="70" y1="134" x2="104" y2="88" />
        <line x1="124" y1="134" x2="104" y2="88" />
        <line x1="124" y1="134" x2="176" y2="88" />
        <line x1="104" y1="88" x2="176" y2="88" />
        <line x1="198" y1="134" x2="176" y2="84" />
      </g>
      <line x1="104" y1="88" x2="176" y2="88" stroke="#f7e2a8" strokeWidth="1.4" />

      {/* Saddle & Handlebars */}
      <path d="M 92 84 Q 108 82 118 85" stroke="#4a0711" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M 176 84 L 172 68 Q 168 62 182 62 L 194 64" stroke="#d4af37" strokeWidth="4.2" strokeLinecap="round" fill="none" />
      <circle cx="195" cy="64" r="3.5" fill="#4a0711" />

      {/* Brass Bell */}
      <g transform="translate(184 56)">
        <circle r="5.5" fill="#f7e2a8" stroke="#8b1526" strokeWidth="1.3" />
        <g ref={refs.bellWaves} style={{ opacity: 0 }}>
          <circle r="11" fill="none" stroke="#d4af37" strokeWidth="1.8" />
          <circle r="18" fill="none" stroke="#a61c30" strokeWidth="1.3" />
        </g>
      </g>

      {/* Crankset spinning */}
      <g transform="translate(124 134)">
        <circle r="10" fill="none" stroke="#d4af37" strokeWidth="2.5" />
        <g ref={refs.crank}>
          <line x1="-11" y1="0" x2="11" y2="0" stroke="#4a0711" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="-17" y="-2" width="12" height="4" rx="2" fill="#8b1526" />
          <rect x="5" y="-2" width="12" height="4" rx="2" fill="#8b1526" />
        </g>
      </g>

      {/* Festive Messenger with Gujarati Safa */}
      <g ref={refs.rider}>
        <path d="M 106 86 Q 116 54 142 54 L 154 64 L 128 96 Z" fill="#fdfaf6" stroke="#d4af37" strokeWidth="1.5" />
        <path d="M 122 60 Q 138 72 132 88" fill="none" stroke="#a61c30" strokeWidth="5" strokeLinecap="round" />
        <path d="M 140 60 Q 162 64 178 65" fill="none" stroke="#e9bc92" strokeWidth="6" strokeLinecap="round" />
        <path d="M 116 90 L 128 112 L 126 133" fill="none" stroke="#720f1e" strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="144" cy="40" r="13" fill="#e9bc92" stroke="#8b1526" strokeWidth="0.9" />
        <circle cx="149" cy="39" r="1.6" fill="#281416" />
        <path d="M 146 45 Q 150 48 154 44" stroke="#8b1526" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M 128 36 Q 136 16 158 26 Q 163 34 152 36 Q 140 33 128 36 Z" fill="#a61c30" stroke="#f7e2a8" strokeWidth="1.4" />
        <path d="M 134 30 Q 146 23 156 30" fill="none" stroke="#f7e2a8" strokeWidth="1.6" />
        <path d="M 152 24 Q 158 10 164 16 Q 158 22 154 26 Z" fill="#f7e2a8" />
      </g>

      {/* Marigold Front Basket + Envelope */}
      <g transform="translate(184 72)">
        <path d="M 2 6 L 44 6 L 38 30 L 8 30 Z" fill="#c79557" stroke="#6d4720" strokeWidth="1.8" />
        <line x1="12" y1="6" x2="14" y2="30" stroke="#8b5e2e" strokeWidth="1" />
        <line x1="23" y1="6" x2="23" y2="30" stroke="#8b5e2e" strokeWidth="1" />
        <line x1="34" y1="6" x2="32" y2="30" stroke="#8b5e2e" strokeWidth="1" />
        <circle cx="10" cy="6" r="6" fill="#f59e0b" />
        <circle cx="22" cy="4" r="6.5" fill="#ea580c" />
        <circle cx="35" cy="6" r="6" fill="#fbbf24" />
        <g ref={refs.basketEnv} transform="translate(12 -14) rotate(-8)">
          <rect width="30" height="21" rx="2.5" fill="#fffaf0" stroke="#d4af37" strokeWidth="1.6" />
          <path d="M 0 0 L 15 12 L 30 0" fill="none" stroke="#d4af37" strokeWidth="1.3" />
          <circle cx="15" cy="11" r="4" fill="#a61c30" stroke="#f7e2a8" strokeWidth="0.9" />
        </g>
      </g>
    </svg>
  );
}

/**
 * Pure GPU-accelerated cycle delivery opening (ZERO React re-renders per frame!).
 * Supports smooth wheel + touch momentum flick + one-tap auto-play + Skip!
 */
export default function CycleDeliveryIntro({ lang, t, onToggleLang, onComplete }) {
  const [phaseLabel, setPhaseLabel] = useState(0); // 0, 1, 2 (only updates 2 times total!)
  const [autoPlaying, setAutoPlaying] = useState(false);

  const rootRef = useRef(null);
  const bikeWrapRef = useRef(null);
  const skylineRef = useRef(null);
  const garlandRef = useRef(null);
  const roadRef = useRef(null);
  const sunRef = useRef(null);
  const bellBubbleRef = useRef(null);
  const flyEnvRef = useRef(null);
  const barRef = useRef(null);

  const wheelLRef = useRef(null);
  const wheelRRef = useRef(null);
  const crankRef = useRef(null);
  const ribbonRef = useRef(null);
  const riderRef = useRef(null);
  const bellWavesRef = useRef(null);
  const basketEnvRef = useRef(null);

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const velRef = useRef(0);
  const autoRef = useRef(false);
  const phaseRef = useRef(0);
  const bellPlayedRef = useRef(false);
  const whooshPlayedRef = useRef(false);
  const completedRef = useRef(false);
  const lastTouchYRef = useRef(null);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  }, []);

  const startAutoSend = useCallback(() => {
    sfx.init();
    if (currentRef.current < 0.1) {
      sfx.playCycleBell();
      bellPlayedRef.current = true;
    }
    autoRef.current = true;
    setAutoPlaying(true);
  }, []);

  useEffect(() => {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finishIntro();
      return undefined;
    }

    let rafId = 0;
    let last = performance.now();

    const applyScene = (p) => {
      const vw = window.innerWidth || 390;
      const rideP = easeInOutCubic(seg(p, 0, 0.50));
      const launchP = easeOutCubic(seg(p, 0.62, 0.96));
      const bellOn = p >= 0.44 && p <= 0.64;
      const backdropBlend = seg(p, 0.68, 1.0);

      // Compute pixel positions using GPU translate3d ONLY (zero layout thrash!)
      const startX = -Math.min(280, vw * 0.72);
      const centerX = vw * 0.5 - (vw < 640 ? 112 : 144);
      const bikePx = startX + (centerX - startX) * rideP;

      if (bikeWrapRef.current) {
        bikeWrapRef.current.style.transform = `translate3d(${bikePx.toFixed(1)}px, ${bellOn ? -4 : 0}px, 0)`;
        bikeWrapRef.current.style.opacity = `${(1 - seg(p, 0.65, 0.95) * 0.4).toFixed(3)}`;
      }
      if (wheelLRef.current) wheelLRef.current.setAttribute('transform', `rotate(${(rideP * 1020).toFixed(1)})`);
      if (wheelRRef.current) wheelRRef.current.setAttribute('transform', `rotate(${(rideP * 1020).toFixed(1)})`);
      if (crankRef.current) crankRef.current.setAttribute('transform', `rotate(${(rideP * 780).toFixed(1)})`);
      if (riderRef.current) {
        const bob = Math.sin(rideP * Math.PI * 12) * 2.5;
        riderRef.current.setAttribute('transform', `translate(0 ${bob.toFixed(2)})`);
      }
      if (ribbonRef.current) {
        const wave = Math.sin(rideP * Math.PI * 14) * 3.2;
        ribbonRef.current.setAttribute('transform', `rotate(${wave.toFixed(2)} 98 92)`);
      }
      if (bellWavesRef.current) {
        bellWavesRef.current.style.opacity = bellOn ? '1' : '0';
      }
      if (basketEnvRef.current) {
        basketEnvRef.current.style.opacity = launchP > 0.02 ? '0' : '1';
      }

      // Parallax street layers (GPU translate3d only)
      if (sunRef.current) sunRef.current.style.transform = `translate3d(${(-rideP * 32).toFixed(1)}px, 0, 0)`;
      if (skylineRef.current) skylineRef.current.style.transform = `translate3d(${(-rideP * 18).toFixed(2)}%, 0, 0)`;
      if (garlandRef.current) garlandRef.current.style.transform = `translate3d(${(-rideP * 26).toFixed(2)}%, 0, 0)`;
      if (roadRef.current) roadRef.current.style.transform = `translate3d(${(-rideP * 44).toFixed(2)}%, 0, 0)`;
      if (bellBubbleRef.current) {
        bellBubbleRef.current.style.opacity = bellOn ? '1' : '0';
        bellBubbleRef.current.style.transform = `translate3d(-50%, ${bellOn ? 0 : 12}px, 0) scale(${bellOn ? 1 : 0.8})`;
      }

      // Flying Envelope arc launching from basket right into viewer!
      if (flyEnvRef.current) {
        if (launchP > 0.01) {
          const arcX = (1 - launchP) * 76;
          const arcY = (1 - launchP) * 140 - Math.sin(launchP * Math.PI) * 80;
          const rot = (1 - launchP) * -16;
          const sc = 0.25 + launchP * 0.88;
          flyEnvRef.current.style.opacity = '1';
          flyEnvRef.current.style.transform = `translate3d(calc(-50% + ${arcX.toFixed(1)}px), calc(-50% + ${arcY.toFixed(1)}px), 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        } else {
          flyEnvRef.current.style.opacity = '0';
        }
      }

      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      // Blend smoothly into the SOLID warm ivory envelope tabletop (NEVER transparent over the Kankotri!)
      if (rootRef.current && backdropBlend > 0.01) {
        const bgAlpha = backdropBlend.toFixed(3);
        rootRef.current.style.backgroundImage = `linear-gradient(180deg, rgba(255,253,248,${bgAlpha}) 0%, rgba(245,236,224,${bgAlpha}) 55%, rgba(230,214,195,${bgAlpha}) 100%), linear-gradient(180deg, #fce8cb 0%, #f9d6b3 42%, #f4e6d2 74%, #e2cbb0 100%)`;
      }

      // Update caption state only on phase crossings
      const nextPhase = p < 0.42 ? 0 : p < 0.64 ? 1 : 2;
      if (nextPhase !== phaseRef.current) {
        phaseRef.current = nextPhase;
        setPhaseLabel(nextPhase);
      }

      if (p >= 0.46 && !bellPlayedRef.current) {
        bellPlayedRef.current = true;
        sfx.playCycleBell();
      }
      if (p >= 0.63 && !whooshPlayedRef.current) {
        whooshPlayedRef.current = true;
        sfx.playEnvelopeWhoosh();
      }
    };

    const onWheel = (e) => {
      autoRef.current = false;
      setAutoPlaying(false);
      // Cap per-event delta so MacBook trackpads & rapid scrolls NEVER skip past Tring-Tring!
      const step = clamp(e.deltaY * 0.00042, -0.025, 0.025);
      velRef.current = clamp(velRef.current + step * 0.25, -0.009, 0.009);
      targetRef.current = clamp(targetRef.current + step, 0, 1);
    };

    const onTouchStart = (e) => {
      lastTouchYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (lastTouchYRef.current === null) return;
      const dy = lastTouchYRef.current - e.touches[0].clientY;
      lastTouchYRef.current = e.touches[0].clientY;
      autoRef.current = false;
      setAutoPlaying(false);
      const step = clamp(dy * 0.0014, -0.03, 0.03);
      velRef.current = clamp(step * 0.25, -0.01, 0.01);
      targetRef.current = clamp(targetRef.current + step, 0, 1);
    };

    const onTouchEnd = () => {
      lastTouchYRef.current = null;
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (autoRef.current) {
        // Gentle slower pacing during the "Tring-Tring!" arrival beat so guests savor it
        const speed = currentRef.current >= 0.44 && currentRef.current <= 0.62 ? 0.14 : 0.24;
        targetRef.current = clamp(targetRef.current + dt * speed, 0, 1);
      } else if (Math.abs(velRef.current) > 0.0003) {
        targetRef.current = clamp(targetRef.current + velRef.current, 0, 1);
        velRef.current *= 0.84;
      }

      currentRef.current += (targetRef.current - currentRef.current) * 0.12;
      const p = clamp(currentRef.current);
      applyScene(p);

      if (p >= 0.992 && !completedRef.current) {
        finishIntro();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    // Paint initial frame so bike sits crisply at starting edge
    applyScene(0);
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [finishIntro]);

  const captions = [t.cycleCaption1, t.cycleCaption2, t.cycleCaption3];

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[75] overflow-hidden flex flex-col justify-between select-none touch-none"
      style={{
        background:
          'linear-gradient(180deg, #fce8cb 0%, #f9d6b3 42%, #f4e6d2 74%, #e2cbb0 100%)',
        willChange: 'opacity',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.couple}
    >
      {/* Top Bar */}
      <div className="relative z-30 flex items-center justify-between p-4">
        <button
          type="button"
          onClick={finishIntro}
          className="px-3.5 py-1.5 rounded-full bg-[#fdfaf6]/90 border border-[#d4af37]/60 text-[#8b1526] text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-white transition"
        >
          <FastForward className="w-3.5 h-3.5" />
          {t.cycleSkip}
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          className="px-3.5 py-1.5 rounded-full bg-[#fdfaf6]/90 border border-[#d4af37]/60 text-[#8b1526] text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-white transition"
        >
          <Languages className="w-3.5 h-3.5" />
          {lang === 'gu' ? 'English' : 'ગુજરાતી'}
        </button>
      </div>

      {/* Header */}
      <div className="relative z-20 text-center px-5 pt-1">
        <p className={`text-xs sm:text-sm font-bold tracking-[0.22em] text-[#a61c30] ${lang === 'gu' ? 'gu' : 'uppercase'}`}>
          {t.ganesh}
        </p>
        <h1 className={`mt-1.5 text-3xl sm:text-5xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
          {t.brideName}
          <span className="font-serif italic text-[#a61c30] mx-2">&amp;</span>
          {t.groomName}
        </h1>
        <p className="mt-2 min-h-[1.6rem] text-xs sm:text-sm font-semibold text-[#6e5255]">
          {captions[phaseLabel]}
        </p>
      </div>

      {/* Parallax Street Scene */}
      <div className="relative flex-1 overflow-hidden flex items-end">
        <div
          ref={sunRef}
          className="absolute right-[16%] top-[12%] w-24 h-24 sm:w-32 sm:h-32 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(255,250,224,0.95) 0%, rgba(247,210,120,0.45) 55%, rgba(247,210,120,0) 78%)',
            willChange: 'transform',
          }}
        />

        <svg
          ref={skylineRef}
          viewBox="0 0 1440 240"
          preserveAspectRatio="xMidYMax slice"
          className="absolute bottom-[18%] left-0 w-[145%] h-40 sm:h-52 opacity-40 pointer-events-none"
          style={{ willChange: 'transform' }}
          aria-hidden="true"
        >
          {[0, 260, 520, 780, 1040, 1300].map((x) => (
            <g key={x} fill="#a64b3b">
              <rect x={x} y="110" width="180" height="130" rx="4" />
              <path d={`M ${x + 30} 110 Q ${x + 90} 36 ${x + 150} 110 Z`} />
              <circle cx={x + 90} cy="48" r="7" />
              <rect x={x + 26} y="140" width="24" height="38" rx="12" fill="#fce8cb" opacity="0.55" />
              <rect x={x + 78} y="140" width="24" height="38" rx="12" fill="#fce8cb" opacity="0.55" />
              <rect x={x + 130} y="140" width="24" height="38" rx="12" fill="#fce8cb" opacity="0.55" />
            </g>
          ))}
        </svg>

        <div
          ref={garlandRef}
          className="absolute top-[10%] left-0 w-[155%] h-12 pointer-events-none opacity-80"
          style={{ willChange: 'transform' }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-full h-full">
            <path d="M0 10 Q100 44 200 12 T400 12 T600 12 T800 12 T1000 12 T1200 12" fill="none" stroke="#d4af37" strokeWidth="2" />
            {Array.from({ length: 24 }).map((_, i) => (
              <circle key={i} cx={i * 50 + 25} cy={i % 2 === 0 ? 22 : 16} r="7" fill={i % 2 === 0 ? '#ea580c' : '#fbbf24'} />
            ))}
          </svg>
        </div>

        {/* Road */}
        <div className="absolute bottom-0 inset-x-0 h-[22%] bg-gradient-to-b from-[#d8b895] to-[#b8926d] border-t-4 border-[#8b1526]/30 overflow-hidden">
          <div
            ref={roadRef}
            className="flex gap-14 pt-6 w-[210%]"
            style={{ willChange: 'transform' }}
            aria-hidden="true"
          >
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className="w-12 h-2 rounded-full bg-[#fdfaf6]/45 shrink-0" />
            ))}
          </div>
        </div>

        {/* Bell Speech Bubble */}
        <div
          ref={bellBubbleRef}
          className="absolute bottom-[50%] left-1/2 px-3.5 py-1.5 rounded-full bg-[#8b1526] text-[#f7e2a8] border border-[#f7e2a8] shadow-xl text-xs font-black z-20 pointer-events-none"
          style={{ opacity: 0, transition: 'opacity 0.2s ease' }}
        >
          🔔 TRING! TRING!
        </div>

        {/* Royal Cycle Sprite (pure GPU translate3d) */}
        <div
          ref={bikeWrapRef}
          className="absolute bottom-[13%] left-0 w-56 h-40 sm:w-72 sm:h-48 z-10 pointer-events-none"
          style={{ willChange: 'transform' }}
        >
          <CycleSprite
            refs={{
              wheelL: wheelLRef,
              wheelR: wheelRRef,
              crank: crankRef,
              ribbon: ribbonRef,
              rider: riderRef,
              bellWaves: bellWavesRef,
              basketEnv: basketEnvRef,
            }}
          />
        </div>
      </div>

      {/* Flying Wax-Sealed Envelope */}
      <div
        ref={flyEnvRef}
        className="fixed left-1/2 top-1/2 z-40 pointer-events-none"
        style={{ opacity: 0, willChange: 'transform, opacity' }}
        aria-hidden="true"
      >
        <div className="relative w-[min(88vw,390px)] aspect-[1.48/1] rounded-lg bg-gradient-to-br from-[#fffdf9] to-[#efe0cc] border border-[#c8ad8b] shadow-[0_30px_65px_rgba(74,7,17,0.35)] overflow-hidden">
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(180deg, #fcf6ed 0%, #eedbc3 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 60%)',
            }}
          />
          <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-gradient-to-br from-[#d4af37] to-[#8b1526] border-2 border-[#fff4cc] flex items-center justify-center text-[#fff8e6] font-serif font-bold text-sm shadow-lg">
            J&amp;M
          </div>
          <div className="absolute bottom-2 inset-x-0 text-center text-[10px] font-bold text-[#8b1526] tracking-wider flex items-center justify-center gap-1">
            <Mail className="w-3 h-3" /> {t.couple}
          </div>
        </div>
      </div>

      {/* Bottom Interactive CTA */}
      <div className="relative z-30 pb-7 pt-3 px-4 flex flex-col items-center gap-2.5 bg-gradient-to-t from-[#d6bda0]/75 to-transparent">
        <button
          type="button"
          onClick={startAutoSend}
          className="px-6 py-3 rounded-full bg-gradient-to-r from-[#8b1526] via-[#a61c30] to-[#720f1e] text-[#f7e2a8] border border-[#f7e2a8]/75 shadow-xl text-sm font-bold flex items-center gap-2 cursor-pointer hover:brightness-110 active:scale-95 transition"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{autoPlaying ? t.cycleCaption2 : t.cycleSendBtn}</span>
        </button>

        <div className="w-44 h-1.5 rounded-full bg-[#8b1526]/15 overflow-hidden">
          <div
            ref={barRef}
            className="h-full w-full bg-gradient-to-r from-[#d4af37] to-[#8b1526] origin-left"
            style={{ transform: 'scaleX(0)', willChange: 'transform' }}
          />
        </div>

        <p className="text-[11px] font-semibold text-[#6e5255] flex items-center gap-1">
          <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
          {t.cycleSubHint}
        </p>
      </div>
    </div>
  );
}
