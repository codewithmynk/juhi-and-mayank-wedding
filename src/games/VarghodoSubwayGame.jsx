import React, { useState, useEffect, useRef } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, RotateCcw, Trophy, X } from 'lucide-react';
import { sfx } from '../utils/audio';

// ============================================================================
// 7. GAME 5: VARGHODO SUBWAY DASH (3-LANE SUBWAY SURFERS STYLE)
// ============================================================================
export default function VarghodoSubwayGame({ teamSide, kidsMode, onFinish, onClose }) {
  const [lane, setLane] = useState(1); // 0, 1, 2
  const [action, setAction] = useState('run'); // run | jump | slide
  const [items, setItems] = useState([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const touchStart = useRef(null);
  const idRef = useRef(1);

  const moveLane = (dir) => {
    if (gameOver) return;
    sfx.playLane();
    setLane((l) => Math.max(0, Math.min(2, l + dir)));
  };

  const doJump = () => {
    if (gameOver || action !== 'run') return;
    sfx.playJump();
    setAction('jump');
    setTimeout(() => setAction('run'), 580);
  };

  const doSlide = () => {
    if (gameOver || action !== 'run') return;
    sfx.playLane();
    setAction('slide');
    setTimeout(() => setAction('run'), 580);
  };

  useEffect(() => {
    if (gameOver) return;
    const spawnMs = kidsMode ? 950 : 680;
    const spawner = setInterval(() => {
      const r = Math.random();
      const kind = r < 0.45 ? 'sweet' : r < 0.75 ? 'dhol' : 'toran';
      setItems((prev) => [
        ...prev,
        { id: idRef.current++, lane: Math.floor(Math.random() * 3), y: 0, kind },
      ]);
    }, spawnMs);

    const ticker = setInterval(() => {
      setItems((prev) => {
        const next = [];
        for (const it of prev) {
          const ny = it.y + (kidsMode ? 5.5 : 7.5);
          if (ny >= 76 && ny <= 92 && it.lane === lane) {
            if (it.kind === 'sweet') {
              sfx.playCollect();
              setScore((s) => s + 20);
              continue;
            } else if (it.kind === 'dhol' && action === 'jump') {
              setScore((s) => s + 15);
              continue;
            } else if (it.kind === 'toran' && action === 'slide') {
              setScore((s) => s + 15);
              continue;
            } else {
              sfx.playHit();
              setGameOver(true);
              onFinish('subway', score);
              return prev;
            }
          }
          if (ny < 105) next.push({ ...it, y: ny });
          else setScore((s) => s + 5);
        }
        return next;
      });
    }, 50);

    return () => {
      clearInterval(spawner);
      clearInterval(ticker);
    };
  }, [gameOver, lane, action, kidsMode, score]);

  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 24) {
      moveLane(dx > 0 ? 1 : -1);
    } else if (Math.abs(dy) > 24) {
      dy < 0 ? doJump() : doSlide();
    }
    touchStart.current = null;
  };

  const restart = () => {
    setLane(1);
    setAction('run');
    setItems([]);
    setScore(0);
    setGameOver(false);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-orange-950 via-red-950 to-stone-950 text-amber-50 p-3 select-none">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏃‍♂️</span>
          <div>
            <h3 className="font-bold text-amber-300 text-base leading-tight">
              Varghodo Subway Dash
            </h3>
            <p className="text-[11px] text-amber-200/75">
              Jump over 🥁 Dhol • Slide under 🏮 Toran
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

      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative flex-1 rounded-2xl border-2 border-amber-400/35 bg-gradient-to-b from-amber-900/40 to-red-950 overflow-hidden grid grid-cols-3 touch-none"
      >
        {[0, 1, 2].map((l) => (
          <div key={l} className="relative border-r border-amber-300/15 last:border-r-0">
            {items
              .filter((it) => it.lane === l)
              .map((it) => (
                <div
                  key={it.id}
                  style={{ top: `${it.y}%` }}
                  className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-3xl"
                >
                  {it.kind === 'sweet' ? '🥨' : it.kind === 'dhol' ? '🥁' : '🏮'}
                </div>
              ))}

            {lane === l && (
              <div
                className={`absolute bottom-[8%] left-1/2 -translate-x-1/2 transition-all duration-150 ${
                  action === 'jump'
                    ? '-translate-y-8 scale-125'
                    : action === 'slide'
                    ? 'scale-y-50 translate-y-2'
                    : ''
                }`}
              >
                <div className="text-4xl">🤴</div>
              </div>
            )}
          </div>
        ))}

        {gameOver && (
          <div className="absolute inset-0 bg-black/85 flex flex-col items-center justify-center p-4 text-center">
            <div className="text-5xl mb-2">🎺</div>
            <h4 className="text-xl font-black text-amber-300">Baraat Traffic Jam!</h4>
            <p className="text-sm text-amber-100 mt-1">
              +{score} pts added to {teamSide === 'var' ? 'Var Paksh' : 'Kanya Paksh'}!
            </p>
            <button
              onClick={restart}
              className="mt-4 px-6 py-3.5 rounded-2xl bg-amber-400 text-red-950 font-black text-base flex items-center gap-2 active:scale-95"
            >
              <RotateCcw className="w-5 h-5" /> Run Again
            </button>
          </div>
        )}
      </div>

      {/* Giant 4-Button Mobile Pad */}
      <div className="grid grid-cols-4 gap-2 mt-3 h-20">
        <button
          onPointerDown={() => moveLane(-1)}
          className="rounded-2xl bg-amber-400 text-red-950 font-black flex flex-col items-center justify-center active:scale-90 touch-none"
        >
          <ArrowLeft className="w-6 h-6 stroke-[3]" />
          <span className="text-[10px]">LEFT</span>
        </button>
        <button
          onPointerDown={doJump}
          className="rounded-2xl bg-emerald-400 text-emerald-950 font-black flex flex-col items-center justify-center active:scale-90 touch-none"
        >
          <ArrowUp className="w-6 h-6 stroke-[3]" />
          <span className="text-[10px]">JUMP</span>
        </button>
        <button
          onPointerDown={doSlide}
          className="rounded-2xl bg-sky-400 text-sky-950 font-black flex flex-col items-center justify-center active:scale-90 touch-none"
        >
          <ArrowDown className="w-6 h-6 stroke-[3]" />
          <span className="text-[10px]">SLIDE</span>
        </button>
        <button
          onPointerDown={() => moveLane(1)}
          className="rounded-2xl bg-amber-400 text-red-950 font-black flex flex-col items-center justify-center active:scale-90 touch-none"
        >
          <ArrowRight className="w-6 h-6 stroke-[3]" />
          <span className="text-[10px]">RIGHT</span>
        </button>
      </div>
    </div>
  );
}

