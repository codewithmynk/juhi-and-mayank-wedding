import React, { useState, useEffect, useRef } from 'react';
import { Music, RotateCcw, Trophy, X } from 'lucide-react';
import { sfx } from '../utils/audio';

// ============================================================================
// 5. GAME 3: GARBA BEAT DROP (3-LANE RHYTHM TAPPING)
// ============================================================================
export default function GarbaBeatGame({ teamSide, kidsMode, onFinish, onClose }) {
  const [notes, setNotes] = useState([]);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [done, setDone] = useState(false);
  const nextId = useRef(1);

  useEffect(() => {
    if (done) return;
    const spawnMs = kidsMode ? 780 : 540;
    const spawner = setInterval(() => {
      sfx.playDhol();
      setNotes((prev) => [
        ...prev,
        { id: nextId.current++, lane: Math.floor(Math.random() * 3), y: 0 },
      ]);
    }, spawnMs);

    const mover = setInterval(() => {
      setNotes((prev) =>
        prev
          .map((n) => ({ ...n, y: n.y + (kidsMode ? 4.5 : 6.2) }))
          .filter((n) => n.y < 108)
      );
    }, 45);

    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setDone(true);
          sfx.playWin();
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    return () => {
      clearInterval(spawner);
      clearInterval(mover);
      clearInterval(timer);
    };
  }, [done, kidsMode]);

  useEffect(() => {
    if (done) onFinish('garba', score);
  }, [done]);

  const tapLane = (lane) => {
    if (done) return;
    sfx.playTaali();
    let hit = false;
    setNotes((prev) =>
      prev.filter((n) => {
        if (!hit && n.lane === lane && n.y >= 62 && n.y <= 104) {
          hit = true;
          return false;
        }
        return true;
      })
    );
    if (hit) {
      setCombo((c) => c + 1);
      setScore((s) => s + (combo >= 8 ? 30 : 15));
    } else {
      setCombo(0);
    }
  };

  const restart = () => {
    setNotes([]);
    setScore(0);
    setCombo(0);
    setTimeLeft(30);
    setDone(false);
  };

  const laneColors = ['bg-rose-500', 'bg-amber-400', 'bg-emerald-500'];
  const laneLabels = ['👏 TAALI', '🥢 DANDIYA', '💃 GHUMMAR'];

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-pink-950 via-red-950 to-amber-950 text-amber-50 p-3 select-none">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">💃</span>
          <div>
            <h3 className="font-bold text-amber-300 text-base leading-tight">Garba Beat Drop</h3>
            <p className="text-[11px] text-amber-200/75">
              Time: {timeLeft}s • Streak: {combo}x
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

      <div className="relative flex-1 rounded-2xl border-2 border-amber-400/30 bg-black/40 overflow-hidden grid grid-cols-3">
        {[0, 1, 2].map((lane) => (
          <div
            key={lane}
            onPointerDown={() => tapLane(lane)}
            className="relative border-r border-white/10 last:border-r-0 h-full"
          >
            {/* Target Ring */}
            <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-14 h-14 rounded-full border-4 border-dashed border-amber-300/70 flex items-center justify-center text-xs text-amber-200/70">
              HIT
            </div>
            {notes
              .filter((n) => n.lane === lane)
              .map((n) => (
                <div
                  key={n.id}
                  style={{ top: `${n.y}%` }}
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl"
                >
                  {lane === 0 ? '👏' : lane === 1 ? '🥢' : '🪔'}
                </div>
              ))}
          </div>
        ))}

        {done && (
          <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center">
            <div className="text-5xl mb-2">🕺💃</div>
            <h4 className="text-xl font-black text-amber-300">Navratri Superstar!</h4>
            <p className="text-sm text-amber-100 mt-1">
              +{score} pts earned for {teamSide === 'var' ? 'Var Paksh' : 'Kanya Paksh'}!
            </p>
            <button
              onClick={restart}
              className="mt-4 px-6 py-3.5 rounded-2xl bg-amber-400 text-red-950 font-black text-base flex items-center gap-2 active:scale-95"
            >
              <RotateCcw className="w-5 h-5" /> Dance Again
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 mt-3 h-20">
        {[0, 1, 2].map((lane) => (
          <button
            key={lane}
            onPointerDown={() => tapLane(lane)}
            className={`${laneColors[lane]} text-red-950 font-black text-xs sm:text-sm rounded-2xl shadow-lg active:scale-90 flex flex-col items-center justify-center touch-none`}
          >
            {laneLabels[lane]}
          </button>
        ))}
      </div>
    </div>
  );
}

