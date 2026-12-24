import React from 'react';
import { Gamepad2, Trophy } from 'lucide-react';
import { GAMES_LIST } from '../data/weddingData';
import { Divider, FloralFloat, Toran } from './Ornaments';
import TugScoreboard from './TugScoreboard';

export default function GamesArcade({
  lang,
  t,
  familySide,
  teamPoints,
  bestScores,
  onLaunchGame,
}) {
  return (
    <section className="royal-section sec-blush min-h-[calc(100dvh-7rem)] pt-16 pb-12 px-4">
      <FloralFloat />
      <Toran />
      <div className="max-w-4xl mx-auto relative z-10 space-y-5">
        <TugScoreboard t={t} teamPoints={teamPoints} familySide={familySide} />

        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#8b1526]/10 border border-[#a61c30]/25 text-xs font-bold text-[#8b1526]">
            <Gamepad2 className="w-3.5 h-3.5" />
            {t.arcadeSub}
          </div>
          <h2 className={`mt-2 text-3xl sm:text-4xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
            {t.arcadeHeader}
          </h2>
          <Divider className="mt-2.5 text-[#a61c30]" />
        </div>

        <div className="p-3.5 rounded-2xl bg-[#8b1526] text-[#f7e2a8] border border-[#d4af37]/60 text-center text-xs sm:text-sm font-semibold shadow-sm">
          🎮 {t.designerNote}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          {GAMES_LIST.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onLaunchGame(g.id)}
              className="w-full p-4 rounded-3xl bg-white border-[1.5px] border-[#d4af37]/50 shadow-[0_14px_30px_rgba(92,10,22,0.08)] flex items-center justify-between gap-3 text-left cursor-pointer hover:border-[#8b1526]/60 hover:-translate-y-0.5 active:scale-98 transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`relative w-16 h-16 rounded-2xl bg-gradient-to-br ${g.color} overflow-hidden shrink-0 shadow-md border border-[#f7e2a8]/60 flex items-center justify-center`}
                >
                  <img
                    src={g.art}
                    alt={lang === 'gu' ? g.titleGu : g.titleEn}
                    className="w-full h-full object-cover opacity-90"
                    loading="lazy"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 text-lg drop-shadow">
                    {g.icon}
                  </span>
                </div>
                <div className="min-w-0">
                  <h3
                    className={`font-bold text-sm sm:text-base text-[#8b1526] leading-snug ${
                      lang === 'gu' ? 'gu-d' : ''
                    }`}
                  >
                    {lang === 'gu' ? g.titleGu : g.titleEn}
                  </h3>
                  <p className="text-xs text-[#6e5255] mt-0.5 line-clamp-2">
                    {lang === 'gu' ? g.descGu : g.descEn}
                  </p>
                  {bestScores[g.id] > 0 && (
                    <span className="inline-flex items-center gap-1 mt-1.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      <Trophy className="w-3 h-3" />
                      {t.bestLabel}: {bestScores[g.id]}
                    </span>
                  )}
                </div>
              </div>
              <span className="px-3.5 py-2 rounded-xl bg-[#8b1526] text-[#f7e2a8] font-bold text-xs shrink-0 shadow-sm">
                {t.playNow}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
