import React, { useState } from 'react';
import { ChevronRight, Gamepad2, Languages } from 'lucide-react';
import { GateHaar, JaliPattern, Toran, WaxSeal } from './Ornaments';

export default function EntryGate({ lang, t, onToggleLang, onEnter }) {
  const [leaving, setLeaving] = useState(false);

  const handleOpen = (side, jumpToGames = false) => {
    if (leaving) return;
    setLeaving(true);
    onEnter(side, jumpToGames, true); // trigger door audio immediately on click
    setTimeout(() => {
      onEnter(side, jumpToGames, false); // unmount gate after doors swing open
    }, 1500);
  };

  return (
    <div
      className={`gate ${leaving ? 'leaving' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={t.couple}
    >
      <div className="gate-frame">
        <div className="gate-panel l">
          <JaliPattern id="jali-left" />
          <div className="gate-door-art" />
          <div className="gate-arch" />
          <GateHaar side="l" />
        </div>
        <div className="gate-panel r">
          <JaliPattern id="jali-right" />
          <div className="gate-door-art" />
          <div className="gate-arch" />
          <GateHaar side="r" />
        </div>
        <div className="gate-toran">
          <Toran />
        </div>

        <div className="gate-overlay">
          {/* Quick language switch at top corner */}
          <button
            type="button"
            onClick={onToggleLang}
            className="absolute top-16 right-4 z-10 px-3 py-1.5 rounded-full bg-[#5c0a16]/90 border border-[#f7e2a8]/70 text-[#f7e2a8] text-xs font-bold flex items-center gap-1.5 shadow-lg cursor-pointer hover:bg-[#8b1526] transition"
          >
            <Languages className="w-3.5 h-3.5" />
            {lang === 'gu' ? 'English' : 'ગુજરાતી'}
          </button>

          <p className={`text-xs sm:text-sm font-semibold tracking-widest text-[#f7e2a8] drop-shadow ${lang === 'gu' ? 'gu' : ''}`}>
            {t.ganesh}
          </p>

          {/* Pulsing Royal Gold Wax Seal */}
          <button
            type="button"
            onClick={() => handleOpen('var', false)}
            className="relative my-3 w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-transparent border-0 cursor-pointer focus:outline-none drop-shadow-[0_20px_36px_rgba(0,0,0,0.68)] transition-transform hover:scale-105 active:scale-95"
            aria-label={t.couple}
          >
            <span className="seal-ring" aria-hidden="true" />
            <span className="seal-ring two" aria-hidden="true" />
            <WaxSeal lang={lang} />
          </button>

          <p className="inline-block px-3.5 py-1 rounded-full bg-[#5c0a16]/85 border border-[#d4af37]/70 text-[11px] sm:text-xs font-bold text-[#f7e2a8] shadow">
            {t.dateBadge}
          </p>

          {/* Var Paksh vs Kanya Paksh Selection */}
          <div className="w-full max-w-sm mt-5 space-y-2.5">
            <div className="text-center mb-1">
              <h2 className={`text-base sm:text-lg text-[#fdfaf6] drop-shadow ${lang === 'gu' ? 'gu-d' : 'font-bold'}`}>
                {t.chooseSideTitle}
              </h2>
              <p className="text-[11px] sm:text-xs text-[#f7dfd4]/90">{t.chooseSideSub}</p>
            </div>

            <button
              type="button"
              onClick={() => handleOpen('var', false)}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#f7e2a8] via-[#eab949] to-[#d4af37] text-[#4a0711] flex items-center justify-between shadow-xl border border-[#fff4cc] cursor-pointer active:scale-98 transition-transform hover:brightness-105"
            >
              <div className="flex items-center gap-3 text-left">
                <span className="text-2xl sm:text-3xl">🤴</span>
                <div>
                  <div className={`font-extrabold text-base sm:text-lg leading-tight ${lang === 'gu' ? 'gu-d' : ''}`}>
                    {t.varPaksh}
                  </div>
                  <div className="text-[11px] sm:text-xs font-semibold opacity-85">{t.varSub}</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 stroke-[2.8]" />
            </button>

            <button
              type="button"
              onClick={() => handleOpen('kanya', false)}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#be264c] via-[#a61c30] to-[#7c1122] text-[#fff8e6] flex items-center justify-between shadow-xl border border-[#f7e2a8]/65 cursor-pointer active:scale-98 transition-transform hover:brightness-110"
            >
              <div className="flex items-center gap-3 text-left">
                <span className="text-2xl sm:text-3xl">👸</span>
                <div>
                  <div className={`font-extrabold text-base sm:text-lg leading-tight ${lang === 'gu' ? 'gu-d' : ''}`}>
                    {t.kanyaPaksh}
                  </div>
                  <div className="text-[11px] sm:text-xs font-semibold text-[#f7dfd4]">{t.kanyaSub}</div>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 stroke-[2.8]" />
            </button>

            <button
              type="button"
              onClick={() => handleOpen('var', true)}
              className="w-full py-3 px-4 rounded-2xl bg-emerald-900/75 border border-emerald-300/60 text-emerald-100 font-bold text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer active:scale-98 transition-transform hover:bg-emerald-800/85"
            >
              <Gamepad2 className="w-4 h-4" />
              {t.kidsShortcut}
            </button>
          </div>

          <p className="mt-4 max-w-sm text-center text-[11px] text-[#f7e2a8]/90 bg-[#3a050c]/75 border border-[#d4af37]/30 rounded-xl px-3 py-2">
            🎮 {t.designerNote}
          </p>
        </div>
      </div>
    </div>
  );
}
