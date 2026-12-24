import React, { useEffect, useRef, useState } from 'react';
import { ChevronRight, Gamepad2, Languages, Sparkles } from 'lucide-react';
import { ASSETS } from '../data/weddingData';
import { JaliPattern, WaxSeal } from './Ornaments';

/**
 * Physically accurate 3D wax-sealed cotton envelope inspired by reff.html:
 *   Layer order while closed: back (1) -> card (2) -> pocket flaps (4) -> top flap (6) -> seal (8)
 *   Card is strictly sized INSIDE the pocket (88% x 82%) with zero overflowing elements.
 *   Opening choreography:
 *     'closed'   -> resting sealed envelope with gentle pointer tilt
 *     'breaking' -> wax seal shatters with gold sparks + santoor chord
 *     'flap'     -> top triangular flap hinges open in true 3D (rotateX 180deg) revealing gold liner
 *     'pull'     -> card slides straight UP OUT of the pocket (still z:2 behind pocket front!)
 *     'settled'  -> card steps in front (z:10) & lowers cleanly; Var/Kanya picker fades in below
 *     'leaving'  -> fades seamlessly into the Sacred Thread Motion Kankotri
 */
export default function EnvelopeGate({ lang, t, onToggleLang, onEnter }) {
  const [stage, setStage] = useState('closed');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const timersRef = useRef([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const schedule = (fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const handlePointerMove = (e) => {
    if (stage !== 'closed') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 7, ry: px * 9 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleBreakSeal = () => {
    if (stage !== 'closed') return;
    setTilt({ rx: 0, ry: 0 });
    setStage('breaking');
    onEnter('var', false, 'audio');

    schedule(() => setStage('flap'), 260);
    schedule(() => setStage('pull'), 900);
    schedule(() => setStage('settled'), 1550);
  };

  const handleChooseSide = (side, jumpToGames = false) => {
    if (stage === 'leaving') return;
    setStage('leaving');
    onEnter(side, jumpToGames, 'select');
    schedule(() => onEnter(side, jumpToGames, 'done'), 550);
  };

  const isSealBroken = stage !== 'closed';
  const isFlapOpen = stage === 'flap' || stage === 'pull' || stage === 'settled' || stage === 'leaving';
  const isPulling = stage === 'pull';
  const isSettled = stage === 'settled' || stage === 'leaving';

  return (
    <div
      className={`env-backdrop ${stage === 'leaving' ? 'env-leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.couple}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      {/* Subtle floating gold dust motes */}
      <div className="env-dust" aria-hidden="true">
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="env-mote"
            style={{
              left: `${(i * 19 + 8) % 92}%`,
              top: `${(i * 27 + 12) % 88}%`,
              animationDelay: `${(i % 5) * -1.4}s`,
              animationDuration: `${6 + (i % 4) * 2}s`,
            }}
          />
        ))}
      </div>

      {/* Top corner language switch */}
      <button
        type="button"
        onClick={onToggleLang}
        className="fixed top-4 right-4 z-50 px-3.5 py-1.5 rounded-full bg-[#fdfaf6]/92 border border-[#d4af37]/70 text-[#8b1526] text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer hover:bg-white transition"
      >
        <Languages className="w-3.5 h-3.5" />
        {lang === 'gu' ? 'English' : 'ગુજરાતી'}
      </button>

      {/* Main Centered Stack: Header -> Envelope -> Actions */}
      <div className="relative z-10 w-full max-w-md px-4 flex flex-col items-center">
        {/* Header fades gently once card settles */}
        <div
          className={`text-center mb-5 transition-all duration-500 ${
            isSettled ? 'opacity-0 -translate-y-3 h-0 mb-0 overflow-hidden' : 'opacity-100'
          }`}
        >
          <p className={`text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#a61c30] ${lang === 'gu' ? 'gu' : 'uppercase'}`}>
            {t.ganesh}
          </p>
          <p className="mt-1 text-[11px] sm:text-xs text-[#6e5255] tracking-wide">
            {t.inviteTag}
          </p>
        </div>

        {/* 3D PHYSICAL ENVELOPE */}
        <div
          className={`env-stage ${isSettled ? 'env-stage-settled' : ''}`}
          style={{
            transform:
              stage === 'closed'
                ? `perspective(1800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
                : undefined,
          }}
        >
          {/* Soft table contact shadow */}
          <div className="env-table-shadow" aria-hidden="true" />

          {/* Back wall & royal gold-foiled burgundy inner liner */}
          <div className="env-back" aria-hidden="true">
            <div className="env-liner">
              <JaliPattern id="env-jali-liner" />
            </div>
            <div className="env-mouth-shadow" />
          </div>

          {/* Kankotri card STRICTLY sized INSIDE pocket (zero overflow when closed!) */}
          <article
            className={`env-card ${isPulling ? 'env-card-pull' : ''} ${isSettled ? 'env-card-settled' : ''}`}
            aria-label={t.couple}
          >
            <div className="env-card-rule" aria-hidden="true" />
            <p className={`text-[10px] sm:text-[11px] font-bold tracking-[0.2em] text-[#a61c30] ${lang === 'gu' ? 'gu' : 'uppercase'}`}>
              {t.ganesh}
            </p>
            <div className="mt-2.5 flex items-center justify-center gap-2.5">
              <img
                src={ASSETS.bride}
                alt={t.brideName}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border border-[#d4af37] bg-[#f9eeee] shadow-xs"
              />
              <h2 className={`text-2xl sm:text-3xl text-[#8b1526] leading-none ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
                {t.brideName}
                <span className="font-serif italic text-[#a61c30] mx-1 text-xl">&amp;</span>
                {t.groomName}
              </h2>
              <img
                src={ASSETS.groom}
                alt={t.groomName}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border border-[#d4af37] bg-[#f9eeee] shadow-xs"
              />
            </div>
            <span className="inline-block mt-2.5 px-3 py-0.5 rounded-full bg-[#f9eeee] border border-[#d4af37]/65 text-[10px] sm:text-[11px] font-bold text-[#8b1526]">
              {t.dateBadge}
            </span>
            <p className="mt-2 text-[10px] sm:text-[11px] text-[#6e5255] tracking-wide">
              📍 {t.venueLabel}
            </p>
          </article>

          {/* Front folded pocket (left, right, bottom flaps + realistic fold seams) */}
          <div className="env-pocket" aria-hidden="true">
            <div className="env-pocket-left" />
            <div className="env-pocket-right" />
            <div className="env-pocket-bottom" />
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="env-seams">
              <line x1="0" y1="100" x2="50" y2="48" stroke="#c8ad8b" strokeWidth="0.6" />
              <line x1="100" y1="100" x2="50" y2="48" stroke="#c8ad8b" strokeWidth="0.6" />
              <line x1="0" y1="0" x2="50" y2="52" stroke="#d9c3a5" strokeWidth="0.45" />
              <line x1="100" y1="0" x2="50" y2="52" stroke="#d9c3a5" strokeWidth="0.45" />
            </svg>
          </div>

          {/* Top 3D Hinged Flap (clean parent without filter/overflow so preserve-3d works on Safari!) */}
          <div className={`env-flap-layer ${isFlapOpen ? 'env-flap-layer-back' : ''}`} aria-hidden="true">
            <div className={`env-flap ${isFlapOpen ? 'env-flap-open' : ''}`}>
              <div className="env-flap-face env-flap-front">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
                  <polygon points="0,0 100,0 50,100" fill="url(#flapFrontGrad)" />
                  <polyline points="0,0 50,100 100,0" fill="none" stroke="#c8ad8b" strokeWidth="0.8" />
                  <defs>
                    <linearGradient id="flapFrontGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#fdf8ef" />
                      <stop offset="100%" stopColor="#ecd7bc" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
              <div className="env-flap-face env-flap-inside">
                <div className="w-full h-full bg-gradient-to-b from-[#5c0a16] to-[#8b1526]">
                  <JaliPattern id="env-flap-jali" />
                </div>
              </div>
            </div>
          </div>

          {/* Realistic Wax Seal sitting cleanly on top of the flap tip */}
          <button
            type="button"
            onClick={handleBreakSeal}
            className={`env-seal-btn ${isSealBroken ? 'env-seal-broken' : ''}`}
            aria-label={t.envelopeTapHint}
          >
            <span className="seal-ring" aria-hidden="true" />
            <span className="seal-ring two" aria-hidden="true" />
            <WaxSeal lang={lang} />
          </button>

          {/* Gold sparkle burst when seal breaks */}
          {stage === 'breaking' && (
            <div className="env-burst" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i} className="env-spark" style={{ '--angle': `${i * 30}deg` }} />
              ))}
            </div>
          )}
        </div>

        {/* Closed-state tap CTA */}
        {!isSealBroken && (
          <div className="mt-7 text-center">
            <button
              type="button"
              onClick={handleBreakSeal}
              className="px-5 py-2.5 rounded-full bg-[#8b1526] text-[#f7e2a8] border border-[#d4af37] shadow-lg text-xs sm:text-sm font-bold flex items-center gap-2 mx-auto cursor-pointer hover:bg-[#a61c30] active:scale-95 transition"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.envelopeTapHint}</span>
            </button>
            <p className="mt-2 text-[11px] text-[#6e5255]">{t.envelopeSubHint}</p>
          </div>
        )}

        {/* Side Selector renders cleanly BELOW the opened envelope (NEVER overflows inside!) */}
        <div
          className={`w-full max-w-sm mt-5 space-y-2 transition-all duration-500 ${
            isSettled
              ? 'opacity-100 translate-y-0'
              : 'opacity-0 translate-y-5 pointer-events-none h-0 overflow-hidden mt-0'
          }`}
        >
          <p className="text-center text-xs font-bold text-[#6e5255]">{t.chooseSideTitle}</p>

          <button
            type="button"
            onClick={() => handleChooseSide('var', false)}
            className="w-full p-3 rounded-2xl bg-gradient-to-r from-[#f7e2a8] via-[#eab949] to-[#d4af37] text-[#4a0711] flex items-center justify-between border border-[#fff5cf] shadow-lg cursor-pointer active:scale-98 hover:brightness-105 transition"
          >
            <div className="flex items-center gap-3 text-left">
              <span className="text-2xl">🤴</span>
              <div>
                <div className={`font-extrabold text-base leading-tight ${lang === 'gu' ? 'gu-d' : ''}`}>
                  {t.varPaksh}
                </div>
                <div className="text-[11px] font-semibold opacity-80">{t.varSub}</div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 stroke-[2.8]" />
          </button>

          <button
            type="button"
            onClick={() => handleChooseSide('kanya', false)}
            className="w-full p-3 rounded-2xl bg-gradient-to-r from-[#a61c30] to-[#720f1e] text-[#fff8e6] flex items-center justify-between border border-[#d4af37]/65 shadow-lg cursor-pointer active:scale-98 hover:brightness-110 transition"
          >
            <div className="flex items-center gap-3 text-left">
              <span className="text-2xl">👸</span>
              <div>
                <div className={`font-extrabold text-base leading-tight ${lang === 'gu' ? 'gu-d' : ''}`}>
                  {t.kanyaPaksh}
                </div>
                <div className="text-[11px] text-[#f7dfd4]">{t.kanyaSub}</div>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 stroke-[2.8]" />
          </button>

          <button
            type="button"
            onClick={() => handleChooseSide('var', true)}
            className="w-full py-2.5 px-3 rounded-2xl bg-emerald-50 border border-emerald-500/45 text-emerald-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-100 transition"
          >
            <Gamepad2 className="w-4 h-4" />
            {t.kidsShortcut}
          </button>
        </div>
      </div>
    </div>
  );
}
