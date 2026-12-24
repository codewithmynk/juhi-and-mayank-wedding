import React, { useState, useEffect, useRef } from 'react';
import { Eye, EyeOff, RotateCcw, Trophy, X } from 'lucide-react';
import { sfx } from '../utils/audio';

// ============================================================================
// 4. GAME 2: JOOTA CHUPAI HEIST (HOLD TO SNEAK)
// ============================================================================
export default function JootaChupaiGame({ teamSide, kidsMode, onFinish, onClose }) {
  const [progress, setProgress] = useState(0);
  const [guardLooking, setGuardLooking] = useState(false);
  const [sneaking, setSneaking] = useState(false);
  const [status, setStatus] = useState('playing'); // playing | caught | won
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (status !== 'playing') return;
    const cycleMs = kidsMode ? 2400 : 1650;
    const interval = setInterval(() => {
      setGuardLooking((prev) => {
        const next = !prev;
        if (next) sfx.playTone(520, 'square', 0.08, 0.06);
        return next;
      });
    }, cycleMs);
    return () => clearInterval(interval);
  }, [status, kidsMode]);

  useEffect(() => {
    if (status !== 'playing') return;
    const tick = setInterval(() => {
      if (sneaking) {
        if (guardLooking) {
          sfx.playHit();
          setStatus('caught');
          onFinish('joota', score);
        } else {
          setProgress((p) => {
            const next = Math.min(100, p + (kidsMode ? 4.2 : 3.2));
            setScore((s) => s + 3);
            if (next >= 100) {
              sfx.playWin();
              const bonus = 150;
              setScore((s) => {
                onFinish('joota', s + bonus);
                return s + bonus;
              });
              setStatus('won');
            }
            return next;
          });
        }
      }
    }, 80);
    return () => clearInterval(tick);
  }, [sneaking, guardLooking, status, kidsMode]);

  const reset = () => {
    setProgress(0);
    setGuardLooking(false);
    setSneaking(false);
    setStatus('playing');
    setScore(0);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-purple-950 via-red-950 to-amber-950 text-amber-50 p-3 select-none">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">👞</span>
          <div>
            <h3 className="font-bold text-amber-300 text-base leading-tight">Joota Chupai Heist</h3>
            <p className="text-[11px] text-amber-200/75">Hold to sneak • Release when Kaka looks!</p>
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

      <div className="relative flex-1 rounded-2xl border-2 border-amber-400/30 bg-black/35 p-4 flex flex-col justify-between items-center overflow-hidden">
        {/* Guard Status */}
        <div
          className={`w-full py-3 px-4 rounded-2xl text-center font-black text-base transition-all ${
            guardLooking
              ? 'bg-red-600 text-white animate-pulse shadow-lg shadow-red-600/40'
              : 'bg-emerald-600/90 text-white'
          }`}
        >
          {guardLooking ? '👀 KAKA IS LOOKING! FREEZE!' : '😴 COAST CLEAR! SNEAK NOW!'}
        </div>

        {/* Pedestal & Runner Track */}
        <div className="w-full my-auto space-y-4">
          <div className="flex justify-between items-center px-2 text-3xl">
            <span>🥷</span>
            <span className="text-xs font-bold uppercase tracking-widest text-amber-300">
              {Math.round(progress)}% TO MOJARI
            </span>
            <span>👞✨</span>
          </div>

          <div className="w-full h-6 bg-white/10 rounded-full overflow-hidden p-1 border border-amber-400/40">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-400 to-emerald-400 transition-all duration-75"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {status !== 'playing' && (
          <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-5 text-center">
            <div className="text-5xl mb-2">{status === 'won' ? '🏆' : '😅'}</div>
            <h4 className="text-xl font-black text-amber-300">
              {status === 'won' ? 'Mojari Stolen! Saali Squad Wins!' : 'Caught by Alert Kaka!'}
            </h4>
            <p className="text-xs text-amber-100 mt-1 max-w-xs">
              {status === 'won'
                ? `Mynk owes ₹11,001 Shagun! +${score} pts added!`
                : 'AI Excuse: "Kaka, I was just checking if the Mojari fits properly!"'}
            </p>
            <button
              onClick={reset}
              className="mt-4 px-6 py-3.5 rounded-2xl bg-amber-400 text-red-950 font-black text-base flex items-center gap-2 active:scale-95"
            >
              <RotateCcw className="w-5 h-5" /> Try Again
            </button>
          </div>
        )}
      </div>

      <button
        onPointerDown={() => {
          sfx.init();
          setSneaking(true);
        }}
        onPointerUp={() => setSneaking(false)}
        onPointerLeave={() => setSneaking(false)}
        className={`mt-3 h-24 rounded-2xl font-black text-xl tracking-wide shadow-lg transition-transform active:scale-95 flex items-center justify-center gap-2 touch-none ${
          sneaking
            ? 'bg-emerald-400 text-emerald-950'
            : 'bg-gradient-to-r from-amber-400 to-yellow-500 text-red-950'
        }`}
      >
        {sneaking ? '🥷 SNEAKING...' : '👇 HOLD TO SNEAK'}
      </button>
    </div>
  );
}

