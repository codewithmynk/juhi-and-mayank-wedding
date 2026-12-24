import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Radar } from 'lucide-react';
import { sfx } from '../utils/audio';
import GameShell, { GameOverlay } from './shared/GameShell';
import { clamp, useLatestRef, useSafeTimeouts } from './shared/gameHelpers';
import { useGameLoop } from './shared/useGameLoop';

const CRATE_COORDS = [
  { id: 1, x: 20, y: 24 },
  { id: 2, x: 80, y: 24 },
  { id: 3, x: 50, y: 47 },
  { id: 4, x: 22, y: 68 },
  { id: 5, x: 78, y: 68 },
];

function createCrates() {
  const mojdiIdx = Math.floor(Math.random() * CRATE_COORDS.length);
  return CRATE_COORDS.map((c, i) => ({ ...c, hasMojdi: i === mojdiIdx, opened: false }));
}

export default function MojdiRoyaleGame({
  lang = 'gu',
  teamSide,
  kidsMode,
  bestScore = 0,
  muted,
  onToggleMute,
  onFinish,
  onClose,
}) {
  const [pos, setPos] = useState({ x: 50, y: 84 });
  const [guard, setGuard] = useState({ x: 50, y: 16 });
  const [crates, setCrates] = useState(() => createCrates());
  const [zoneRadius, setZoneRadius] = useState(48); // shrinking safe zone (%)
  const [radarPing, setRadarPing] = useState(false);
  const [radarCooldown, setRadarCooldown] = useState(0);
  const [score, setScore] = useState(0);
  const [toast, setToast] = useState('');
  const [status, setStatus] = useState('playing'); // playing | paused | won | caught

  const simRef = useRef({
    pos: { x: 50, y: 84 },
    guard: { x: 50, y: 16 },
    crates: crates,
    input: { x: 0, y: 0 },
    zoneRadius: 48,
    radarCd: 0,
    score: 0,
    reported: false,
  });

  const kidsRef = useLatestRef(kidsMode);
  const langRef = useLatestRef(lang);
  const onFinishRef = useLatestRef(onFinish);
  const { setSafeTimeout, clearAllTimeouts } = useSafeTimeouts();

  const flashToast = useCallback(
    (msg) => {
      setToast(msg);
      setSafeTimeout(() => setToast(''), 1200);
    },
    [setSafeTimeout]
  );

  const setDir = useCallback((x, y) => {
    simRef.current.input = { x, y };
  }, []);

  const triggerRadar = useCallback(() => {
    const s = simRef.current;
    if (status !== 'playing' || s.radarCd > 0) return;
    sfx.init();
    sfx.playTone(880, 'sine', 0.22, 0.12);
    s.radarCd = kidsRef.current ? 3.5 : 5.5;
    setRadarCooldown(Math.ceil(s.radarCd));
    setRadarPing(true);
    setSafeTimeout(() => setRadarPing(false), 1800);
  }, [status, kidsRef, setSafeTimeout]);

  // Keyboard arrow/WASD support
  useEffect(() => {
    const pressed = new Set();
    const sync = () => {
      const x =
        (pressed.has('ArrowRight') || pressed.has('KeyD') ? 1 : 0) -
        (pressed.has('ArrowLeft') || pressed.has('KeyA') ? 1 : 0);
      const y =
        (pressed.has('ArrowDown') || pressed.has('KeyS') ? 1 : 0) -
        (pressed.has('ArrowUp') || pressed.has('KeyW') ? 1 : 0);
      setDir(x, y);
    };
    const down = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        triggerRadar();
        return;
      }
      pressed.add(e.code);
      sync();
    };
    const up = (e) => {
      pressed.delete(e.code);
      sync();
    };
    const blur = () => {
      pressed.clear();
      setDir(0, 0);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', blur);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', blur);
    };
  }, [setDir, triggerRadar]);

  useGameLoop((dt) => {
    const s = simRef.current;
    const isKids = kidsRef.current;

    // Smooth continuous player motion
    const pSpeed = 46;
    if (s.input.x !== 0 || s.input.y !== 0) {
      const len = Math.hypot(s.input.x, s.input.y) || 1;
      s.pos = {
        x: clamp(s.pos.x + (s.input.x / len) * pSpeed * dt, 8, 92),
        y: clamp(s.pos.y + (s.input.y / len) * pSpeed * dt, 10, 90),
      };
      setPos(s.pos);
    }

    // Smooth shrinking mandap safe zone
    s.zoneRadius = Math.max(24, s.zoneRadius - (isKids ? 0.5 : 0.9) * dt);
    setZoneRadius(s.zoneRadius);

    // Radar cooldown
    if (s.radarCd > 0) {
      s.radarCd = Math.max(0, s.radarCd - dt);
      setRadarCooldown(Math.ceil(s.radarCd));
    }

    // Guard chase runs continuously (never freezes when player taps!)
    const gSpeed = isKids ? 14 : 23;
    const dx = s.pos.x - s.guard.x;
    const dy = s.pos.y - s.guard.y;
    const gDist = Math.hypot(dx, dy) || 1;
    s.guard = {
      x: s.guard.x + (dx / gDist) * gSpeed * dt,
      y: s.guard.y + (dy / gDist) * gSpeed * dt,
    };
    setGuard(s.guard);

    // Crate pickup check
    let cratesDirty = false;
    const nextCrates = s.crates.map((c) => {
      if (!c.opened && Math.hypot(c.x - s.pos.x, c.y - s.pos.y) < 11) {
        cratesDirty = true;
        if (c.hasMojdi) {
          if (!s.reported) {
            s.reported = true;
            s.score += 200;
            setScore(s.score);
            sfx.playWin();
            setStatus('won');
            onFinishRef.current('royale', s.score);
          }
        } else {
          s.score += 30;
          setScore(s.score);
          sfx.playCollect();
          flashToast(langRef.current === 'gu' ? 'લાડુ મળ્યા! +30' : 'Ladoo Loot! +30');
        }
        return { ...c, opened: true };
      }
      return c;
    });
    if (cratesDirty) {
      s.crates = nextCrates;
      setCrates(nextCrates);
    }

    // Caught check
    if (!s.reported && Math.hypot(s.guard.x - s.pos.x, s.guard.y - s.pos.y) < 8) {
      s.reported = true;
      sfx.playHit();
      setStatus('caught');
      onFinishRef.current('royale', s.score);
    }
  }, status === 'playing');

  const restart = () => {
    clearAllTimeouts();
    const fresh = createCrates();
    simRef.current = {
      pos: { x: 50, y: 84 },
      guard: { x: 50, y: 16 },
      crates: fresh,
      input: { x: 0, y: 0 },
      zoneRadius: 48,
      radarCd: 0,
      score: 0,
      reported: false,
    };
    setPos({ x: 50, y: 84 });
    setGuard({ x: 50, y: 16 });
    setCrates(fresh);
    setZoneRadius(48);
    setRadarPing(false);
    setRadarCooldown(0);
    setScore(0);
    setToast('');
    setStatus('playing');
  };

  const holdPad = (dx, dy) => ({
    onPointerDown: () => {
      sfx.init();
      setDir(dx, dy);
    },
    onPointerUp: () => setDir(0, 0),
    onPointerLeave: () => setDir(0, 0),
    onPointerCancel: () => setDir(0, 0),
  });

  return (
    <GameShell
      lang={lang}
      icon="🪂"
      title={lang === 'gu' ? 'મોજડી રોયલ (BGMI)' : 'Mojdi Royale: Mandap Drop'}
      subtitle={
        lang === 'gu'
          ? 'બોક્સ ખોલો અને મયંકની મોજડી શોધો!'
          : 'Hold arrows to move • Tap Radar to scan!'
      }
      score={score}
      bestScore={bestScore}
      kidsMode={kidsMode}
      muted={muted}
      paused={status === 'paused'}
      themeClass="from-emerald-950 via-stone-950 to-amber-950"
      onToggleMute={onToggleMute}
      onTogglePause={
        status === 'playing' || status === 'paused'
          ? () => setStatus((st) => (st === 'playing' ? 'paused' : 'playing'))
          : undefined
      }
      onClose={onClose}
      footer={
        <div className="grid grid-cols-5 gap-2 h-18">
          <button
            type="button"
            {...holdPad(-1, 0)}
            className="rounded-2xl bg-amber-400 text-red-950 font-black flex items-center justify-center cursor-pointer active:scale-90 touch-none"
          >
            <ArrowLeft className="w-6 h-6 stroke-[3]" />
          </button>
          <button
            type="button"
            {...holdPad(0, -1)}
            className="rounded-2xl bg-amber-400 text-red-950 font-black flex items-center justify-center cursor-pointer active:scale-90 touch-none"
          >
            <ArrowUp className="w-6 h-6 stroke-[3]" />
          </button>
          <button
            type="button"
            {...holdPad(0, 1)}
            className="rounded-2xl bg-amber-400 text-red-950 font-black flex items-center justify-center cursor-pointer active:scale-90 touch-none"
          >
            <ArrowDown className="w-6 h-6 stroke-[3]" />
          </button>
          <button
            type="button"
            {...holdPad(1, 0)}
            className="rounded-2xl bg-amber-400 text-red-950 font-black flex items-center justify-center cursor-pointer active:scale-90 touch-none"
          >
            <ArrowRight className="w-6 h-6 stroke-[3]" />
          </button>
          <button
            type="button"
            onPointerDown={triggerRadar}
            disabled={radarCooldown > 0}
            className={`rounded-2xl font-black text-[10px] flex flex-col items-center justify-center touch-none cursor-pointer transition ${
              radarCooldown > 0
                ? 'bg-emerald-900/60 text-emerald-300/60'
                : 'bg-emerald-400 text-emerald-950 active:scale-90'
            }`}
          >
            <Radar className="w-5 h-5" />
            {radarCooldown > 0 ? `${radarCooldown}s` : 'RADAR'}
          </button>
        </div>
      }
    >
      <div className="relative flex-1 rounded-2xl border-2 border-emerald-400/40 bg-emerald-950/65 overflow-hidden touch-none">
        {/* Shrinking Mandap Safe-Zone Ring */}
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-dashed border-pink-400/55 pointer-events-none transition-all duration-150"
          style={{ width: `${zoneRadius * 2}%`, aspectRatio: '1' }}
          aria-hidden="true"
        />

        {crates.map((c) => {
          const pinged = radarPing && c.hasMojdi && !c.opened;
          return (
            <div
              key={c.id}
              style={{ left: `${c.x}%`, top: `${c.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 text-2xl transition-transform ${
                pinged ? 'scale-125 animate-bounce drop-shadow-[0_0_16px_rgba(52,211,153,0.9)]' : ''
              }`}
            >
              {c.opened ? (c.hasMojdi ? '👞✨' : '✅') : pinged ? '🎯' : '📦'}
            </div>
          );
        })}

        {/* Guard */}
        <div
          style={{ left: `${guard.x}%`, top: `${guard.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl pointer-events-none"
        >
          🕵️
        </div>

        {/* Player */}
        <div
          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl drop-shadow-lg pointer-events-none"
        >
          🥷
        </div>

        {toast && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-amber-400 text-red-950 font-black text-xs shadow-lg">
            {toast}
          </div>
        )}

        {status === 'paused' && (
          <GameOverlay
            lang={lang}
            emoji="⏸️"
            title={lang === 'gu' ? 'ગેમ થોભાવી છે' : 'Paused'}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ચાલુ રાખો' : 'Resume'}
            onPrimary={() => setStatus('playing')}
            secondaryLabel={lang === 'gu' ? 'ફરી શરૂ કરો' : 'Restart'}
            onSecondary={restart}
          />
        )}

        {(status === 'won' || status === 'caught') && (
          <GameOverlay
            lang={lang}
            emoji={status === 'won' ? '🍗🏆' : '🚨'}
            title={
              status === 'won'
                ? lang === 'gu'
                  ? 'વિનર વિનર જલેબી-ફાફડા ડિનર!'
                  : 'Winner Winner Jalebi Fafda Dinner!'
                : lang === 'gu'
                ? 'કઝિન પેટ્રોલે પકડી લીધા!'
                : 'Spotted by Cousin Patrol!'
            }
            score={score}
            bestScore={Math.max(bestScore, score)}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ફરી રમો' : 'Drop Again'}
            onPrimary={restart}
            secondaryLabel={lang === 'gu' ? 'બહાર જાઓ' : 'Exit'}
            onSecondary={onClose}
          />
        )}
      </div>
    </GameShell>
  );
}
