import React, { useCallback, useEffect, useRef, useState } from 'react';
import { pick, rand, useLatestRef } from './shared/gameHelpers';
import { useGameLoop } from './shared/useGameLoop';
import GameShell, { GameOverlay } from './shared/GameShell';
import { sfx } from '../utils/audio';

const EXCUSES = {
  gu: [
    'કાકા, હું તો ખાલી જોતી હતી કે મયંકની મોજડી ફિટ થાય છે કે નહીં!',
    'અમે તો સાફ કરવા માટે ઉપાડી હતી!',
    'જૂતા છુપાવવાની પ્રેક્ટિસ ચાલી રહી હતી કાકા!',
  ],
  en: [
    '"Kaka, I was just checking if the Mojari fits properly!"',
    '"I was polishing them for the Hastmelap!"',
    '"Just testing the security of the Mandap, Kaka!"',
  ],
};

export default function JootaChupaiGame({
  lang = 'gu',
  teamSide,
  kidsMode,
  bestScore = 0,
  muted,
  onToggleMute,
  onFinish,
  onClose,
}) {
  const [progress, setProgress] = useState(0);
  const [guardState, setGuardState] = useState('sleeping'); // sleeping | turning | looking
  const [sneaking, setSneaking] = useState(false);
  const [status, setStatus] = useState('playing'); // playing | paused | caught | won
  const [score, setScore] = useState(0);
  const [excuse, setExcuse] = useState('');

  const simRef = useRef({
    progress: 0,
    score: 0,
    guardState: 'sleeping',
    guardTimer: 1.9,
    sneaking: false,
    reported: false,
  });

  const kidsRef = useLatestRef(kidsMode);
  const langRef = useLatestRef(lang);
  const onFinishRef = useLatestRef(onFinish);

  const setHold = useCallback((active) => {
    if (active) sfx.init();
    simRef.current.sneaking = active;
    setSneaking(active);
  }, []);

  // Keyboard hold support
  useEffect(() => {
    const down = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowRight') {
        e.preventDefault();
        if (status === 'playing') setHold(true);
      }
    };
    const up = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowRight') setHold(false);
    };
    const blur = () => setHold(false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [setHold, status]);

  useGameLoop((dt) => {
    const s = simRef.current;
    const isKids = kidsRef.current;

    // 3-state fair telegraph cycle: sleeping -> turning (warning!) -> looking
    s.guardTimer -= dt;
    if (s.guardTimer <= 0) {
      if (s.guardState === 'sleeping') {
        s.guardState = 'turning';
        s.guardTimer = isKids ? 0.85 : 0.58;
        sfx.playTone(430, 'triangle', 0.08, 0.06);
        setGuardState('turning');
      } else if (s.guardState === 'turning') {
        s.guardState = 'looking';
        s.guardTimer = isKids ? rand(1.1, 1.65) : rand(1.25, 2.0);
        sfx.playTone(580, 'square', 0.1, 0.06);
        setGuardState('looking');
      } else {
        s.guardState = 'sleeping';
        s.guardTimer = isKids ? rand(1.75, 2.75) : rand(1.25, 2.25);
        setGuardState('sleeping');
      }
    }

    if (s.sneaking) {
      if (s.guardState === 'looking') {
        if (!s.reported) {
          s.reported = true;
          s.sneaking = false;
          setSneaking(false);
          setExcuse(pick(EXCUSES[langRef.current]));
          sfx.playHit();
          setStatus('caught');
          onFinishRef.current('joota', Math.round(s.score));
        }
        return;
      }

      const speed = isKids ? 28 : 22;
      const step = speed * dt;
      s.progress = Math.min(100, s.progress + step);
      s.score += step * 2.2;
      setProgress(s.progress);
      setScore(Math.round(s.score));

      if (s.progress >= 100 && !s.reported) {
        s.reported = true;
        s.sneaking = false;
        setSneaking(false);
        const finalScore = Math.round(s.score) + 150;
        setScore(finalScore);
        sfx.playWin();
        setStatus('won');
        onFinishRef.current('joota', finalScore);
      }
    }
  }, status === 'playing');

  const reset = () => {
    simRef.current = {
      progress: 0,
      score: 0,
      guardState: 'sleeping',
      guardTimer: 1.9,
      sneaking: false,
      reported: false,
    };
    setProgress(0);
    setGuardState('sleeping');
    setSneaking(false);
    setScore(0);
    setExcuse('');
    setStatus('playing');
  };

  const guardBanner = {
    sleeping: {
      cls: 'bg-emerald-600/95 border-emerald-300/60 text-white',
      txt:
        lang === 'gu'
          ? '😴 કાકા ઊંઘે છે! ધીમેથી આગળ વધો!'
          : '😴 COAST CLEAR! HOLD TO SNEAK!',
    },
    turning: {
      cls: 'bg-amber-500 border-yellow-200 text-red-950 animate-pulse',
      txt:
        lang === 'gu'
          ? '⚠️ ચેતવણી! કાકા ફરી રહ્યા છે...'
          : '⚠️ WARNING! KAKA IS TURNING...',
    },
    looking: {
      cls: 'bg-red-600 border-red-200 text-white shadow-lg shadow-red-600/40',
      txt:
        lang === 'gu'
          ? '👀 કાકા જોઈ રહ્યા છે! હલશો નહીં!'
          : '👀 KAKA IS LOOKING! FREEZE!',
    },
  }[guardState];

  return (
    <GameShell
      lang={lang}
      icon="👞"
      title={lang === 'gu' ? 'જૂતા ચુપાઈ (Joota Heist)' : 'Joota Chupai Heist'}
      subtitle={
        lang === 'gu'
          ? 'દબાવી રાખીને આગળ વધો • કાકા જુએ ત્યારે છોડી દો!'
          : 'Hold to sneak • Release when Kaka turns!'
      }
      score={score}
      bestScore={bestScore}
      kidsMode={kidsMode}
      muted={muted}
      paused={status === 'paused'}
      themeClass="from-purple-950 via-red-950 to-amber-950"
      onToggleMute={onToggleMute}
      onTogglePause={
        status === 'playing' || status === 'paused'
          ? () => setStatus((s) => (s === 'playing' ? 'paused' : 'playing'))
          : undefined
      }
      onClose={onClose}
      footer={
        <button
          type="button"
          onPointerDown={() => status === 'playing' && setHold(true)}
          onPointerUp={() => setHold(false)}
          onPointerLeave={() => setHold(false)}
          onPointerCancel={() => setHold(false)}
          className={`w-full h-20 sm:h-24 rounded-2xl font-black text-lg sm:text-xl tracking-wide shadow-lg cursor-pointer transition-all active:scale-95 flex items-center justify-center gap-2 touch-none ${
            sneaking
              ? 'bg-emerald-400 text-emerald-950 ring-4 ring-emerald-200/60'
              : 'bg-gradient-to-r from-amber-400 to-yellow-500 text-red-950'
          }`}
        >
          {sneaking
            ? lang === 'gu'
              ? '🥷 ધીમેથી ચાલો છો...'
              : '🥷 SNEAKING...'
            : lang === 'gu'
            ? '👇 દબાવી રાખો (HOLD TO SNEAK)'
            : '👇 HOLD TO SNEAK'}
        </button>
      }
    >
      <div className="relative flex-1 rounded-2xl border-2 border-amber-400/35 bg-black/40 p-4 flex flex-col justify-between items-center overflow-hidden">
        {/* Guard Spotlight Effect */}
        {guardState === 'looking' && (
          <div
            className="absolute inset-0 bg-red-600/20 pointer-events-none transition-opacity"
            aria-hidden="true"
          />
        )}

        {/* Guard Status Banner */}
        <div
          className={`relative z-10 w-full py-3 px-4 rounded-2xl border text-center font-black text-sm sm:text-base transition-all ${guardBanner.cls}`}
        >
          {guardBanner.txt}
        </div>

        {/* Visual Kaka Watcher */}
        <div className="relative z-10 my-auto flex flex-col items-center">
          <div
            className={`w-24 h-24 rounded-full flex items-center justify-center text-5xl border-4 transition-all duration-300 ${
              guardState === 'looking'
                ? 'bg-red-700/80 border-red-200 scale-110 shadow-[0_0_40px_rgba(239,68,68,0.6)]'
                : guardState === 'turning'
                ? 'bg-amber-500/80 border-yellow-200 rotate-12'
                : 'bg-emerald-900/60 border-emerald-400/50'
            }`}
          >
            {guardState === 'looking' ? '🧐' : guardState === 'turning' ? '🤔' : '😴'}
          </div>
          <span className="mt-2 text-xs font-bold uppercase tracking-widest text-amber-300 tabular-nums">
            {Math.round(progress)}% {lang === 'gu' ? 'મોજડી સુધી' : 'TO MOJARI'}
          </span>
        </div>

        {/* Stealth Runner Track */}
        <div className="relative z-10 w-full space-y-2 pb-1">
          <div className="relative w-full h-11 flex items-center">
            <div
              className="absolute text-3xl transition-transform duration-75"
              style={{ left: `calc(${Math.min(88, progress)}% )` }}
            >
              {sneaking ? '🏃‍♀️' : '🥷'}
            </div>
            <div className="absolute right-0 text-3xl">👞✨</div>
          </div>
          <div className="w-full h-4 bg-white/10 rounded-full overflow-hidden p-0.5 border border-amber-400/40">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {status === 'paused' && (
          <GameOverlay
            lang={lang}
            emoji="⏸️"
            title={lang === 'gu' ? 'ગેમ થોભાવી છે' : 'Paused'}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ચાલુ રાખો' : 'Resume'}
            onPrimary={() => setStatus('playing')}
            secondaryLabel={lang === 'gu' ? 'ફરી શરૂ કરો' : 'Restart'}
            onSecondary={reset}
          />
        )}

        {(status === 'won' || status === 'caught') && (
          <GameOverlay
            lang={lang}
            emoji={status === 'won' ? '🏆' : '😅'}
            title={
              status === 'won'
                ? lang === 'gu'
                  ? 'મોજડી ચોરાઈ ગઈ! વાહ!'
                  : 'Mojari Stolen! Saali Squad Wins!'
                : lang === 'gu'
                ? 'કાકાએ પકડી લીધા!'
                : 'Caught by Alert Kaka!'
            }
            message={
              status === 'won'
                ? lang === 'gu'
                  ? 'મયંક પાસેથી ₹૧૧,૦૦૧ શગુન પાકું!'
                  : 'Mynk owes ₹11,001 Shagun!'
                : excuse
            }
            score={score}
            bestScore={Math.max(bestScore, score)}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ફરી રમો' : 'Try Again'}
            onPrimary={reset}
            secondaryLabel={lang === 'gu' ? 'બહાર જાઓ' : 'Exit'}
            onSecondary={onClose}
          />
        )}
      </div>
    </GameShell>
  );
}
