import React from 'react';
import { Calendar, Shirt } from 'lucide-react';
import { WEDDING_EVENTS } from '../data/weddingData';
import { Divider, Toran } from './Ornaments';
import TugScoreboard from './TugScoreboard';

export default function ScheduleView({
  lang,
  t,
  familySide,
  scheduleFilter,
  teamPoints,
  onFilterChange,
  onEventFocus,
}) {
  const filtered = WEDDING_EVENTS.filter((ev) =>
    scheduleFilter === 'all' ? true : ev.side === 'both' || ev.side === scheduleFilter
  );

  return (
    <section className="royal-section sec-maroon min-h-[calc(100dvh-7rem)] pt-16 pb-12 px-4">
      <Toran />
      <div className="max-w-3xl mx-auto relative z-10 space-y-6">
        <TugScoreboard t={t} teamPoints={teamPoints} familySide={familySide} />

        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#f7dfd4]">
            {t.dateBadge}
          </p>
          <h2 className={`mt-1.5 text-3xl sm:text-4xl text-[#f7e2a8] ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
            {t.scheduleHeading}
          </h2>
          <p className="mt-1.5 text-sm text-[#f7dfd4]/85">{t.scheduleSub}</p>
          <Divider className="mt-3 text-[#f7e2a8]" />
        </div>

        {/* All / Var Paksh / Kanya Paksh Filter */}
        <div className="flex flex-wrap justify-center gap-2" role="tablist">
          {[
            { id: 'all', label: t.filterAll },
            { id: 'var', label: `🤴 ${t.filterVar}` },
            { id: 'kanya', label: `👸 ${t.filterKanya}` },
          ].map((tab) => {
            const active = scheduleFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onFilterChange(tab.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold border cursor-pointer transition-all ${
                  active
                    ? 'bg-[#f7e2a8] text-[#4a0711] border-[#f7e2a8] shadow-md'
                    : 'bg-transparent text-[#f7e2a8] border-[#f7e2a8]/40 hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Illustrated Vertical Timeline */}
        <div className="relative pl-6 border-l-[1.5px] border-[#f7e2a8]/35 space-y-4">
          {filtered.map((ev) => (
            <article
              key={ev.id}
              onClick={() => onEventFocus(ev.mood)}
              className={`relative grid sm:grid-cols-[108px_1fr] gap-4 p-4 rounded-2xl border cursor-pointer transition-transform hover:scale-[1.01] ${
                ev.isHighlight
                  ? 'bg-[#d4af37]/20 border-[#f7e2a8]/70 shadow-lg'
                  : 'bg-white/[0.07] border-[#f7e2a8]/25'
              }`}
            >
              <span
                className="absolute -left-[31px] top-7 w-3 h-3 rounded-full bg-[#f7e2a8] border-2 border-[#8b1526]"
                aria-hidden="true"
              />
              <img
                src={ev.art}
                alt={lang === 'gu' ? ev.titleGu : ev.titleEn}
                className="w-24 h-24 sm:w-[108px] sm:h-[108px] rounded-xl object-cover border border-[#f7e2a8]/40 mx-auto sm:mx-0"
                loading="lazy"
              />
              <div className="text-left space-y-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-[#d4af37]/20 text-[#f7e2a8]">
                  <Calendar className="w-3.5 h-3.5" />
                  {lang === 'gu' ? ev.timeGu : ev.timeEn}
                </span>
                <h3 className={`text-xl sm:text-2xl text-white ${lang === 'gu' ? 'gu-d' : 'en-d'}`}>
                  {ev.icon} {lang === 'gu' ? ev.titleGu : ev.titleEn}
                </h3>
                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-[#f7e2a8]">
                    {lang === 'gu' ? ev.sideTagGu : ev.sideTagEn}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-pink-500/25 text-pink-100">
                    <Shirt className="w-3 h-3" />
                    {lang === 'gu' ? ev.dressGu : ev.dressEn}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
