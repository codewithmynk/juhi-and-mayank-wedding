import React from 'react';
import { Baby, Music, VolumeX } from 'lucide-react';

export default function Navbar({
  lang,
  t,
  kidsMode,
  musicPlaying,
  onToggleKids,
  onToggleLang,
  onToggleMusic,
  onGoHome,
}) {
  return (
    <header className="sticky top-0 z-40 px-3 py-2.5 bg-[#fdfaf6]/92 backdrop-blur-md border-b border-[#d4af37]/40 shadow-[0_6px_22px_rgba(92,10,22,0.08)]">
      <div className="max-w-4xl mx-auto flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2 text-left cursor-pointer group"
        >
          <span className="w-8 h-8 rounded-full bg-[#8b1526] text-[#f7e2a8] border border-[#d4af37] flex items-center justify-center text-xs font-serif font-bold shadow-sm group-hover:scale-105 transition-transform">
            J&amp;M
          </span>
          <div className="min-w-0">
            <h1
              className={`text-sm sm:text-base font-bold text-[#8b1526] leading-tight truncate ${
                lang === 'gu' ? 'gu-d' : 'en-d'
              }`}
            >
              {t.couple}
            </h1>
            <p className="text-[10px] text-[#6e5255] truncate">{t.dateBadge}</p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onToggleKids}
            className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1 border cursor-pointer transition-all ${
              kidsMode
                ? 'bg-emerald-600 text-white border-emerald-700 shadow-sm'
                : 'bg-[#f9eeee] text-[#6e5255] border-[#d4af37]/35'
            }`}
            title="Kids Easy Mode"
          >
            <Baby className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{kidsMode ? t.kidsEasyOn : t.kidsEasyOff}</span>
          </button>

          <button
            type="button"
            onClick={onToggleLang}
            className="px-2.5 py-1.5 rounded-full bg-[#8b1526] text-[#f7e2a8] border border-[#d4af37] text-[11px] font-bold cursor-pointer hover:bg-[#a61c30] transition"
          >
            {lang === 'gu' ? 'EN' : 'ગુજ'}
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            className={`w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer transition-all ${
              musicPlaying
                ? 'bg-[#8b1526] text-[#f7e2a8] border-[#d4af37]'
                : 'bg-[#f9eeee] text-[#8b1526] border-[#d4af37]/50'
            }`}
            aria-label={musicPlaying ? t.musicOff : t.musicOn}
            title={musicPlaying ? t.musicOff : t.musicOn}
          >
            {musicPlaying ? (
              <Music className="w-4 h-4 spin-slow" />
            ) : (
              <VolumeX className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
