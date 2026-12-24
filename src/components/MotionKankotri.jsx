import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, Gamepad2, MailOpen, MapPin, Share2, Shirt, Sparkles } from 'lucide-react';
import {
  ASSETS,
  GAMES_LIST,
  HASHTAG,
  WEDDING_COUNTDOWN_TARGET,
  WEDDING_EVENTS,
  guDigits,
} from '../data/weddingData';
import { useScrollChoreography } from '../utils/scrollMotion';
import { Divider } from './Ornaments';
import RosePetalFall from './RosePetalFall';
import SacredThread from './SacredThread';
import TugScoreboard from './TugScoreboard';

export default function MotionKankotri({
  lang,
  t,
  familySide,
  teamPoints,
  onSelectSide,
  onOpenGames,
  onLaunchGame,
  onOpenSchedule,
  onShareWhatsApp,
  onReplayEnvelope,
  onMoodChange,
}) {
  const storyRef = useRef(null);
  const threadRef = useRef(null);
  const pctTextRef = useRef(null);
  const pillTextRef = useRef(null);
  const lastMoodRef = useRef('sacred');
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' });

  useEffect(() => {
    const target = new Date(WEDDING_COUNTDOWN_TARGET).getTime();
    const tick = () => {
      const s = Math.max(0, Math.floor((target - Date.now()) / 1000));
      setCountdown({
        days: String(Math.floor(s / 86400)).padStart(2, '0'),
        hours: String(Math.floor((s % 86400) / 3600)).padStart(2, '0'),
        minutes: String(Math.floor((s % 3600) / 60)).padStart(2, '0'),
        seconds: String(s % 60).padStart(2, '0'),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Zero-React-render RAF scroll callback -> drives SacredThread SVG + HUD + music moods smoothly!
  const handleScrollProgress = useCallback(
    (p) => {
      if (threadRef.current) threadRef.current.setProgress(p);
      if (pctTextRef.current) pctTextRef.current.textContent = `${Math.round(p * 100)}%`;
      if (pillTextRef.current) {
        pillTextRef.current.textContent = p < 0.9 ? t.scrollThreadHint : t.threadDoneHint;
      }

      let nextMood = 'sacred';
      if (p > 0.72) nextMood = 'garba';
      else if (p > 0.54) nextMood = 'shehnai';
      else if (p > 0.42) nextMood = 'procession';
      if (nextMood !== lastMoodRef.current) {
        lastMoodRef.current = nextMood;
        onMoodChange(nextMood);
      }
    },
    [onMoodChange, t.scrollThreadHint, t.threadDoneHint]
  );

  useScrollChoreography(storyRef, handleScrollProgress, true);

  const visibleEvents = WEDDING_EVENTS.filter((ev) =>
    familySide === 'var'
      ? ev.side === 'both' || ev.side === 'var'
      : ev.side === 'both' || ev.side === 'kanya'
  ).slice(0, 6);

  const units = ['days', 'hours', 'minutes', 'seconds'];

  return (
    <div
      ref={storyRef}
      className="relative w-full overflow-x-clip bg-gradient-to-b from-[#fdfaf6] via-[#f9eeee] to-[#fdfaf6]"
    >
      {/* SILKY 60FPS ROSE PETAL SNOWFALL */}
      <RosePetalFall active density="normal" />

      {/* PIXEL-EXACT SACRED NADACHADI SILK THREAD (0% stretching, 60-120fps) */}
      <SacredThread ref={threadRef} hostRef={storyRef} />

      {/* ULTRA-THIN TOP GOLD PROGRESS LINE (pure GPU scaleX) */}
      <div className="fixed top-[3.72rem] left-0 right-0 h-[3px] z-40 pointer-events-none bg-[#d4af37]/15">
        <div className="h-full w-full bg-gradient-to-r from-[#a61c30] via-[#d4af37] to-[#f7e2a8] thread-progress-bar" />
      </div>

      {/* COMPACT FLOATING THREAD PILL */}
      <div className="fixed left-1/2 -translate-x-1/2 top-[4.25rem] z-30 pointer-events-none px-3 w-full max-w-sm">
        <div className="mx-auto w-fit px-3.5 py-1 rounded-full bg-[#5c0a16]/90 text-[#f7e2a8] border border-[#d4af37]/60 shadow-lg backdrop-blur-md text-[11px] font-semibold flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#f7e2a8] animate-pulse shrink-0" />
          <span ref={pillTextRef} className="truncate">
            {t.scrollThreadHint}
          </span>
          <span ref={pctTextRef} className="font-mono text-[10px] opacity-85 tabular-nums shrink-0">
            0%
          </span>
        </div>
      </div>

      {/* ================================================================= */}
      {/* CHAPTER 1: PINNED STICKY HERO CURTAIN (Crisp at 0%, glides on scroll) */}
      {/* ================================================================= */}
      <section data-scroll-sticky className="relative h-[130svh]">
        <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center px-4 pt-16 pb-20 overflow-hidden">
          <div
            className="hero-halo absolute w-[320px] h-[320px] sm:w-[500px] sm:h-[500px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(212,175,55,0.34) 0%, rgba(166,28,48,0.12) 48%, rgba(253,250,246,0) 74%)',
            }}
            aria-hidden="true"
          />

          <div className="hero-content relative z-10 max-w-2xl w-full text-center">
            <p className={`text-xs sm:text-sm font-semibold text-[#a61c30] tracking-[0.22em] ${lang === 'gu' ? 'gu' : 'uppercase'}`}>
              {t.ganesh}
            </p>

            <div className="hero-portrait relative mx-auto mt-4 w-44 h-44 sm:w-56 sm:h-56 rounded-full p-2 bg-gradient-to-br from-[#f7e2a8] via-[#d4af37] to-[#8b1526] shadow-[0_24px_55px_rgba(92,10,22,0.22)]">
              <img
                src={ASSETS.coupleHastmelap}
                alt={`${t.brideName} & ${t.groomName}`}
                className="w-full h-full object-cover rounded-full bg-[#fff8ec]"
              />
              <div
                className="hero-ring absolute -inset-2.5 rounded-full border border-dashed border-[#a61c30]/50 pointer-events-none"
                aria-hidden="true"
              />
            </div>

            <div className="mt-5 flex items-center justify-center gap-2 sm:gap-4">
              <span className={`hero-name-l text-4xl sm:text-6xl text-[#8b1526] font-bold leading-none ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
                {t.brideName}
              </span>
              <span className="font-serif italic text-3xl sm:text-5xl text-[#d4af37] drop-shadow-sm">
                &amp;
              </span>
              <span className={`hero-name-r text-4xl sm:text-6xl text-[#8b1526] font-bold leading-none ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
                {t.groomName}
              </span>
            </div>

            <Divider className="mt-3 text-[#a61c30]" />

            <p className="mt-2.5 inline-block px-4 py-1.5 rounded-full bg-white/90 border border-[#d4af37]/60 text-xs sm:text-sm font-bold text-[#8b1526] shadow-sm">
              {t.dateBadge} · {t.venueLabel}
            </p>

            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => onSelectSide('var')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                  familySide === 'var'
                    ? 'bg-[#8b1526] text-[#f7e2a8] border-[#d4af37] shadow'
                    : 'bg-white/85 text-[#8b1526] border-[#d4af37]/45'
                }`}
              >
                🤴 {t.varPaksh}
              </button>
              <button
                type="button"
                onClick={() => onSelectSide('kanya')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                  familySide === 'kanya'
                    ? 'bg-[#a61c30] text-white border-[#f7e2a8] shadow'
                    : 'bg-white/85 text-[#8b1526] border-[#d4af37]/45'
                }`}
              >
                👸 {t.kanyaPaksh}
              </button>
            </div>

            <div className="hero-scroll-cue mt-6 flex flex-col items-center text-[#8b1526]/80">
              <ChevronDown className="w-5 h-5 animate-bounce" />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 2: SILK COUNTDOWN KNOT                                    */}
      {/* ================================================================= */}
      <section className="relative z-10 py-14 px-4">
        <div
          data-scroll-item
          className="thread-tilt-card max-w-2xl mx-auto rounded-[2rem] bg-gradient-to-br from-[#8b1526] via-[#6e0f1d] to-[#4a0711] text-[#fdfaf6] border border-[#d4af37]/65 shadow-[0_24px_60px_rgba(92,10,22,0.28)] p-6 sm:p-9 text-center"
        >
          <h3 className={`text-2xl sm:text-3xl text-[#f7e2a8] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
            {t.countdownTitle}
          </h3>
          <p className="mt-1 text-xs sm:text-sm text-[#f7dfd4]/85">{t.countdownSub}</p>

          <div className="grid grid-cols-4 gap-2 sm:gap-3 mt-6">
            {units.map((u) => (
              <div
                key={u}
                className="py-4 px-1.5 rounded-2xl bg-white/[0.08] border border-[#f7e2a8]/35"
              >
                <span className="block font-serif text-2xl sm:text-4xl text-[#f7e2a8] leading-none tabular-nums">
                  {lang === 'gu' ? guDigits(countdown[u]) : countdown[u]}
                </span>
                <span className="block mt-1.5 text-[10px] sm:text-xs tracking-wider text-[#f7dfd4] uppercase">
                  {t.units[u]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 3: LETTERPRESS KANKOTRI SCROLL                            */}
      {/* ================================================================= */}
      <section className="relative z-10 py-14 px-4">
        <div
          data-scroll-item
          className="thread-unroll max-w-2xl mx-auto relative rounded-[2rem] bg-white border-[1.5px] border-[#d4af37]/70 shadow-[0_24px_55px_rgba(92,10,22,0.12)] p-7 sm:p-10 text-center overflow-hidden"
        >
          <div
            className="absolute inset-2.5 rounded-[1.55rem] border border-[#a61c30]/20 pointer-events-none"
            aria-hidden="true"
          />
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a61c30]">
            {t.welcomeTitle}
          </p>
          <h3 className={`mt-1.5 text-3xl sm:text-4xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
            {t.inviteHeading}
          </h3>
          <Divider className="mt-3 text-[#a61c30]" />
          <p className={`mt-4 text-base sm:text-lg leading-relaxed text-[#281416] ${lang === 'gu' ? 'gu' : ''}`}>
            {t.blessingText}
          </p>
          <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-[#f9eeee] border border-dashed border-[#a61c30]/35">
            <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#8b1526]">
              {t.tahuko}
            </p>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 4: BRIDE & GROOM GLIDING INWARD TO MEET                   */}
      {/* ================================================================= */}
      <section className="relative z-10 py-14 px-4 overflow-hidden">
        <div className="max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-5 items-center relative">
          <div
            data-scroll-item
            className="thread-from-left relative rounded-3xl bg-white border-[1.5px] border-[#d4af37]/60 p-5 text-center shadow-[0_18px_40px_rgba(92,10,22,0.1)]"
          >
            <img
              src={ASSETS.bride}
              alt={t.brideFull}
              className="w-36 h-36 mx-auto rounded-2xl object-cover border border-[#d4af37]/50 bg-[#fdfaf6]"
              loading="lazy"
            />
            <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[#a61c30]">
              {t.brideRole}
            </p>
            <h4 className={`mt-1 text-2xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
              {t.brideFull}
            </h4>
            <span className="inline-block mt-2 px-3 py-1 rounded-full bg-rose-50 text-[#a61c30] text-[11px] font-bold">
              👸 {t.kanyaPaksh}
            </span>
          </div>

          <div
            data-scroll-item
            className="thread-from-right relative rounded-3xl bg-white border-[1.5px] border-[#d4af37]/60 p-5 text-center shadow-[0_18px_40px_rgba(92,10,22,0.1)]"
          >
            <img
              src={ASSETS.groom}
              alt={t.groomFull}
              className="w-36 h-36 mx-auto rounded-2xl object-cover border border-[#d4af37]/50 bg-[#fdfaf6]"
              loading="lazy"
            />
            <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[#a61c30]">
              {t.groomRole}
            </p>
            <h4 className={`mt-1 text-2xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
              {t.groomFull}
            </h4>
            <span className="inline-block mt-2 px-3 py-1 rounded-full bg-amber-50 text-[#8b1526] text-[11px] font-bold">
              🤴 {t.varPaksh}
            </span>
          </div>

          <div
            className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#8b1526] text-[#f7e2a8] border-2 border-[#f7e2a8] shadow-xl items-center justify-center font-serif italic text-xl z-10"
            aria-hidden="true"
          >
            &amp;
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 5: ALTERNATING RITUAL CARDS (EXACT VIEWPORT REVEALS!)     */}
      {/* ================================================================= */}
      <section className="relative z-10 py-14 px-4 overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <div data-scroll-item className="thread-rise text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#8b1526]/10 border border-[#a61c30]/25 text-xs font-bold text-[#8b1526]">
              <Sparkles className="w-3.5 h-3.5" />
              {familySide === 'var' ? `🤴 ${t.varPaksh}` : `👸 ${t.kanyaPaksh}`}
            </span>
            <h3 className={`mt-2 text-3xl sm:text-4xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
              {t.scheduleHeading}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#6e5255]">{t.scheduleSub}</p>
            <Divider className="mt-2.5 text-[#a61c30]" />
          </div>

          <div className="space-y-4">
            {visibleEvents.map((ev, idx) => {
              const fromLeft = idx % 2 === 0;
              return (
                <article
                  key={ev.id}
                  data-scroll-item
                  onClick={() => onMoodChange(ev.mood)}
                  className={`${
                    fromLeft ? 'thread-from-left sm:mr-14' : 'thread-from-right sm:ml-14'
                  } flex items-center gap-3.5 p-3.5 sm:p-4 rounded-3xl border shadow-md cursor-pointer transition-colors ${
                    ev.isHighlight
                      ? 'bg-gradient-to-r from-[#8b1526] to-[#680e1b] text-[#fdfaf6] border-[#d4af37]'
                      : 'bg-white/95 border-[#d4af37]/50 text-[#281416] hover:border-[#8b1526]/50'
                  }`}
                >
                  <img
                    src={ev.art}
                    alt={lang === 'gu' ? ev.titleGu : ev.titleEn}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-[#d4af37]/50 shrink-0"
                    loading="lazy"
                  />
                  <div className="min-w-0 flex-1 text-left">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        ev.isHighlight
                          ? 'bg-[#f7e2a8]/20 text-[#f7e2a8]'
                          : 'bg-[#f9eeee] text-[#a61c30]'
                      }`}
                    >
                      <Calendar className="w-3 h-3" />
                      {lang === 'gu' ? ev.timeGu : ev.timeEn}
                    </span>
                    <h4
                      className={`mt-1 text-base sm:text-xl font-bold leading-snug ${
                        lang === 'gu' ? 'gu-d' : 'en-d'
                      } ${ev.isHighlight ? 'text-[#f7e2a8]' : 'text-[#8b1526]'}`}
                    >
                      {ev.icon} {lang === 'gu' ? ev.titleGu : ev.titleEn}
                    </h4>
                    <span
                      className={`inline-flex items-center gap-1 mt-1 text-[10px] sm:text-[11px] ${
                        ev.isHighlight ? 'text-[#f7dfd4]' : 'text-[#6e5255]'
                      }`}
                    >
                      <Shirt className="w-3 h-3" />
                      {lang === 'gu' ? ev.dressGu : ev.dressEn}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          <div data-scroll-item className="thread-rise mt-6 text-center">
            <button
              type="button"
              onClick={onOpenSchedule}
              className="px-5 py-2.5 rounded-full bg-[#8b1526] text-[#f7e2a8] border border-[#d4af37] text-xs sm:text-sm font-bold cursor-pointer hover:bg-[#a61c30] transition shadow"
            >
              {t.filterAll} →
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 6: ARCADE CONSTELLATION, SCOREBOARD & CLOSING             */}
      {/* ================================================================= */}
      <section className="relative z-10 pt-10 pb-14 px-4">
        <div className="max-w-3xl mx-auto space-y-5">
          <div data-scroll-item className="thread-rise">
            <TugScoreboard t={t} teamPoints={teamPoints} familySide={familySide} />
          </div>

          <div
            data-scroll-item
            className="thread-tilt-card rounded-[2rem] bg-white border-[1.5px] border-[#d4af37]/60 shadow-[0_20px_50px_rgba(92,10,22,0.12)] p-5 sm:p-7 text-center"
          >
            <h3 className={`text-2xl sm:text-3xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
              {t.arcadeHeader}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#6e5255]">{t.arcadeSub}</p>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mt-5">
              {GAMES_LIST.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onLaunchGame(g.id)}
                  className={`p-2.5 rounded-2xl bg-gradient-to-br ${g.color} text-white flex flex-col items-center gap-1 shadow-md cursor-pointer hover:scale-105 active:scale-95 transition-transform`}
                >
                  <span className="text-2xl">{g.icon}</span>
                  <span className="text-[10px] font-bold leading-tight line-clamp-1">
                    {lang === 'gu' ? g.titleGu.split(' ')[0] : g.titleEn.split(' ')[0]}
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-5 grid sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenGames}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#8b1526] via-[#a61c30] to-[#720f1e] text-[#f7e2a8] border border-[#d4af37] font-bold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer hover:brightness-110 transition"
              >
                <Gamepad2 className="w-4 h-4" />
                {t.playGamesBtn}
              </button>
              <button
                type="button"
                onClick={onShareWhatsApp}
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer hover:bg-emerald-800 transition"
              >
                <Share2 className="w-4 h-4" />
                {t.shareInviteBtn}
              </button>
            </div>
          </div>

          <div
            data-scroll-item
            className="thread-rise rounded-3xl bg-white/95 border border-[#d4af37]/50 p-5 text-center shadow-sm"
          >
            <MapPin className="w-5 h-5 mx-auto text-[#a61c30]" />
            <h4 className={`mt-1 text-xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
              {t.venueLabel}
            </h4>
            <p className="mt-1 text-xs text-[#6e5255]">{t.venueNote}</p>
          </div>

          <div
            data-scroll-item
            className="thread-rise rounded-[2rem] bg-gradient-to-br from-[#8b1526] to-[#4a0711] text-[#fdfaf6] border border-[#d4af37]/55 p-7 text-center shadow-xl"
          >
            <h3 className={`text-2xl sm:text-3xl text-[#f7e2a8] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
              {t.closingLine}
            </h3>
            <p className="mt-2.5 text-sm text-[#f7dfd4]">{t.closingFrom}</p>
            <p className="mt-3 inline-block px-3.5 py-2 rounded-xl bg-black/25 border border-[#f7e2a8]/25 text-[11px] text-[#f7e2a8]">
              🎮 {t.designerNote}
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={onReplayEnvelope}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/10 border border-[#f7e2a8]/45 text-[#f7e2a8] text-xs font-semibold cursor-pointer hover:bg-white/20 transition"
              >
                <MailOpen className="w-3.5 h-3.5" />
                {t.replayEnvelope}
              </button>
            </div>
            <p className="mt-4 font-serif italic text-[#f7dfd4]/90">{HASHTAG}</p>
            <p className="mt-4 pt-3 max-w-xs mx-auto border-t border-[#f7e2a8]/20 text-xs text-[#f7e2a8]/65">
              Crafted with ♥ by{' '}
              <a
                href="https://www.instagram.com/mynk.vh/"
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-dotted hover:text-[#f7e2a8]"
              >
                Mayank (@mynk.vh)
              </a>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
