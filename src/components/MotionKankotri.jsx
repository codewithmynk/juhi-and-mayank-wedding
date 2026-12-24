import React, { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, Gamepad2, MailOpen, MapPin, Share2, Shirt, Sparkles } from 'lucide-react';
import {
  ASSETS,
  GAMES_LIST,
  HASHTAG,
  WEDDING_COUNTDOWN_TARGET,
  WEDDING_EVENTS,
  guDigits,
} from '../data/weddingData';
import { clamp, easeOutCubic, seg, useSmoothContainerProgress } from '../utils/scrollMotion';
import { AsopalavIcon, Divider, GalgotaIcon } from './Ornaments';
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
  const { progress: p } = useSmoothContainerProgress(storyRef, true);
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

  // Gentle ambient music mood transition as the sacred thread enters celebration chapters
  useEffect(() => {
    let nextMood = 'sacred';
    if (p > 0.72) nextMood = 'garba';
    else if (p > 0.56) nextMood = 'shehnai';
    else if (p > 0.45) nextMood = 'procession';
    if (nextMood !== lastMoodRef.current) {
      lastMoodRef.current = nextMood;
      onMoodChange(nextMood);
    }
  }, [p, onMoodChange]);

  // Chapter math derived smoothly from ONE single scroll progress `p` (0 -> 1)
  const heroP = easeOutCubic(seg(p, 0.0, 0.16));
  const heroExit = seg(p, 0.15, 0.24);
  const cdP = easeOutCubic(seg(p, 0.16, 0.30));
  const letterP = easeOutCubic(seg(p, 0.28, 0.44));
  const coupleP = easeOutCubic(seg(p, 0.42, 0.58));
  const eventsP = seg(p, 0.54, 0.80);
  const finaleP = easeOutCubic(seg(p, 0.79, 0.96));

  const visibleEvents = WEDDING_EVENTS.filter((ev) =>
    familySide === 'var' ? ev.side === 'both' || ev.side === 'var' : ev.side === 'both' || ev.side === 'kanya'
  ).slice(0, 6);

  const units = ['days', 'hours', 'minutes', 'seconds'];

  return (
    <div ref={storyRef} className="relative w-full overflow-x-clip bg-gradient-to-b from-[#fdfaf6] via-[#f9eeee] to-[#fdfaf6]">
      {/* CONTINUOUS SACRED NADACHADI THREAD RUNNING THROUGH THE ENTIRE KANKOTRI */}
      <SacredThread progress={p} />

      {/* FLOATING THREAD PROGRESS PILL (Bythread-style live cue) */}
      <div className="fixed left-1/2 -translate-x-1/2 top-[4.15rem] z-30 pointer-events-none px-3 w-full max-w-sm">
        <div
          className={`mx-auto w-fit px-3.5 py-1.5 rounded-full bg-[#5c0a16]/90 text-[#f7e2a8] border border-[#d4af37]/60 shadow-lg backdrop-blur-md text-[11px] font-semibold flex items-center gap-2 transition-all duration-500 ${
            p > 0.02 && p < 0.94 ? 'opacity-100 translate-y-0' : p >= 0.94 ? 'opacity-100' : 'opacity-95'
          }`}
        >
          <span className="w-2 h-2 rounded-full bg-[#f7e2a8] animate-pulse shrink-0" />
          <span className="truncate">
            {p < 0.92 ? t.scrollThreadHint : t.threadDoneHint}
          </span>
          <span className="font-mono text-[10px] opacity-80 tabular-nums shrink-0">
            {Math.round(p * 100)}%
          </span>
        </div>
      </div>

      {/* PARALLAX FLOATING MARIGOLDS & ASOPALAV (move continuously on scroll!) */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <div
          className="absolute left-[3%] top-[20%] w-8 sm:w-10 opacity-50"
          style={{
            transform: `translate3d(${Math.sin(p * 8) * 18}px, ${-p * 180}px, 0) rotate(${p * 140}deg)`,
          }}
        >
          <GalgotaIcon />
        </div>
        <div
          className="absolute right-[4%] top-[30%] w-7 sm:w-9 opacity-45"
          style={{
            transform: `translate3d(${Math.cos(p * 7) * 14}px, ${-p * 260}px, 0) rotate(${-p * 110}deg)`,
          }}
        >
          <AsopalavIcon />
        </div>
        <div
          className="absolute left-[6%] bottom-[22%] w-7 opacity-40"
          style={{
            transform: `translate3d(${Math.cos(p * 6) * 20}px, ${p * -120}px, 0) rotate(${p * 90}deg)`,
          }}
        >
          <AsopalavIcon />
        </div>
        <div
          className="absolute right-[6%] bottom-[28%] w-8 opacity-45"
          style={{
            transform: `translate3d(${Math.sin(p * 9) * -16}px, ${p * -160}px, 0) rotate(${-p * 180}deg)`,
          }}
        >
          <GalgotaIcon />
        </div>
      </div>

      {/* ================================================================= */}
      {/* CHAPTER 1: STICKY HERO CURTAIN (Everything unfolds as you scroll) */}
      {/* ================================================================= */}
      <section className="relative h-[145svh] sm:h-[155svh]">
        <div className="sticky top-0 h-[100svh] flex flex-col items-center justify-center px-4 pt-14 pb-16 overflow-hidden">
          {/* Glowing royal halo blooming open with scroll */}
          <div
            className="absolute w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(212,175,55,0.32) 0%, rgba(166,28,48,0.12) 48%, rgba(253,250,246,0) 74%)',
              transform: `scale(${0.65 + heroP * 0.65})`,
              opacity: 1 - heroExit * 0.6,
            }}
            aria-hidden="true"
          />

          <div
            className="relative z-10 max-w-2xl w-full text-center"
            style={{
              transform: `translate3d(0, ${-heroExit * 40}px, 0) scale(${1 - heroExit * 0.06})`,
              opacity: 1 - heroExit * 0.45,
            }}
          >
            <p
              className={`text-xs sm:text-sm font-semibold text-[#a61c30] tracking-[0.22em] ${
                lang === 'gu' ? 'gu' : 'uppercase'
              }`}
              style={{
                opacity: clamp(0.65 + heroP * 0.35),
                transform: `translate3d(0, ${(1 - heroP) * -14}px, 0)`,
              }}
            >
              {t.ganesh}
            </p>

            {/* Couple portrait blooms out from veil as you pull the thread */}
            <div
              className="relative mx-auto mt-4 w-44 h-44 sm:w-56 sm:h-56 rounded-full p-2 bg-gradient-to-br from-[#f7e2a8] via-[#d4af37] to-[#8b1526] shadow-[0_24px_55px_rgba(92,10,22,0.22)]"
              style={{
                transform: `scale(${0.86 + heroP * 0.16}) rotate(${(1 - heroP) * -3}deg)`,
              }}
            >
              <img
                src={ASSETS.coupleHastmelap}
                alt={`${t.brideName} & ${t.groomName}`}
                className="w-full h-full object-cover rounded-full bg-[#fff8ec]"
                style={{
                  transform: `scale(${1.12 - heroP * 0.12})`,
                }}
              />
              {/* Pulsing knot ring */}
              <div
                className="absolute -inset-2.5 rounded-full border border-dashed border-[#a61c30]/45 pointer-events-none"
                style={{ transform: `rotate(${p * 180}deg)` }}
                aria-hidden="true"
              />
            </div>

            {/* Bride & Groom glide inward from left & right to tie at the center knot! */}
            <div className="mt-5 flex items-center justify-center gap-2 sm:gap-4 overflow-hidden">
              <span
                className={`text-4xl sm:text-6xl text-[#8b1526] font-bold leading-none ${
                  lang === 'gu' ? 'gu-d' : 'en-d'
                }`}
                style={{
                  transform: `translate3d(${(1 - heroP) * -34}px, 0, 0)`,
                }}
              >
                {t.brideName}
              </span>
              <span
                className="font-serif italic text-3xl sm:text-5xl text-[#d4af37] drop-shadow-sm"
                style={{
                  transform: `scale(${0.7 + heroP * 0.45}) rotate(${(1 - heroP) * -20}deg)`,
                }}
              >
                &amp;
              </span>
              <span
                className={`text-4xl sm:text-6xl text-[#8b1526] font-bold leading-none ${
                  lang === 'gu' ? 'gu-d' : 'en-d'
                }`}
                style={{
                  transform: `translate3d(${(1 - heroP) * 34}px, 0, 0)`,
                }}
              >
                {t.groomName}
              </span>
            </div>

            <div style={{ transform: `scaleX(${0.4 + heroP * 0.6})`, opacity: 0.45 + heroP * 0.55 }}>
              <Divider className="mt-3 text-[#a61c30]" />
            </div>

            <p className="mt-2.5 inline-block px-4 py-1.5 rounded-full bg-white/85 border border-[#d4af37]/60 text-xs sm:text-sm font-bold text-[#8b1526] shadow-sm">
              {t.dateBadge} · {t.venueLabel}
            </p>

            {/* Quick Family Side Pills */}
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={() => onSelectSide('var')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border cursor-pointer transition ${
                  familySide === 'var'
                    ? 'bg-[#8b1526] text-[#f7e2a8] border-[#d4af37] shadow'
                    : 'bg-white/80 text-[#8b1526] border-[#d4af37]/45'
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
                    : 'bg-white/80 text-[#8b1526] border-[#d4af37]/45'
                }`}
              >
                👸 {t.kanyaPaksh}
              </button>
            </div>

            <div
              className="mt-6 flex flex-col items-center text-[#8b1526]/75 animate-bounce"
              style={{ opacity: Math.max(0, 1 - p * 8) }}
            >
              <ChevronDown className="w-5 h-5" />
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 2: SILK COUNTDOWN KNOT (Cards unfold outward from thread) */}
      {/* ================================================================= */}
      <section className="relative z-10 py-16 px-4">
        <div className="max-w-2xl mx-auto">
          <div
            className="rounded-[2rem] bg-gradient-to-br from-[#8b1526] via-[#6e0f1d] to-[#4a0711] text-[#fdfaf6] border border-[#d4af37]/65 shadow-[0_24px_60px_rgba(92,10,22,0.28)] p-6 sm:p-9 text-center"
            style={{
              transform: `perspective(1200px) rotateX(${(1 - cdP) * 14}deg) translate3d(0, ${(1 - cdP) * 40}px, 0) scale(${0.92 + cdP * 0.08})`,
              opacity: clamp(0.2 + cdP * 0.8),
            }}
          >
            <h3 className={`text-2xl sm:text-3xl text-[#f7e2a8] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
              {t.countdownTitle}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#f7dfd4]/85">{t.countdownSub}</p>

            <div className="grid grid-cols-4 gap-2 sm:gap-3 mt-6">
              {units.map((u, idx) => {
                const tileP = easeOutCubic(seg(p, 0.17 + idx * 0.025, 0.28 + idx * 0.025));
                return (
                  <div
                    key={u}
                    className="py-4 px-1.5 rounded-2xl bg-white/[0.08] border border-[#f7e2a8]/35"
                    style={{
                      transform: `translate3d(0, ${(1 - tileP) * 28}px, 0) scaleY(${0.65 + tileP * 0.35})`,
                      opacity: clamp(0.2 + tileP * 0.8),
                    }}
                  >
                    <span className="block font-serif text-2xl sm:text-4xl text-[#f7e2a8] leading-none tabular-nums">
                      {lang === 'gu' ? guDigits(countdown[u]) : countdown[u]}
                    </span>
                    <span className="block mt-1.5 text-[10px] sm:text-xs tracking-wider text-[#f7dfd4] uppercase">
                      {t.units[u]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 3: LETTERPRESS KANKOTRI SCROLL (clip-path unroll!)        */}
      {/* ================================================================= */}
      <section className="relative z-10 py-14 px-4">
        <div className="max-w-2xl mx-auto">
          <div
            className="relative rounded-[2rem] bg-white border-[1.5px] border-[#d4af37]/70 shadow-[0_24px_55px_rgba(92,10,22,0.12)] p-7 sm:p-10 text-center overflow-hidden"
            style={{
              clipPath: `inset(0% 0% ${(1 - letterP) * 42}% 0% round 2rem)`,
              transform: `translate3d(0, ${(1 - letterP) * 32}px, 0)`,
              opacity: clamp(0.25 + letterP * 0.75),
            }}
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
            <div
              className="mt-5 p-4 sm:p-5 rounded-2xl bg-[#f9eeee] border border-dashed border-[#a61c30]/35"
              style={{ transform: `translate3d(0, ${(1 - letterP) * 18}px, 0)` }}
            >
              <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#8b1526]">
                {t.tahuko}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 4: BRIDE & GROOM TIED BY THE THREAD (Glide inward!)       */}
      {/* ================================================================= */}
      <section className="relative z-10 py-14 px-4 overflow-hidden">
        <div className="max-w-3xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center relative">
            {/* Bride glides in from left */}
            <div
              className="relative rounded-3xl bg-white border-[1.5px] border-[#d4af37]/60 p-5 text-center shadow-[0_18px_40px_rgba(92,10,22,0.1)]"
              style={{
                transform: `translate3d(${(1 - coupleP) * -48}px, 0, 0) rotate(${(1 - coupleP) * -6}deg)`,
                opacity: clamp(0.2 + coupleP * 0.8),
              }}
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

            {/* Groom glides in from right */}
            <div
              className="relative rounded-3xl bg-white border-[1.5px] border-[#d4af37]/60 p-5 text-center shadow-[0_18px_40px_rgba(92,10,22,0.1)]"
              style={{
                transform: `translate3d(${(1 - coupleP) * 48}px, 0, 0) rotate(${(1 - coupleP) * 6}deg)`,
                opacity: clamp(0.2 + coupleP * 0.8),
              }}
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

            {/* Central golden tie-knot badge appearing once they meet */}
            <div
              className="hidden sm:flex absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#8b1526] text-[#f7e2a8] border-2 border-[#f7e2a8] shadow-xl items-center justify-center font-serif italic text-xl z-10"
              style={{
                transform: `translate(-50%, -50%) scale(${0.4 + coupleP * 0.6}) rotate(${(1 - coupleP) * -90}deg)`,
                opacity: coupleP,
              }}
              aria-hidden="true"
            >
              &amp;
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CHAPTER 5: ALTERNATING RITUAL CARDS UNFOLDING OFF THE THREAD      */}
      {/* ================================================================= */}
      <section className="relative z-10 py-14 px-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-8">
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
              const start = idx / (visibleEvents.length + 1);
              const localP = easeOutCubic(seg(eventsP, start * 0.72, start * 0.72 + 0.35));
              return (
                <article
                  key={ev.id}
                  onClick={() => onMoodChange(ev.mood)}
                  className={`flex items-center gap-3.5 p-3.5 sm:p-4 rounded-3xl border shadow-md cursor-pointer transition-colors ${
                    ev.isHighlight
                      ? 'bg-gradient-to-r from-[#8b1526] to-[#680e1b] text-[#fdfaf6] border-[#d4af37]'
                      : 'bg-white/95 border-[#d4af37]/50 text-[#281416] hover:border-[#8b1526]/50'
                  } ${fromLeft ? 'sm:mr-14' : 'sm:ml-14'}`}
                  style={{
                    transform: `translate3d(${(1 - localP) * (fromLeft ? -42 : 42)}px, ${(1 - localP) * 18}px, 0) scale(${0.94 + localP * 0.06})`,
                    opacity: clamp(0.18 + localP * 0.82),
                  }}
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

          <div className="mt-6 text-center">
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
      {/* CHAPTER 6: ARCADE CONSTELLATION, SCOREBOARD & CLOSING BLESSING    */}
      {/* ================================================================= */}
      <section className="relative z-10 pt-10 pb-14 px-4">
        <div
          className="max-w-3xl mx-auto space-y-5"
          style={{
            transform: `translate3d(0, ${(1 - finaleP) * 34}px, 0)`,
            opacity: clamp(0.2 + finaleP * 0.8),
          }}
        >
          <TugScoreboard t={t} teamPoints={teamPoints} familySide={familySide} />

          {/* 6-Game Constellation Preview tied to the end of the thread */}
          <div className="rounded-[2rem] bg-white border-[1.5px] border-[#d4af37]/60 shadow-[0_20px_50px_rgba(92,10,22,0.12)] p-5 sm:p-7 text-center">
            <h3 className={`text-2xl sm:text-3xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
              {t.arcadeHeader}
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-[#6e5255]">{t.arcadeSub}</p>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mt-5">
              {GAMES_LIST.map((g, idx) => {
                const gp = easeOutCubic(seg(p, 0.8 + idx * 0.015, 0.94 + idx * 0.01));
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onLaunchGame(g.id)}
                    className={`p-2.5 rounded-2xl bg-gradient-to-br ${g.color} text-white flex flex-col items-center gap-1 shadow-md cursor-pointer hover:scale-105 active:scale-95 transition-transform`}
                    style={{
                      transform: `translate3d(0, ${(1 - gp) * 20}px, 0) scale(${0.8 + gp * 0.2})`,
                    }}
                  >
                    <span className="text-2xl">{g.icon}</span>
                    <span className="text-[10px] font-bold leading-tight line-clamp-1">
                      {lang === 'gu' ? g.titleGu.split(' ')[0] : g.titleEn.split(' ')[0]}
                    </span>
                  </button>
                );
              })}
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

          {/* Venue Badge */}
          <div className="rounded-3xl bg-white/95 border border-[#d4af37]/50 p-5 text-center shadow-sm">
            <MapPin className="w-5 h-5 mx-auto text-[#a61c30]" />
            <h4 className={`mt-1 text-xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
              {t.venueLabel}
            </h4>
            <p className="mt-1 text-xs text-[#6e5255]">{t.venueNote}</p>
          </div>

          {/* Closing Royal Card */}
          <div className="rounded-[2rem] bg-gradient-to-br from-[#8b1526] to-[#4a0711] text-[#fdfaf6] border border-[#d4af37]/55 p-7 text-center shadow-xl">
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
