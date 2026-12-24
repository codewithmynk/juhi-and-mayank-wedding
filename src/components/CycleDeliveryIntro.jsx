import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, FastForward, Languages, Mail, Play } from 'lucide-react';
import { sfx } from '../utils/audio';
import { clamp, easeInOutCubic, easeOutCubic, seg } from '../utils/scrollMotion';

/**
 * Hand-crafted vintage royal bicycle courier SVG with spinning spoked wheels,
 * pedaling crankset, billowing crimson ribbon, marigold basket, and rising envelope!
 */
function RoyalCycleSvg({ wheelAngle, pedalAngle, ribbonWave, envelopeHidden, bellPulse }) {
  const spokes = [0, 30, 60, 90, 120, 150];

  const renderWheel = (cx, cy) => (
    <g transform={`translate(${cx} ${cy})`}>
      <circle r="34" fill="none" stroke="#3b0711" strokeWidth="4.5" />
      <circle r="30.5" fill="none" stroke="#d4af37" strokeWidth="1.6" />
      <g transform={`rotate(${wheelAngle})`}>
        {spokes.map((deg) => (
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
      </g>
      <circle r="5" fill="#8b1526" stroke="#f7e2a8" strokeWidth="1.6" />
    </g>
  );

  const px = Math.cos((pedalAngle * Math.PI) / 180) * 11;
  const py = Math.sin((pedalAngle * Math.PI) / 180) * 11;

  return (
    <svg viewBox="0 0 280 185" className="w-full h-full overflow-visible" aria-hidden="true">
      {/* Ground contact shadow */}
      <ellipse cx="132" cy="171" rx="92" ry="7" fill="rgba(74,7,17,0.2)" />

      {/* Billowing royal ribbon tied behind seat */}
      <path
        d={`M 98 92 Q ${60 - ribbonWave * 10} ${88 + ribbonWave * 8}, ${24 - ribbonWave * 8} ${102 - ribbonWave * 6}`}
        fill="none"
        stroke="#a61c30"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d={`M 98 92 Q ${62 - ribbonWave * 12} ${98 - ribbonWave * 6}, ${28 - ribbonWave * 6} ${112 + ribbonWave * 6}`}
        fill="none"
        stroke="#d4af37"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Wheels */}
      {renderWheel(70, 134)}
      {renderWheel(198, 134)}

      {/* Rear luggage rack + gift stack */}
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
      {/* Gold frame pinstripe accent */}
      <line x1="104" y1="88" x2="176" y2="88" stroke="#f7e2a8" strokeWidth="1.4" />

      {/* Saddle & Handlebars */}
      <path d="M 92 84 Q 108 82 118 85" stroke="#4a0711" strokeWidth="6" strokeLinecap="round" fill="none" />
      <path d="M 176 84 L 172 68 Q 168 62 182 62 L 194 64" stroke="#d4af37" strokeWidth="4.2" strokeLinecap="round" fill="none" />
      <circle cx="195" cy="64" r="3.5" fill="#4a0711" />

      {/* Brass Bell on Handlebar */}
      <g transform="translate(184 56)">
        <circle r="5.5" fill="#f7e2a8" stroke="#8b1526" strokeWidth="1.3" />
        {bellPulse && (
          <>
            <circle r="11" fill="none" stroke="#d4af37" strokeWidth="1.8" opacity="0.85" />
            <circle r="17" fill="none" stroke="#a61c30" strokeWidth="1.3" opacity="0.6" />
          </>
        )}
      </g>

      {/* Crankset & Pedals */}
      <circle cx="124" cy="134" r="10" fill="none" stroke="#d4af37" strokeWidth="2.5" />
      <line x1="124" y1="134" x2={124 + px} y2={134 + py} stroke="#4a0711" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="124" y1="134" x2={124 - px} y2={134 - py} stroke="#4a0711" strokeWidth="3.2" strokeLinecap="round" />
      <rect x={118 + px} y={132 + py} width="12" height="4" rx="2" fill="#8b1526" />
      <rect x={118 - px} y={132 - py} width="12" height="4" rx="2" fill="#8b1526" />

      {/* Happy Royal Messenger Rider with Festive Safa (Turban) */}
      <g transform={`translate(0 ${Math.sin((pedalAngle * Math.PI) / 90) * 2.5})`}>
        {/* Flowing white/gold kurta torso */}
        <path
          d="M 106 86 Q 116 54 142 54 L 154 64 L 128 96 Z"
          fill="#fdfaf6"
          stroke="#d4af37"
          strokeWidth="1.5"
        />
        {/* Saffron royal stole (khes) */}
        <path d="M 122 60 Q 138 72 132 88" fill="none" stroke="#a61c30" strokeWidth="5" strokeLinecap="round" />
        {/* Rider arms reaching handlebars */}
        <path d="M 140 60 Q 162 64 178 65" fill="none" stroke="#e9bc92" strokeWidth="6" strokeLinecap="round" />
        {/* Leg pedaling */}
        <path
          d={`M 116 90 L ${126 + px * 0.6} ${112 + py * 0.3} L ${124 + px} ${133 + py}`}
          fill="none"
          stroke="#720f1e"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Smiling Head */}
        <circle cx="144" cy="40" r="13" fill="#e9bc92" stroke="#8b1526" strokeWidth="0.9" />
        <circle cx="149" cy="39" r="1.6" fill="#281416" />
        <path d="M 146 45 Q 150 48 154 44" stroke="#8b1526" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        {/* Royal Gold & Crimson Gujarati Safa */}
        <path
          d="M 128 36 Q 136 16 158 26 Q 163 34 152 36 Q 140 33 128 36 Z"
          fill="#a61c30"
          stroke="#f7e2a8"
          strokeWidth="1.4"
        />
        <path d="M 134 30 Q 146 23 156 30" fill="none" stroke="#f7e2a8" strokeWidth="1.6" />
        {/* Safa kalgi feather */}
        <path d="M 152 24 Q 158 10 164 16 Q 158 22 154 26 Z" fill="#f7e2a8" />
      </g>

      {/* Front Woven Basket filled with Marigolds */}
      <g transform="translate(184 72)">
        <path d="M 2 6 L 44 6 L 38 30 L 8 30 Z" fill="#c79557" stroke="#6d4720" strokeWidth="1.8" />
        <line x1="12" y1="6" x2="14" y2="30" stroke="#8b5e2e" strokeWidth="1" />
        <line x1="23" y1="6" x2="23" y2="30" stroke="#8b5e2e" strokeWidth="1" />
        <line x1="34" y1="6" x2="32" y2="30" stroke="#8b5e2e" strokeWidth="1" />
        {/* Marigolds peeking out */}
        <circle cx="10" cy="6" r="6" fill="#f59e0b" />
        <circle cx="22" cy="4" r="6.5" fill="#ea580c" />
        <circle cx="35" cy="6" r="6" fill="#fbbf24" />
        {/* Wax-sealed Kankotri envelope resting inside basket until launched! */}
        {!envelopeHidden && (
          <g transform="translate(12 -14) rotate(-8)">
            <rect width="30" height="21" rx="2.5" fill="#fffaf0" stroke="#d4af37" strokeWidth="1.6" />
            <path d="M 0 0 L 15 12 L 30 0" fill="none" stroke="#d4af37" strokeWidth="1.3" />
            <circle cx="15" cy="11" r="4" fill="#a61c30" stroke="#f7e2a8" strokeWidth="0.9" />
          </g>
        )}
      </g>
    </svg>
  );
}

/**
 * Scroll OR tap/auto-play opening delivery scene inspired by leinvite.com's
 * storybook arrival: Vadodara pol street -> Royal bicycle courier ->
 * Brass bell chime -> Wax-sealed envelope flies toward you -> Seamless handoff!
 */
export default function CycleDeliveryIntro({ lang, t, onToggleLang, onComplete }) {
  const [progress, setProgress] = useState(0); // 0 -> 1
  const [autoPlaying, setAutoPlaying] = useState(false);

  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const autoRef = useRef(false);
  const bellPlayedRef = useRef(false);
  const whooshPlayedRef = useRef(false);
  const completedRef = useRef(false);
  const touchStartYRef = useRef(null);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  }, [onComplete]);

  const startAutoSend = useCallback(() => {
    sfx.init();
    if (targetRef.current < 0.08) {
      sfx.playCycleBell();
      bellPlayedRef.current = true;
    }
    autoRef.current = true;
    setAutoPlaying(true);
  }, []);

  // Continuous RAF lerp + wheel/touch input driving the single timeline `p` (0 -> 1)
  useEffect(() => {
    let rafId = 0;
    let last = performance.now();

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      finishIntro();
      return undefined;
    }

    const onWheel = (e) => {
      if (e.deltaY <= 0 && targetRef.current <= 0) return;
      autoRef.current = false;
      setAutoPlaying(false);
      targetRef.current = clamp(targetRef.current + e.deltaY * 0.00075, 0, 1);
    };

    const onTouchStart = (e) => {
      touchStartYRef.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (touchStartYRef.current === null) return;
      const dy = touchStartYRef.current - e.touches[0].clientY;
      touchStartYRef.current = e.touches[0].clientY;
      autoRef.current = false;
      setAutoPlaying(false);
      targetRef.current = clamp(targetRef.current + dy * 0.0022, 0, 1);
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (autoRef.current) {
        targetRef.current = clamp(targetRef.current + dt * 0.24, 0, 1);
      }

      currentRef.current += (targetRef.current - currentRef.current) * 0.14;
      const p = clamp(currentRef.current);
      setProgress(p);

      // Sound cues synchronized to timeline beats
      if (p >= 0.44 && !bellPlayedRef.current) {
        bellPlayedRef.current = true;
        sfx.playCycleBell();
      }
      if (p >= 0.62 && !whooshPlayedRef.current) {
        whooshPlayedRef.current = true;
        sfx.playEnvelopeWhoosh();
      }

      if (p >= 0.985 && !completedRef.current) {
        finishIntro();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, [finishIntro]);

  // Derived choreography from ONE single progress parameter (0 -> 1)
  const rideP = easeInOutCubic(seg(progress, 0, 0.56)); // cycle pedals across street -> halts
  const bellPulse = progress >= 0.42 && progress <= 0.62;
  const launchP = easeOutCubic(seg(progress, 0.60, 0.96)); // envelope arcs out to viewer!
  const sceneBlur = seg(progress, 0.62, 0.96) * 8;
  const fadeOut = seg(progress, 0.90, 1.0);

  const bikeX = -38 + rideP * 54; // vw-like % across stage
  const wheelAngle = rideP * 980;
  const pedalAngle = rideP * 760;
  const ribbonWave = Math.sin(rideP * Math.PI * 10);

  // Caption updates along the journey
  const caption =
    progress < 0.42
      ? t.cycleCaption1
      : progress < 0.64
      ? t.cycleCaption2
      : t.cycleCaption3;

  return (
    <div
      className="fixed inset-0 z-[75] overflow-hidden flex flex-col justify-between select-none touch-none"
      style={{
        background:
          'linear-gradient(180deg, #fce8cb 0%, #f9d6b3 42%, #f4e6d2 74%, #e2cbb0 100%)',
        opacity: 1 - fadeOut,
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t.couple}
    >
      {/* Top Controls: Skip + Language */}
      <div className="relative z-30 flex items-center justify-between p-4">
        <button
          type="button"
          onClick={finishIntro}
          className="px-3.5 py-1.5 rounded-full bg-[#fdfaf6]/85 border border-[#d4af37]/60 text-[#8b1526] text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-white transition"
        >
          <FastForward className="w-3.5 h-3.5" />
          {t.cycleSkip}
        </button>

        <button
          type="button"
          onClick={onToggleLang}
          className="px-3.5 py-1.5 rounded-full bg-[#fdfaf6]/85 border border-[#d4af37]/60 text-[#8b1526] text-xs font-bold flex items-center gap-1.5 shadow-sm cursor-pointer hover:bg-white transition"
        >
          <Languages className="w-3.5 h-3.5" />
          {lang === 'gu' ? 'English' : 'ગુજરાતી'}
        </button>
      </div>

      {/* Header Greeting */}
      <div className="relative z-20 text-center px-5 pt-2">
        <p className={`text-xs sm:text-sm font-bold tracking-[0.22em] text-[#a61c30] ${lang === 'gu' ? 'gu' : 'uppercase'}`}>
          {t.ganesh}
        </p>
        <h1 className={`mt-1.5 text-3xl sm:text-5xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
          {t.brideName}
          <span className="font-serif italic text-[#a61c30] mx-2">&amp;</span>
          {t.groomName}
        </h1>
        <p className="mt-2 min-h-[1.6rem] text-xs sm:text-sm font-semibold text-[#6e5255] transition-all">
          {caption}
        </p>
      </div>

      {/* MAIN PARALLAX VADODARA STREET SCENE */}
      <div
        className="relative flex-1 overflow-hidden flex items-end"
        style={{ filter: sceneBlur > 0.2 ? `blur(${sceneBlur}px)` : 'none' }}
      >
        {/* Warm golden sun */}
        <div
          className="absolute right-[16%] top-[12%] w-24 h-24 sm:w-32 sm:h-32 rounded-full pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(255,250,224,0.95) 0%, rgba(247,210,120,0.45) 55%, rgba(247,210,120,0) 78%)',
            transform: `translate3d(${-rideP * 28}px, 0, 0)`,
          }}
        />

        {/* Far Haveli Skyline (moves slowly at 0.2x) */}
        <svg
          viewBox="0 0 1440 240"
          preserveAspectRatio="xMidYMax slice"
          className="absolute bottom-[18%] left-0 w-[140%] h-40 sm:h-52 opacity-40 pointer-events-none"
          style={{ transform: `translate3d(${-rideP * 12}%, 0, 0)` }}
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

        {/* Overhead Festive Marigold Garland */}
        <div
          className="absolute top-[10%] left-0 w-[150%] h-12 pointer-events-none opacity-80"
          style={{ transform: `translate3d(${-rideP * 22}%, 0, 0)` }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-full h-full">
            <path
              d="M0 10 Q100 44 200 12 T400 12 T600 12 T800 12 T1000 12 T1200 12"
              fill="none"
              stroke="#d4af37"
              strokeWidth="2"
            />
            {Array.from({ length: 24 }).map((_, i) => (
              <circle
                key={i}
                cx={i * 50 + 25}
                cy={i % 2 === 0 ? 22 : 16}
                r="7"
                fill={i % 2 === 0 ? '#ea580c' : '#fbbf24'}
              />
            ))}
          </svg>
        </div>

        {/* Cobblestone Road */}
        <div className="absolute bottom-0 inset-x-0 h-[22%] bg-gradient-to-b from-[#d8b895] to-[#b8926d] border-t-4 border-[#8b1526]/30 overflow-hidden">
          <div
            className="flex gap-14 pt-6 w-[200%]"
            style={{ transform: `translate3d(${-rideP * 38}%, 0, 0)` }}
            aria-hidden="true"
          >
            {Array.from({ length: 24 }).map((_, i) => (
              <span key={i} className="w-12 h-2 rounded-full bg-[#fdfaf6]/45 shrink-0" />
            ))}
          </div>
        </div>

        {/* Marigold Petal Trail puffing behind the rear wheel */}
        {rideP > 0.05 && rideP < 0.72 && (
          <div
            className="absolute bottom-[20%] pointer-events-none flex gap-3 opacity-80"
            style={{ left: `calc(${bikeX}% - 22px)` }}
            aria-hidden="true"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
            <span className="w-2 h-2 rounded-full bg-orange-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
          </div>
        )}

        {/* Bell Ring Speech Bubble */}
        {bellPulse && (
          <div
            className="absolute bottom-[50%] left-1/2 -translate-x-1/2 px-3.5 py-1.5 rounded-full bg-[#8b1526] text-[#f7e2a8] border border-[#f7e2a8] shadow-xl text-xs font-black animate-bounce z-20"
          >
            🔔 TRING! TRING!
          </div>
        )}

        {/* ROYAL BICYCLE COURIER */}
        <div
          className="absolute bottom-[13%] w-56 h-40 sm:w-72 sm:h-48 z-10 pointer-events-none"
          style={{
            left: `${bikeX}%`,
            transform: `translate3d(0, ${bellPulse ? -3 : 0}px, 0)`,
            transition: 'transform 0.2s ease',
          }}
        >
          <RoyalCycleSvg
            wheelAngle={wheelAngle}
            pedalAngle={pedalAngle}
            ribbonWave={ribbonWave}
            envelopeHidden={launchP > 0.02}
            bellPulse={bellPulse}
          />
        </div>
      </div>

      {/* FLYING WAX-SEALED ENVELOPE LAUNCHING OUT OF BASKET -> CENTER! */}
      {launchP > 0.01 && (
        <div
          className="fixed left-1/2 top-1/2 z-40 pointer-events-none"
          style={{
            transform: `translate3d(calc(-50% + ${(1 - launchP) * 90}px), calc(-50% + ${(1 - launchP) * 140 - Math.sin(launchP * Math.PI) * 75}px), 0) rotate(${(1 - launchP) * -18}deg) scale(${0.28 + launchP * 0.92})`,
          }}
          aria-hidden="true"
        >
          <div className="relative w-64 sm:w-80 aspect-[1.44/1] rounded-xl bg-gradient-to-br from-[#fffdf9] to-[#efe0cc] border-2 border-[#d4af37] shadow-[0_30px_65px_rgba(74,7,17,0.35)] overflow-hidden">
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
      )}

      {/* Bottom Interactive CTA & Progress Bar */}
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
            className="h-full bg-gradient-to-r from-[#d4af37] to-[#8b1526] transition-all duration-100"
            style={{ width: `${Math.round(progress * 100)}%` }}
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
