import React, { useEffect, useState } from 'react';
import { Gamepad2, MapPin, Share2, Sparkles } from 'lucide-react';
import {
  ASSETS,
  HASHTAG,
  WEDDING_COUNTDOWN_TARGET,
  guDigits,
} from '../data/weddingData';
import { Divider, FloralFloat, Toran } from './Ornaments';
import TugScoreboard from './TugScoreboard';

export default function KankotriView({
  lang,
  t,
  familySide,
  teamPoints,
  onSelectSide,
  onOpenGames,
  onOpenSchedule,
  onShareWhatsApp,
}) {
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

  const units = ['days', 'hours', 'minutes', 'seconds'];

  return (
    <div className="space-y-0">
      {/* HERO SECTION */}
      <section className="royal-section pt-16 pb-10 px-4">
        <FloralFloat />
        <Toran />
        <div className="max-w-4xl mx-auto relative z-10">
          <div className="mb-4">
            <TugScoreboard t={t} teamPoints={teamPoints} familySide={familySide} />
          </div>

          <div className="relative rounded-[2rem] bg-white border-[1.5px] border-[#d4af37]/60 shadow-[0_24px_56px_rgba(92,10,22,0.1)] p-6 sm:p-10">
            <div
              className="absolute inset-2 rounded-[1.55rem] border border-[#a61c30]/20 pointer-events-none"
              aria-hidden="true"
            />
            <div className="grid md:grid-cols-2 gap-7 items-center relative z-10">
              <div className="text-center md:text-left">
                <p
                  className={`text-xs sm:text-sm font-semibold text-[#a61c30] tracking-widest ${
                    lang === 'gu' ? 'gu' : 'uppercase'
                  }`}
                >
                  {t.ganesh}
                </p>
                <h2
                  className={`mt-2.5 text-4xl sm:text-5xl text-[#8b1526] leading-tight ${
                    lang === 'gu' ? 'gu-d' : 'en-d font-semibold'
                  }`}
                >
                  {t.brideName}
                  <span className="font-serif italic font-medium text-[#a61c30] mx-2">&amp;</span>
                  {t.groomName}
                </h2>
                <Divider className="mt-3 text-[#a61c30] md:mx-0" />
                <p className="mt-3 text-sm sm:text-base text-[#6e5255]">{t.inviteTag}</p>
                <div className="mt-4 flex flex-wrap gap-2 justify-center md:justify-start">
                  <span className="px-3.5 py-1.5 rounded-full bg-[#f9eeee] border border-[#a61c30]/25 text-xs font-semibold text-[#8b1526]">
                    📅 {t.dateBadge}
                  </span>
                  <span className="px-3.5 py-1.5 rounded-full bg-[#f9eeee] border border-[#a61c30]/25 text-xs font-semibold text-[#8b1526]">
                    📍 {t.venueLabel}
                  </span>
                </div>

                {/* Quick Side Switcher */}
                <div className="mt-5 flex flex-wrap gap-2 justify-center md:justify-start">
                  <button
                    type="button"
                    onClick={() => onSelectSide('var')}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer transition-all ${
                      familySide === 'var'
                        ? 'bg-[#8b1526] text-[#f7e2a8] border-[#d4af37] shadow-sm'
                        : 'bg-[#fdfaf6] text-[#8b1526] border-[#d4af37]/50 hover:bg-[#f9eeee]'
                    }`}
                  >
                    🤴 {t.varPaksh}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectSide('kanya')}
                    className={`px-3.5 py-2 rounded-full text-xs font-bold border cursor-pointer transition-all ${
                      familySide === 'kanya'
                        ? 'bg-[#a61c30] text-white border-[#f7e2a8] shadow-sm'
                        : 'bg-[#fdfaf6] text-[#8b1526] border-[#d4af37]/50 hover:bg-[#f9eeee]'
                    }`}
                  >
                    👸 {t.kanyaPaksh}
                  </button>
                </div>
              </div>

              {/* Illustrated Gujarati Couple Showcase */}
              <div className="relative mx-auto w-full max-w-xs">
                <div
                  className="absolute inset-3 -right-2 -bottom-2 border-[1.5px] border-[#d4af37] rounded-3xl pointer-events-none"
                  aria-hidden="true"
                />
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-b from-[#fff8ec] to-[#f9eeee] border border-[#d4af37]/45 shadow-[0_18px_38px_rgba(92,10,22,0.16)] p-2">
                  <img
                    src={ASSETS.coupleHastmelap}
                    alt={`${t.brideName} & ${t.groomName}`}
                    className="w-full aspect-square object-cover rounded-2xl"
                  />
                </div>
              </div>
            </div>

            {/* Action CTAs */}
            <div className="mt-7 grid sm:grid-cols-2 gap-3 relative z-10">
              <button
                type="button"
                onClick={onOpenGames}
                className="w-full py-3.5 px-5 rounded-2xl bg-gradient-to-r from-[#8b1526] via-[#a61c30] to-[#720f1e] text-[#f7e2a8] border border-[#d4af37] font-bold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer hover:brightness-110 active:scale-98 transition"
              >
                <Gamepad2 className="w-4 h-4" />
                {t.playGamesBtn}
              </button>
              <button
                type="button"
                onClick={onShareWhatsApp}
                className="w-full py-3.5 px-5 rounded-2xl bg-emerald-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer hover:bg-emerald-800 active:scale-98 transition"
              >
                <Share2 className="w-4 h-4" />
                {t.shareInviteBtn}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* COUNTDOWN STRIP */}
      <section className="royal-section sec-maroon pt-16 pb-12 px-4 text-center">
        <Toran />
        <div className="max-w-xl mx-auto relative z-10">
          <h3 className={`text-2xl sm:text-3xl text-[#f7e2a8] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
            {t.countdownTitle}
          </h3>
          <p className="mt-1.5 text-xs sm:text-sm text-[#f7dfd4]/85">{t.countdownSub}</p>
          <div className="grid grid-cols-4 gap-2.5 sm:gap-3 mt-5" role="timer" aria-live="off">
            {units.map((u) => (
              <div
                key={u}
                className="py-4 px-2 rounded-2xl bg-white/[0.07] border border-[#f7e2a8]/30 backdrop-blur-xs"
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

      {/* KANKOTRI INVITATION & COUPLE CARDS */}
      <section className="royal-section sec-blush pt-16 pb-12 px-4">
        <FloralFloat />
        <Toran />
        <div className="max-w-3xl mx-auto relative z-10">
          <div className="text-center mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#a61c30]">
              {t.welcomeTitle}
            </p>
            <h3
              className={`mt-1.5 text-3xl sm:text-4xl text-[#8b1526] ${
                lang === 'gu' ? 'gu-d' : 'en-d'
              }`}
            >
              {t.inviteHeading}
            </h3>
            <Divider className="mt-3 text-[#a61c30]" />
          </div>

          <div className="relative rounded-3xl bg-white border-[1.5px] border-[#d4af37]/55 shadow-[0_18px_40px_rgba(92,10,22,0.07)] p-6 sm:p-9 text-center">
            <div
              className="absolute inset-2 rounded-2xl border border-[#a61c30]/18 pointer-events-none"
              aria-hidden="true"
            />
            <p
              className={`text-base sm:text-lg leading-relaxed text-[#281416] ${
                lang === 'gu' ? 'gu' : ''
              }`}
            >
              {t.blessingText}
            </p>
            <div className="mt-5 p-4 rounded-2xl bg-[#f9eeee] border border-dashed border-[#a61c30]/35">
              <p className="whitespace-pre-line text-sm sm:text-base leading-relaxed text-[#8b1526]">
                {t.tahuko}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenSchedule}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#8b1526] text-[#f7e2a8] text-xs sm:text-sm font-bold cursor-pointer hover:bg-[#a61c30] transition"
            >
              <Sparkles className="w-4 h-4" />
              {t.scheduleHeading}
            </button>
          </div>

          {/* Illustrated Bride & Groom Cards */}
          <div className="grid sm:grid-cols-2 gap-5 mt-7">
            <div className="relative rounded-3xl bg-white border border-[#d4af37]/50 p-5 text-center shadow-sm">
              <img
                src={ASSETS.bride}
                alt={t.brideFull}
                className="w-32 h-32 mx-auto rounded-2xl object-cover border border-[#d4af37]/40 bg-[#fdfaf6]"
                loading="lazy"
              />
              <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[#a61c30]">
                {t.brideRole}
              </p>
              <h4
                className={`mt-1 text-2xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}
              >
                {t.brideFull}
              </h4>
              <span className="inline-block mt-2 px-3 py-1 rounded-full bg-rose-50 text-[#a61c30] text-[11px] font-bold">
                👸 {t.kanyaPaksh}
              </span>
            </div>

            <div className="relative rounded-3xl bg-white border border-[#d4af37]/50 p-5 text-center shadow-sm">
              <img
                src={ASSETS.groom}
                alt={t.groomFull}
                className="w-32 h-32 mx-auto rounded-2xl object-cover border border-[#d4af37]/40 bg-[#fdfaf6]"
                loading="lazy"
              />
              <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-[#a61c30]">
                {t.groomRole}
              </p>
              <h4
                className={`mt-1 text-2xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}
              >
                {t.groomFull}
              </h4>
              <span className="inline-block mt-2 px-3 py-1 rounded-full bg-amber-50 text-[#8b1526] text-[11px] font-bold">
                🤴 {t.varPaksh}
              </span>
            </div>
          </div>

          {/* Venue Placeholder Card */}
          <div className="mt-7 rounded-3xl bg-white border border-[#d4af37]/50 p-6 text-center shadow-sm">
            <MapPin className="w-6 h-6 mx-auto text-[#a61c30]" />
            <p className="mt-2 text-xs font-semibold uppercase tracking-widest text-[#a61c30]">
              {t.venueHeading}
            </p>
            <h4 className={`mt-1 text-2xl text-[#8b1526] ${lang === 'gu' ? 'gu-d' : 'en-d font-semibold'}`}>
              {t.venueLabel}
            </h4>
            <p className="mt-1.5 text-xs sm:text-sm text-[#6e5255]">{t.venueNote}</p>
          </div>
        </div>
      </section>

      {/* CLOSING FOOTER */}
      <section className="royal-section sec-maroon pt-16 pb-10 px-4 text-center">
        <FloralFloat />
        <Toran />
        <div className="max-w-xl mx-auto relative z-10">
          <h3 className={`text-2xl sm:text-3xl text-[#f7e2a8] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
            {t.closingLine}
          </h3>
          <p className="mt-3 text-sm sm:text-base text-[#f7dfd4]">{t.closingFrom}</p>
          <p className="mt-4 inline-block px-4 py-2 rounded-2xl bg-black/25 border border-[#f7e2a8]/25 text-xs text-[#f7e2a8]">
            🎮 {t.designerNote}
          </p>
          <p className="mt-4 font-serif italic text-[#f7dfd4]/90">{HASHTAG}</p>
          <p className="mt-6 pt-3 max-w-xs mx-auto border-t border-[#f7e2a8]/20 text-xs text-[#f7e2a8]/65">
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
      </section>
    </div>
  );
}
