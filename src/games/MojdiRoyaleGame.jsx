import React, { useState, useEffect } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Radar, RotateCcw, Trophy, X } from 'lucide-react';
import { sfx } from '../utils/audio';

// ============================================================================
// 8. GAME 6: MOJDI ROYALE - MANDAP DROP (BGMI STYLE TOP-DOWN HUNT)
// ============================================================================
export default function MojdiRoyaleGame({ teamSide, kidsMode, onFinish, onClose }) {
  const [pos, setPos] = useState({ x: 50, y: 80 });
  const [crates, setCrates] = useState(() => [
    { id: 1, x: 20, y: 25, hasMojdi: false, opened: false },
    { id: 2, x: 78, y: 22, hasMojdi: false, opened: false },
    { id: 3, x: 50, y: 45, hasMojdi: true, opened: false },
    { id: 4, x: 22, y: 65, hasMojdi: false, opened: false },
    { id: 5, x: 80, y: 68, hasMojdi: false, opened: false },
  ]);
  const [guard, setGuard] = useState({ x: 50, y: 20 });
  const [radarPing, setRadarPing] = useState(false);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState('playing'); // playing | won | caught

  useEffect(() => {
    if (status !== 'playing') return;
    const timer = setInterval(() => {
      setGuard((g) => {
        const step = kidsMode ? 2.2 : 3.6;
        const dx = pos.x - g.x;
        const dy = pos.y - g.y;
        const dist = Math.hypot(dx, dy) || 1;
        const nx = g.x + (dx / dist) * step;
        const ny = g.y + (dy / dist) * step;
        if (Math.hypot(nx - pos.x, ny - pos.y) < 8) {
          sfx.playHit();
          setStatus('caught');
          onFinish('royale', score);
        }
        return { x: nx, y: ny };
      });
    }, 180);
    return () => clearInterval(timer);
  }, [pos, status, kidsMode, score]);

  const move = (dx, dy) => {
    if (status !== 'playing') return;
    setPos((p) => {
      const nx = Math.max(8, Math.min(92, p.x + dx));
      const ny = Math.max(10, Math.min(90, p.y + dy));
      setCrates((prev) =>
        prev.map((c) => {
          if (!c.opened && Math.hypot(c.x - nx, c.y - ny) < 12) {
            if (c.hasMojdi) {
              sfx.playWin();
              const winPts = score + 200;
              setScore(winPts);
              setStatus('won');
              onFinish('royale', winPts);
            } else {
              sfx.playCollect();
              setScore((s) => s + 30);
            }
            return { ...c, opened: true };
          }
          return c;
        })
      );
      return { x: nx, y: ny };
    });
  };

  const triggerRadar = () => {
    sfx.playTone(880, 'sine', 0.2, 0.12);
    setRadarPing(true);
    setTimeout(() => setRadarPing(false), 1800);
  };

  const restart = () => {
    const mojdiIdx = Math.floor(Math.random() * 5);
    setPos({ x: 50, y: 82 });
    setGuard({ x: 50, y: 18 });
    setCrates(
      [
        { id: 1, x: 20, y: 25 },
        { id: 2, x: 78, y: 22 },
        { id: 3, x: 50, y: 45 },
        { id: 4, x: 22, y: 65 },
        { id: 5, x: 80, y: 68 },
      ].map((c, i) => ({ ...c, hasMojdi: i === mojdiIdx, opened: false }))
    );
    setScore(0);
    setStatus('playing');
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-emerald-950 via-stone-950 to-amber-950 text-amber-50 p-3 select-none">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">🪂</span>
          <div>
            <h3 className="font-bold text-amber-300 text-base leading-tight">
              Mojdi Royale: Mandap Drop
            </h3>
            <p className="text-[11px] text-amber-200/75">
              Loot golden boxes to find Mynk's Mojdi!
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-amber-400 text-red-950 font-black text-sm">
            {score} pts
          </span>
          <button onClick={onClose} className="p-2 rounded-full bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Haveli Map */}
      <div className="relative flex-1 rounded-2xl border-2 border-emerald-400/40 bg-emerald-950/60 overflow-hidden">
        <div className="absolute inset-4 rounded-full border-2 border-dashed border-pink-400/40 pointer-events-none" />

        {crates.map((c) => (
          <div
            key={c.id}
            style={{ left: `${c.x}%`, top: `${c.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl transition-transform"
          >
            {c.opened ? (c.hasMojdi ? '👞✨' : '✅') : radarPing && c.hasMojdi ? '🎯' : '📦'}
          </div>
        ))}

        {/* Guard */}
        <div
          style={{ left: `${guard.x}%`, top: `${guard.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl transition-all duration-150"
        >
          🕵️
        </div>

        {/* Player */}
        <div
          style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl transition-all duration-100"
        >
          🥷
        </div>

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center">
            <div className="text-5xl mb-2">{status === 'won' ? '🍗🏆' : '🚨'}</div>
            <h4 className="text-xl font-black text-amber-300">
              {status === 'won'
                ? 'Winner Winner Jalebi Fafda Dinner!'
                : 'Spotted by Cousin Patrol!'}
            </h4>
            <p className="text-sm text-amber-100 mt-1">
              +{score} pts earned for {teamSide === 'var' ? 'Var Paksh' : 'Kanya Paksh'}!
            </p>
            <button
              onClick={restart}
              className="mt-4 px-6 py-3.5 rounded-2xl bg-amber-400 text-red-950 font-black text-base flex items-center gap-2 active:scale-95"
            >
              <RotateCcw className="w-5 h-5" /> Drop Again
            </button>
          </div>
        )}
      </div>

      {/* Mobile D-Pad + Radar */}
      <div className="grid grid-cols-5 gap-2 mt-3 h-20">
        <button
          onPointerDown={() => move(-10, 0)}
          className="rounded-2xl bg-amber-400 text-red-950 font-black flex items-center justify-center active:scale-90 touch-none"
        >
          <ArrowLeft className="w-7 h-7 stroke-[3]" />
        </button>
        <button
          onPointerDown={() => move(0, -10)}
          className="rounded-2xl bg-amber-400 text-red-950 font-black flex items-center justify-center active:scale-90 touch-none"
        >
          <ArrowUp className="w-7 h-7 stroke-[3]" />
        </button>
        <button
          onPointerDown={() => move(0, 10)}
          className="rounded-2xl bg-amber-400 text-red-950 font-black flex items-center justify-center active:scale-90 touch-none"
        >
          <ArrowDown className="w-7 h-7 stroke-[3]" />
        </button>
        <button
          onPointerDown={() => move(10, 0)}
          className="rounded-2xl bg-amber-400 text-red-950 font-black flex items-center justify-center active:scale-90 touch-none"
        >
          <ArrowRight className="w-7 h-7 stroke-[3]" />
        </button>
        <button
          onPointerDown={triggerRadar}
          className="rounded-2xl bg-emerald-400 text-emerald-950 font-black text-[10px] flex flex-col items-center justify-center active:scale-90 touch-none"
        >
          <Radar className="w-6 h-6" />
          RADAR
        </button>
      </div>
    </div>
  );
}

