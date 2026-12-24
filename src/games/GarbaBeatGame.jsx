import React, { useCallback, useEffect, useRef, useState } from 'react';
import { sfx } from '../utils/audio';
import GameShell, { GameOverlay } from './shared/GameShell';
import { useLatestRef, useSafeTimeouts } from './shared/gameHelpers';
import { useGameLoop } from './shared/useGameLoop';

const ROUND_SECONDS = 30;
const HIT_Y = 84; // target ring center (%)

const LANE_META = [
  { icon: '👏', labelGu: 'તાળી', labelEn: 'TAALI', key: 'A', bg: 'bg-rose-500' },
  { icon: '🥢', labelGu: 'દાંડિયા', labelEn: 'DANDIYA', key: 'S', bg: 'bg-amber-400' },
  { icon: '🪔', labelGu: 'ઘૂમર', labelEn: 'GHUMMAR', key: 'D', bg: 'bg-emerald-500' },
];

export default function GarbaBeatGame({
  lang = 'gu',
  teamSide,
  kidsMode,
  bestScore = 0,
  muted,
  onToggleMute,
  onFinish,
  onClose,
}) {
  const [notes, setNotes] = useState([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS);
  const [flash, setFlash] = useState([false, false, false]);
  const [judgment, setJudgment] = useState(null); // { text, color, id }
  const [phase, setPhase] = useState('playing'); // playing | paused | done

  const simRef = useRef({
    notes: [],
    nextId: 1,
    spawnTimer: 0.35,
    timeLeft: ROUND_SECONDS,
    score: 0,
    combo: 0,
    reported: false,
    beatIdx: 0,
  });

  const kidsRef = useLatestRef(kidsMode);
  const onFinishRef = useLatestRef(onFinish);
  const { setSafeTimeout } = useSafeTimeouts();

  const showJudge = useCallback((text, color) => {
    setJudgment({ text, color, id: Date.now() + Math.random() });
  }, []);

  const tapLane = useCallback(
    (lane) => {
      if (phase !== 'playing') return;
      sfx.init();
      sfx.playTaali();

      setFlash((prev) => prev.map((v, i) => (i === lane ? true : v)));
      setSafeTimeout(() => {
        setFlash((prev) => prev.map((v, i) => (i === lane ? false : v)));
      }, 120);

      const s = simRef.current;
      let bestIdx = -1;
      let bestDist = Infinity;

      s.notes.forEach((n, idx) => {
        if (n.lane !== lane) return;
        const d = Math.abs(n.y - HIT_Y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });

      const perfectWindow = kidsRef.current ? 11 : 8;
      const goodWindow = kidsRef.current ? 22 : 16;

      if (bestIdx !== -1 && bestDist <= goodWindow) {
        s.notes.splice(bestIdx, 1);
        s.combo += 1;
        const mult = s.combo >= 12 ? 3 : s.combo >= 6 ? 2 : 1;
        const isPerfect = bestDist <= perfectWindow;
        const pts = (isPerfect ? 20 : 12) * mult;
        s.score += pts;
        setNotes([...s.notes]);
        setCombo(s.combo);
        setScore(s.score);
        showJudge(
          isPerfect ? `PERFECT +${pts}` : `GOOD +${pts}`,
          isPerfect ? 'text-emerald-300' : 'text-amber-300'
        );
      } else {
        s.combo = 0;
        setCombo(0);
        showJudge('MISS', 'text-rose-400');
      }
    },
    [phase, kidsRef, showJudge, setSafeTimeout]
  );

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') tapLane(0);
      else if (e.code === 'KeyS' || e.code === 'ArrowDown') tapLane(1);
      else if (e.code === 'KeyD' || e.code === 'ArrowRight') tapLane(2);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [tapLane]);

  useGameLoop((dt) => {
    const s = simRef.current;
    const isKids = kidsRef.current;

    s.timeLeft = Math.max(0, s.timeLeft - dt);
    setTimeLeft(Math.ceil(s.timeLeft));

    // Spawn beats in a musical Tran-Taali pattern
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      sfx.playDhol();
      const pattern = [0, 1, 2, 1, 0, 2, 1, 2];
      const lane =
        Math.random() < 0.72
          ? pattern[s.beatIdx % pattern.length]
          : Math.floor(Math.random() * 3);
      s.beatIdx++;
      s.notes.push({ id: s.nextId++, lane, y: -4 });
      s.spawnTimer = isKids ? 0.78 : Math.max(0.42, 0.58 - (ROUND_SECONDS - s.timeLeft) * 0.004);
    }

    const fallSpeed = isKids ? 50 : 68;
    let missed = false;
    s.notes = s.notes.filter((n) => {
      n.y += fallSpeed * dt;
      if (n.y > 106) {
        missed = true;
        return false;
      }
      return true;
    });

    if (missed && s.combo > 0) {
      s.combo = 0;
      setCombo(0);
    }

    setNotes([...s.notes]);

    if (s.timeLeft <= 0 && !s.reported) {
      s.reported = true;
      sfx.playWin();
      setPhase('done');
      onFinishRef.current('garba', s.score);
    }
  }, phase === 'playing');

  const restart = () => {
    simRef.current = {
      notes: [],
      nextId: 1,
      spawnTimer: 0.35,
      timeLeft: ROUND_SECONDS,
      score: 0,
      combo: 0,
      reported: false,
      beatIdx: 0,
    };
    setNotes([]);
    setScore(0);
    setCombo(0);
    setTimeLeft(ROUND_SECONDS);
    setJudgment(null);
    setPhase('playing');
  };

  const mult = combo >= 12 ? 3 : combo >= 6 ? 2 : 1;

  return (
    <GameShell
      lang={lang}
      icon="💃"
      title={lang === 'gu' ? 'ગરબા બીટ ડ્રોપ' : 'Garba Beat Drop'}
      subtitle={
        lang === 'gu'
          ? `સમય: ${timeLeft}s • સ્ટ્રીક: ${combo}x (${mult}x પોઈન્ટ)`
          : `Time: ${timeLeft}s • Streak: ${combo}x (${mult}x)`
      }
      score={score}
      bestScore={bestScore}
      kidsMode={kidsMode}
      muted={muted}
      paused={phase === 'paused'}
      themeClass="from-pink-950 via-red-950 to-amber-950"
      onToggleMute={onToggleMute}
      onTogglePause={
        phase !== 'done'
          ? () => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))
          : undefined
      }
      onClose={onClose}
      footer={
        <div className="grid grid-cols-3 gap-2 h-20">
          {LANE_META.map((m, lane) => (
            <button
              key={lane}
              type="button"
              onPointerDown={() => tapLane(lane)}
              className={`${m.bg} text-red-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg cursor-pointer active:scale-90 flex flex-col items-center justify-center touch-none transition-transform ${
                flash[lane] ? 'brightness-125 scale-95 ring-4 ring-white/70' : ''
              }`}
            >
              <span className="text-xl">{m.icon}</span>
              <span>{lang === 'gu' ? m.labelGu : m.labelEn}</span>
            </button>
          ))}
        </div>
      }
    >
      {/* Timer Progress Bar */}
      <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-2 shrink-0">
        <div
          className="h-full bg-gradient-to-r from-rose-400 via-amber-400 to-emerald-400 transition-all duration-150"
          style={{ width: `${(timeLeft / ROUND_SECONDS) * 100}%` }}
        />
      </div>

      {/* 3-Lane Garba Highway */}
      <div className="relative flex-1 rounded-2xl border-2 border-amber-400/35 bg-black/45 overflow-hidden grid grid-cols-3 touch-none">
        {[0, 1, 2].map((lane) => (
          <div
            key={lane}
            onPointerDown={() => tapLane(lane)}
            className={`relative border-r border-white/10 last:border-r-0 h-full transition-colors ${
              flash[lane] ? 'bg-amber-300/20' : ''
            }`}
          >
            {/* Target Hit Ring */}
            <div
              className={`absolute left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-4 flex items-center justify-center text-[10px] font-black transition-all ${
                flash[lane]
                  ? 'border-white scale-115 text-white bg-amber-400/30'
                  : 'border-dashed border-amber-300/75 text-amber-200/70'
              }`}
              style={{ top: `${HIT_Y}%` }}
            >
              {LANE_META[lane].icon}
            </div>

            {notes
              .filter((n) => n.lane === lane)
              .map((n) => {
                const scale = 0.78 + (n.y / 100) * 0.35;
                return (
                  <div
                    key={n.id}
                    style={{
                      top: `${n.y}%`,
                      transform: `translate(-50%, -50%) scale(${scale})`,
                    }}
                    className="absolute left-1/2 text-3xl drop-shadow-[0_4px_10px_rgba(247,226,168,0.5)] pointer-events-none"
                  >
                    {LANE_META[lane].icon}
                  </div>
                );
              })}
          </div>
        ))}

        {/* Judgment Toast */}
        {judgment && phase === 'playing' && (
          <div
            key={judgment.id}
            className={`pointer-events-none absolute top-[45%] left-1/2 -translate-x-1/2 font-black text-xl drop-shadow-lg ${judgment.color}`}
          >
            {judgment.text}
          </div>
        )}

        {phase === 'paused' && (
          <GameOverlay
            lang={lang}
            emoji="⏸️"
            title={lang === 'gu' ? 'ગેમ થોભાવી છે' : 'Paused'}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ચાલુ રાખો' : 'Resume'}
            onPrimary={() => setPhase('playing')}
            secondaryLabel={lang === 'gu' ? 'ફરી શરૂ કરો' : 'Restart'}
            onSecondary={restart}
          />
        )}

        {phase === 'done' && (
          <GameOverlay
            lang={lang}
            emoji="🕺💃"
            title={lang === 'gu' ? 'નવરાત્રિ સુપરસ્ટાર!' : 'Navratri Superstar!'}
            score={score}
            bestScore={Math.max(bestScore, score)}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ફરી રમો' : 'Dance Again'}
            onPrimary={restart}
            secondaryLabel={lang === 'gu' ? 'બહાર જાઓ' : 'Exit'}
            onSecondary={onClose}
          />
        )}
      </div>
    </GameShell>
  );
}
