import React, { useCallback, useEffect, useState } from 'react';
import { Calendar, Gamepad2, Sparkles } from 'lucide-react';
import { ASSETS, TEXT } from './data/weddingData';
import { music, sfx } from './utils/audio';
import CycleDeliveryIntro from './components/CycleDeliveryIntro';
import EntryGate from './components/EnvelopeGate';
import Navbar from './components/Navbar';
import MotionKankotri from './components/MotionKankotri';
import ScheduleView from './components/ScheduleView';
import GamesArcade from './components/GamesArcade';
import JaanDashGame from './games/JaanDashGame';
import JootaChupaiGame from './games/JootaChupaiGame';
import GarbaBeatGame from './games/GarbaBeatGame';
import ShaadiTriviaGame from './games/ShaadiTriviaGame';
import VarghodoSubwayGame from './games/VarghodoSubwayGame';
import MojdiRoyaleGame from './games/MojdiRoyaleGame';

const STORAGE_LANG = 'jm-lang';
const STORAGE_TEAM = 'jm-team-points';
const STORAGE_BEST = 'jm-best-scores';

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  // Default language is Gujarati ('gu')
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LANG);
      return saved === 'en' ? 'en' : 'gu';
    } catch {
      return 'gu';
    }
  });
  const [introStage, setIntroStage] = useState('cycle'); // 'cycle' | 'envelope' | 'opened'
  const opened = introStage === 'opened';
  const [familySide, setFamilySide] = useState('var');
  const [scheduleFilter, setScheduleFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('card');
  const [activeGame, setActiveGame] = useState(null);
  const [kidsMode, setKidsMode] = useState(true);
  const [musicPlaying, setMusicPlaying] = useState(false);

  const [teamPoints, setTeamPoints] = useState(() =>
    readJson(STORAGE_TEAM, { var: 1250, kanya: 1220 })
  );
  const [bestScores, setBestScores] = useState(() =>
    readJson(STORAGE_BEST, {
      jaan: 0,
      joota: 0,
      garba: 0,
      trivia: 0,
      subway: 0,
      royale: 0,
    })
  );

  const t = TEXT[lang];

  useEffect(() => {
    document.documentElement.style.setProperty('--paper-tex', `url("${ASSETS.paper}")`);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'gu'
        ? 'જુહી અને મયંક | શુભ વિવાહ કંકોત્રી અને ગેમ્સ (એપ્રિલ ૨૦૨૭)'
        : 'Juhi & Mynk | Digital Kankotri & Games (April 2027)';
    try {
      localStorage.setItem(STORAGE_LANG, lang);
    } catch {}
  }, [lang]);

  useEffect(() => {
    const unsub = music.onChange((playing) => setMusicPlaying(playing));
    const onVis = () => music.handleVisibility(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      unsub();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Duck background wedding music while a mini-game is open so game SFX shine
  useEffect(() => {
    music.setDucked(!!activeGame);
  }, [activeGame]);

  // Lock background page scroll until the envelope is opened
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = opened ? '' : 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [opened]);

  // Switch music mood to match the active section
  useEffect(() => {
    if (!opened || activeGame) return;
    if (activeTab === 'games') music.setMood('garba');
    else if (activeTab === 'card') music.setMood('sacred');
  }, [activeTab, opened, activeGame]);

  const handleEnterFromGate = (side, jumpToGames, phase) => {
    if (phase === 'audio') {
      sfx.init();
      music.startWithDoorSound();
      return;
    }
    if (phase === 'select') {
      sfx.playWin();
      setFamilySide(side);
      setScheduleFilter(side === 'kanya' ? 'kanya' : 'var');
      if (jumpToGames) setActiveTab('games');
      return;
    }
    setIntroStage('opened');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleReplayEnvelope = () => {
    setActiveGame(null);
    setActiveTab('card');
    setIntroStage('cycle');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectSide = (side) => {
    sfx.playCollect();
    setFamilySide(side);
    setScheduleFilter(side === 'kanya' ? 'kanya' : 'var');
  };

  const handleToggleMusic = () => {
    const nextMuted = musicPlaying;
    music.setMuted(nextMuted);
    setMusicPlaying(!nextMuted);
  };

  const handleGameFinish = (gameKey, pts) => {
    if (pts <= 0) return;
    setTeamPoints((prev) => {
      const next = { ...prev, [familySide]: prev[familySide] + pts };
      try {
        localStorage.setItem(STORAGE_TEAM, JSON.stringify(next));
      } catch {}
      return next;
    });
    setBestScores((prev) => {
      const next = { ...prev, [gameKey]: Math.max(prev[gameKey] || 0, pts) };
      try {
        localStorage.setItem(STORAGE_BEST, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleLaunchGame = (id) => {
    sfx.init();
    sfx.playCollect();
    setActiveGame(id);
  };

  const handleShareWhatsApp = () => {
    const msg =
      lang === 'gu'
        ? '🙏 *॥ શ્રી ગણેશાય નમઃ ॥*\n\n*જુહી અને મયંક* ના શુભ વિવાહ (એપ્રિલ ૨૦૨૭ - તારીખ ટૂંક સમયમાં) ની ડિજિટલ કંકોત્રી અને ૬ ફન ગેમ્સ રમવા નીચેની લિંક ખોલો!\n\n🎮 Var Paksh vs Kanya Paksh ગેમ્સ રમો અને તમારા પક્ષને જીતાડો!\nhttps://codewithmynk.github.io/juhi-and-mayank-wedding/'
        : '🙏 *Juhi & Mynk — Digital Wedding Kankotri (April 2027 • Dates Coming Soon)*\n\nOpen our interactive Kankotri to view Var Paksh & Kanya Paksh timings and play 6 wedding mini-games designed by Mynk!\nhttps://codewithmynk.github.io/juhi-and-mayank-wedding/';
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
  };

  const handleMoodChange = useCallback((mood) => {
    music.setMood(mood);
  }, []);

  const switchTab = (tab) => {
    setActiveGame(null);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-[100dvh] bg-[#fdfaf6] text-[#281416] flex flex-col">
      {introStage === 'cycle' && (
        <CycleDeliveryIntro
          lang={lang}
          t={t}
          onToggleLang={() => setLang(lang === 'gu' ? 'en' : 'gu')}
          onComplete={() => setIntroStage('envelope')}
        />
      )}

      {introStage === 'envelope' && (
        <EntryGate
          lang={lang}
          t={t}
          onToggleLang={() => setLang(lang === 'gu' ? 'en' : 'gu')}
          onEnter={handleEnterFromGate}
        />
      )}

      {/* Full-screen active game overlay */}
      {opened && activeGame ? (
        <div className="fixed inset-0 z-50 bg-stone-950 flex justify-center">
          <div className="w-full max-w-md h-[100dvh] bg-gradient-to-b from-red-950 via-[#3b0707] to-stone-950 text-amber-50 overflow-hidden shadow-2xl border-x border-amber-500/20">
            {activeGame === 'jaan' && (
              <JaanDashGame
                lang={lang}
                teamSide={familySide}
                kidsMode={kidsMode}
                bestScore={bestScores.jaan}
                muted={!musicPlaying}
                onToggleMute={handleToggleMusic}
                onFinish={handleGameFinish}
                onClose={() => setActiveGame(null)}
              />
            )}
            {activeGame === 'joota' && (
              <JootaChupaiGame
                lang={lang}
                teamSide={familySide}
                kidsMode={kidsMode}
                bestScore={bestScores.joota}
                muted={!musicPlaying}
                onToggleMute={handleToggleMusic}
                onFinish={handleGameFinish}
                onClose={() => setActiveGame(null)}
              />
            )}
            {activeGame === 'garba' && (
              <GarbaBeatGame
                lang={lang}
                teamSide={familySide}
                kidsMode={kidsMode}
                bestScore={bestScores.garba}
                muted={!musicPlaying}
                onToggleMute={handleToggleMusic}
                onFinish={handleGameFinish}
                onClose={() => setActiveGame(null)}
              />
            )}
            {activeGame === 'trivia' && (
              <ShaadiTriviaGame
                lang={lang}
                teamSide={familySide}
                kidsMode={kidsMode}
                bestScore={bestScores.trivia}
                muted={!musicPlaying}
                onToggleMute={handleToggleMusic}
                onFinish={handleGameFinish}
                onClose={() => setActiveGame(null)}
              />
            )}
            {activeGame === 'subway' && (
              <VarghodoSubwayGame
                lang={lang}
                teamSide={familySide}
                kidsMode={kidsMode}
                bestScore={bestScores.subway}
                muted={!musicPlaying}
                onToggleMute={handleToggleMusic}
                onFinish={handleGameFinish}
                onClose={() => setActiveGame(null)}
              />
            )}
            {activeGame === 'royale' && (
              <MojdiRoyaleGame
                lang={lang}
                teamSide={familySide}
                kidsMode={kidsMode}
                bestScore={bestScores.royale}
                muted={!musicPlaying}
                onToggleMute={handleToggleMusic}
                onFinish={handleGameFinish}
                onClose={() => setActiveGame(null)}
              />
            )}
          </div>
        </div>
      ) : null}

      {opened && (
        <>
          <Navbar
            lang={lang}
            t={t}
            kidsMode={kidsMode}
            musicPlaying={musicPlaying}
            onToggleKids={() => setKidsMode((k) => !k)}
            onToggleLang={() => setLang(lang === 'gu' ? 'en' : 'gu')}
            onToggleMusic={handleToggleMusic}
            onGoHome={() => switchTab('card')}
          />

          <main className="flex-1 pb-dock">
            {activeTab === 'card' && (
              <MotionKankotri
                lang={lang}
                t={t}
                familySide={familySide}
                teamPoints={teamPoints}
                onSelectSide={handleSelectSide}
                onOpenGames={() => switchTab('games')}
                onLaunchGame={handleLaunchGame}
                onOpenSchedule={() => switchTab('schedule')}
                onShareWhatsApp={handleShareWhatsApp}
                onReplayEnvelope={handleReplayEnvelope}
                onMoodChange={handleMoodChange}
              />
            )}
            {activeTab === 'schedule' && (
              <ScheduleView
                lang={lang}
                t={t}
                familySide={familySide}
                scheduleFilter={scheduleFilter}
                teamPoints={teamPoints}
                onFilterChange={setScheduleFilter}
                onEventFocus={(mood) => music.setMood(mood)}
              />
            )}
            {activeTab === 'games' && (
              <GamesArcade
                lang={lang}
                t={t}
                familySide={familySide}
                teamPoints={teamPoints}
                bestScores={bestScores}
                onLaunchGame={handleLaunchGame}
              />
            )}
          </main>

          {/* Fixed Bottom 3-Tab Royal Dock */}
          <nav
            aria-label="Primary navigation"
            className="fixed bottom-0 inset-x-0 z-40 bg-[#5c0a16]/95 backdrop-blur-md border-t border-[#d4af37]/45 px-2 pt-1.5"
            style={{ paddingBottom: 'max(0.4rem, env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="max-w-md mx-auto grid grid-cols-3 gap-1.5">
              {[
                { id: 'card', icon: Sparkles, label: t.tabCard },
                { id: 'schedule', icon: Calendar, label: t.tabSchedule },
                { id: 'games', icon: Gamepad2, label: t.tabGames },
              ].map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchTab(tab.id)}
                    className={`h-13 rounded-2xl flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all ${
                      active
                        ? 'bg-[#f7e2a8] text-[#4a0711] font-extrabold shadow-md'
                        : 'text-[#f7e2a8]/80 font-semibold hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="text-[11px]">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>
        </>
      )}
    </div>
  );
}
