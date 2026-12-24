import React from 'react';
import { Pause, Play, RotateCcw, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { teamLabel } from './gameHelpers';

export default function GameShell({
  lang = 'gu',
  icon,
  title,
  subtitle,
  score,
  bestScore = 0,
  kidsMode,
  muted,
  paused = false,
  badge,
  themeClass = 'from-red-950 via-[#3b0707] to-stone-950',
  onTogglePause,
  onToggleMute,
  onClose,
  children,
  footer,
}) {
  const isNewBest = bestScore > 0 && score >= bestScore;

  return (
    <div
      className={`flex flex-col h-full bg-gradient-to-b ${themeClass} text-amber-50 p-3 select-none overflow-hidden`}
    >
      {/* Unified Header */}
      <header className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-xl shrink-0">{icon}</span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className={`font-extrabold text-amber-300 text-sm sm:text-base leading-tight truncate ${lang === 'gu' ? 'gu-d' : ''}`}>
                {title}
              </h3>
              {kidsMode && (
                <span className="px-1.5 py-0.5 rounded-md bg-emerald-500/25 border border-emerald-400/50 text-emerald-200 text-[9px] font-black shrink-0">
                  KIDS
                </span>
              )}
            </div>
            <p className="text-[11px] text-amber-200/75 truncate">{subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {badge && (
            <span className="hidden sm:inline-flex px-2.5 py-1 rounded-full bg-white/10 text-amber-200 text-[11px] font-bold">
              {badge}
            </span>
          )}
          <span
            className={`px-2.5 py-1 rounded-full font-black text-xs sm:text-sm tabular-nums ${
              isNewBest
                ? 'bg-emerald-400 text-emerald-950'
                : 'bg-amber-400 text-red-950'
            }`}
          >
            {score}
          </span>
          {onToggleMute && (
            <button
              type="button"
              onClick={onToggleMute}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer transition"
              aria-label="Toggle Sound"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          )}
          {onTogglePause && (
            <button
              type="button"
              onClick={onTogglePause}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer transition"
              aria-label={paused ? 'Resume' : 'Pause'}
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer transition"
            aria-label="Close Game"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Playfield */}
      <div className="relative flex-1 min-h-0 flex flex-col">{children}</div>

      {/* Bottom Controls */}
      {footer && <div className="shrink-0 mt-2.5">{footer}</div>}
    </div>
  );
}

export function GameOverlay({
  lang = 'gu',
  emoji,
  title,
  message,
  score,
  bestScore = 0,
  teamSide,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}) {
  const isNewBest = score > 0 && score >= bestScore;
  const sideName = teamLabel(teamSide, lang);

  return (
    <div className="absolute inset-0 z-30 bg-black/82 backdrop-blur-xs flex flex-col items-center justify-center p-5 text-center rounded-2xl">
      <div className="text-5xl mb-2 animate-bounce">{emoji}</div>
      <h4 className={`text-xl sm:text-2xl font-black text-amber-300 ${lang === 'gu' ? 'gu-d' : ''}`}>
        {title}
      </h4>
      {message && <p className="text-xs sm:text-sm text-amber-100/90 mt-1.5 max-w-xs">{message}</p>}

      {typeof score === 'number' && (
        <div className="mt-3 px-4 py-2 rounded-2xl bg-white/10 border border-amber-400/35 space-y-0.5">
          <div className="text-lg font-black text-amber-300 tabular-nums">+{score} pts</div>
          <div className="text-[11px] text-amber-100/80">
            {lang === 'gu' ? `${sideName} માં ઉમેરાયા!` : `Added to ${sideName}!`}
          </div>
          {isNewBest && (
            <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-[10px] font-black">
              <Trophy className="w-3 h-3" /> {lang === 'gu' ? 'નવો બેસ્ટ!' : 'NEW BEST!'}
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={onPrimary}
          className="px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 text-red-950 font-black text-sm sm:text-base flex items-center gap-2 shadow-lg cursor-pointer active:scale-95 transition-transform"
        >
          <RotateCcw className="w-4 h-4" />
          {primaryLabel}
        </button>
        {onSecondary && secondaryLabel && (
          <button
            type="button"
            onClick={onSecondary}
            className="px-4 py-3 rounded-2xl bg-white/15 border border-white/25 text-amber-100 font-bold text-sm cursor-pointer hover:bg-white/25 active:scale-95 transition"
          >
            {secondaryLabel}
          </button>
        )}
      </div>
    </div>
  );
}
