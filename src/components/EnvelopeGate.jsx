import React, { useState } from 'react';
import { ChevronRight, Gamepad2, Languages, Sparkles } from 'lucide-react';
import { ASSETS } from '../data/weddingData';
import { JaliPattern, WaxSeal } from './Ornaments';

/**
 * Luxury tactile 3D wax-sealed envelope inspired by leinvite.com
 * Stages: 'closed' -> 'breaking' (seal bursts) -> 'opening' (flap flips) -> 'card' (letter rises) -> 'leaving'
 */
export default function EnvelopeGate({ lang, t, onToggleLang, onEnter }) {
  const [stage, setStage] = useState('closed');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handlePointerMove = (e) => {
    if (stage !== 'closed') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -py * 8, ry: px * 10 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  const handleBreakSeal = () => {
    if (stage !== 'closed') return;
    setTilt({ rx: 0, ry: 0 });
    setStage('breaking');
    onEnter('var', false, 'audio');

    setTimeout(() => setStage('opening'), 260);
    setTimeout(() => setStage('card'), 980);
  };

  const handleChooseSide = (side, jumpToGames = false) => {
    if (stage === 'leaving') return;
    setStage('leaving');
    onEnter(side, jumpToGames, 'select');
    setTimeout(() => {
      onEnter(side, jumpToGames, 'done');
    }, 680);
  };

  const isFlapOpen = stage === 'opening' || stage === 'card' || stage === 'leaving';
  const isCardOut = stage === 'card' || stage === 'leaving';
  const isSealBroken = stage !== 'closed';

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
        {Array.from({ length: 14 }).map((_, i) => (
          <span
            key={i}
            className="env-mote"
            style={{
              left: `${(i * 19 + 7) % 94}%`,
              top: `${(i * 29 + 11) % 90}%`,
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
        className="fixed top-4 right-4 z-50 px-3.5 py-1.5 rounded-full bg-[#fdfaf6]/90 border border-[#d4af37]/70 text-[#8b1526] text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer hover:bg-white transition"
      >
        <Languages className="w-3.5 h-3.5" />
        {lang === 'gu' ? 'English' : 'ગુજરાતી'}
      </button>

      {/* Subtle sacred header above envelope */}
      <div
        className={`relative z-10 text-center mb-5 px-4 transition-all duration-700 ${
          isCardOut ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100'
        }`}
      >
        <p className={`text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#a61c30] ${lang === 'gu' ? 'gu' : 'uppercase'}`}>
          {t.ganesh}
        </p>
        <p className="mt-1 text-[11px] sm:text-xs text-[#6e5255] tracking-wide">
          {t.inviteTag}
        </p>
      </div>

      {/* 3D LUXURY ENVELOPE STAGE */}
      <div
        className={`env-stage ${isCardOut ? 'env-stage-card-out' : ''}`}
        style={{
          transform:
            stage === 'closed'
              ? `perspective(1800px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`
              : 'perspective(1800px) rotateX(0deg) rotateY(0deg)',
        }}
      >
        {/* Soft table drop shadow */}
        <div className="env-shadow" aria-hidden="true" />

        {/* Envelope Body */}
        <div className="env-body">
          {/* Back interior wall (royal burgundy silk + gold jali liner) */}
          <div className="env-back">
            <JaliPattern id="env-jali-liner" />
          </div>

          {/* Rising letterpress Kankotri Card tucked inside pocket */}
          <div className={`env-letter ${isCardOut ? 'env-letter-out' : ''}`}>
            <div className="env-letter-inner">
              <div className="env-letter-border" aria-hidden="true" />

              <p className={`text-[10px] sm:text-xs font-bold tracking-[0.2em] text-[#a61c30] ${lang === 'gu' ? 'gu' : 'uppercase'}`}>
                {t.ganesh}
              </p>

              <div className="mt-2 flex items-center justify-center gap-3">
                <img
                  src={ASSETS.bride}
                  alt={t.brideName}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border border-[#d4af37] bg-[#f9eeee] shadow-sm"
                />
                <h2 className={`text-2xl sm:text-3xl text-[#8b1526] leading-none ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
                  {t.brideName}
                  <span className="font-serif italic text-[#a61c30] mx-1.5 text-xl">&amp;</span>
                  {t.groomName}
                </h2>
                <img
                  src={ASSETS.groom}
                  alt={t.groomName}
                  className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border border-[#d4af37] bg-[#f9eeee] shadow-sm"
                />
              </div>

              <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-[#f9eeee] border border-[#d4af37]/60 text-[10px] sm:text-[11px] font-bold text-[#8b1526]">
                {t.dateBadge}
              </span>

              {/* Side Selector appears crisply once card slides out */}
              <div
                className={`mt-4 space-y-2 transition-all duration-500 ${
                  isCardOut ? 'opacity-100 translate-y-0 delay-300' : 'opacity-0 translate-y-3 pointer-events-none'
                }`}
              >
                <p className="text-[11px] sm:text-xs font-semibold text-[#6e5255]">
                  {t.chooseSideTitle}
                </p>

                <button
                  type="button"
                  onClick={() => handleChooseSide('var', false)}
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-gradient-to-r from-[#f7e2a8] via-[#eab949] to-[#d4af37] text-[#4a0711] flex items-center justify-between border border-[#fff5cf] shadow-md cursor-pointer active:scale-98 hover:brightness-105 transition"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <span className="text-xl sm:text-2xl">🤴</span>
                    <div>
                      <div className={`font-extrabold text-sm sm:text-base leading-tight ${lang === 'gu' ? 'gu-d' : ''}`}>
                        {t.varPaksh}
                      </div>
                      <div className="text-[10px] sm:text-[11px] font-semibold opacity-80">
                        {t.varSub}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 stroke-[2.8]" />
                </button>

                <button
                  type="button"
                  onClick={() => handleChooseSide('kanya', false)}
                  className="w-full p-2.5 sm:p-3 rounded-xl bg-gradient-to-r from-[#a61c30] to-[#720f1e] text-[#fff8e6] flex items-center justify-between border border-[#d4af37]/60 shadow-md cursor-pointer active:scale-98 hover:brightness-110 transition"
                >
                  <div className="flex items-center gap-2.5 text-left">
                    <span className="text-xl sm:text-2xl">👸</span>
                    <div>
                      <div className={`font-extrabold text-sm sm:text-base leading-tight ${lang === 'gu' ? 'gu-d' : ''}`}>
                        {t.kanyaPaksh}
                      </div>
                      <div className="text-[10px] sm:text-[11px] text-[#f7dfd4]">
                        {t.kanyaSub}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 stroke-[2.8]" />
                </button>

                <button
                  type="button"
                  onClick={() => handleChooseSide('var', true)}
                  className="w-full py-2 px-3 rounded-xl bg-emerald-50 border border-emerald-500/40 text-emerald-900 font-bold text-[11px] flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-100 transition"
                >
                  <Gamepad2 className="w-3.5 h-3.5" />
                  {t.kidsShortcut}
                </button>
              </div>
            </div>
          </div>

          {/* Front cotton cardstock folded pocket flaps (left, right, bottom) */}
          <div className="env-flap-left" aria-hidden="true" />
          <div className="env-flap-right" aria-hidden="true" />
          <div className="env-flap-bottom" aria-hidden="true" />

          {/* Top 3D Hinged Flap with gold foil liner inside */}
          <div
            className={`env-flap-top ${isFlapOpen ? 'env-flap-top-open' : ''}`}
            aria-hidden="true"
          >
            <div className="env-flap-top-front" />
            <div className="env-flap-top-inside">
              <JaliPattern id="env-flap-jali" />
            </div>
          </div>

          {/* Gold shimmer ribbon belly-band hint on closed envelope */}
          {!isFlapOpen && (
            <div className="env-ribbon" aria-hidden="true" />
          )}

          {/* Wax Seal Button + Sparkle Burst */}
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

          {stage === 'breaking' && (
            <div className="env-burst" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <span
                  key={i}
                  className="env-spark"
                  style={{ '--angle': `${i * 30}deg` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tap to break seal CTA */}
      <button
        type="button"
        onClick={handleBreakSeal}
        className={`relative z-10 mt-7 px-5 py-2.5 rounded-full bg-[#8b1526] text-[#f7e2a8] border border-[#d4af37] shadow-lg text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer transition-all duration-500 hover:bg-[#a61c30] ${
          isSealBroken ? 'opacity-0 translate-y-4 pointer-events-none' : 'opacity-100'
        }`}
      >
        <Sparkles className="w-4 h-4" />
        <span>{t.envelopeTapHint}</span>
      </button>
      <p
        className={`relative z-10 mt-2 text-[11px] text-[#6e5255] transition-opacity duration-500 ${
          isSealBroken ? 'opacity-0' : 'opacity-100'
        }`}
      >
        {t.envelopeSubHint}
      </p>
    </div>
  );
}
