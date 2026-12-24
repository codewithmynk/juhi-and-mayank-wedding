import React from 'react';

export default function TugScoreboard({ t, teamPoints, familySide }) {
  const total = teamPoints.var + teamPoints.kanya || 1;
  const varPct = Math.round((teamPoints.var / total) * 100);

  return (
    <div className="p-3 sm:p-3.5 rounded-2xl bg-[#5c0a16] text-[#fdfaf6] border border-[#d4af37]/55 shadow-md">
      <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-bold mb-2">
        <span
          className={`flex items-center gap-1 ${
            familySide === 'var' ? 'text-[#f7e2a8]' : 'text-[#f7dfd4]/85'
          }`}
        >
          🤴 {t.varPaksh}: <strong className="tabular-nums">{teamPoints.var}</strong>
        </span>
        <span className="text-[10px] sm:text-[11px] text-[#f7dfd4]/80 text-center hidden sm:inline">
          {t.tugTitle}
        </span>
        <span
          className={`flex items-center gap-1 ${
            familySide === 'kanya' ? 'text-pink-200' : 'text-[#f7dfd4]/85'
          }`}
        >
          👸 {t.kanyaPaksh}: <strong className="tabular-nums">{teamPoints.kanya}</strong>
        </span>
      </div>
      <div className="w-full h-3 rounded-full bg-rose-500 overflow-hidden flex border border-[#f7e2a8]/30">
        <div
          className="h-full bg-gradient-to-r from-[#d4af37] to-[#f7e2a8] transition-all duration-500"
          style={{ width: `${varPct}%` }}
        />
      </div>
      <p className="text-center text-[10px] text-[#f7dfd4]/75 mt-1.5 sm:hidden">{t.tugTitle}</p>
    </div>
  );
}
