import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, RotateCcw, Trophy, X } from 'lucide-react';
import { sfx } from '../utils/audio';

// ============================================================================
// 3. GAME 1: JAAN DASH (ONE-TAP ENDLESS RUNNER)
// ============================================================================
export default function JaanDashGame({ teamSide, kidsMode, onFinish, onClose }) {
  const canvasRef = useRef(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const stateRef = useRef({
    y: 190,
    vy: 0,
    jumps: 0,
    jumpBuffer: 0,
    shield: true,
    obstacles: [],
    items: [],
    particles: [],
    popups: [],
    frame: 0,
    score: 0,
    active: true,
  });

  const triggerJump = () => {
    const s = stateRef.current;
    if (!s.active) return;
    s.jumpBuffer = 8;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const groundY = 230;
    const speed = kidsMode ? 3.8 : 5.4;

    const loop = () => {
      const s = stateRef.current;
      if (!s.active) return;
      s.frame++;

      // Background
      const grad = ctx.createLinearGradient(0, 0, 0, 300);
      grad.addColorStop(0, '#4a0404');
      grad.addColorStop(1, '#991b1b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 360, 300);

      // Decorative Toran
      ctx.fillStyle = '#f59e0b';
      for (let x = -(s.frame * 2) % 36; x < 360; x += 36) {
        ctx.beginPath();
        ctx.arc(x + 18, 12, 14, 0, Math.PI);
        ctx.fill();
      }

      // Ground
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(0, groundY, 360, 70);
      ctx.fillStyle = '#d97706';
      ctx.fillRect(0, groundY, 360, 6);

      // Jump buffering & physics
      if (s.jumpBuffer > 0) {
        s.jumpBuffer--;
        if (s.jumps < 2) {
          s.vy = kidsMode ? -11.5 : -12.2;
          s.jumps++;
          s.jumpBuffer = 0;
          sfx.playJump();
        }
      }

      s.vy += 0.58;
      s.y += s.vy;
      if (s.y >= groundY - 40) {
        s.y = groundY - 40;
        s.vy = 0;
        s.jumps = 0;
      }

      // Spawn obstacles & sweets
      const spawnRate = kidsMode ? 115 : 85;
      if (s.frame % spawnRate === 0) {
        const types = ['🥁', '🚗', '🎺'];
        s.obstacles.push({
          x: 380,
          emoji: types[Math.floor(Math.random() * types.length)],
        });
      }
      if (s.frame % 55 === 0) {
        const loot = Math.random() > 0.25 ? { e: '🟡', pts: 15 } : { e: '🧧', pts: 30 };
        s.items.push({
          x: 380,
          y: groundY - 45 - Math.random() * 85,
          ...loot,
        });
      }

      // Update & draw sweets
      s.items = s.items.filter((it) => {
        it.x -= speed;
        ctx.font = '26px sans-serif';
        ctx.fillText(it.e, it.x, it.y);
        if (Math.abs(it.x - 65) < 30 && Math.abs(it.y - (s.y + 20)) < 32) {
          s.score += it.pts;
          setScore(s.score);
          sfx.playCollect();
          s.popups.push({ x: 75, y: s.y, text: `+${it.pts}`, life: 25 });
          return false;
        }
        return it.x > -30;
      });

      // Update & draw obstacles
      s.obstacles = s.obstacles.filter((ob) => {
        ob.x -= speed;
        ctx.font = '32px sans-serif';
        ctx.fillText(ob.emoji, ob.x, groundY - 6);

        // Forgiving hitbox
        if (Math.abs(ob.x - 62) < 22 && s.y + 34 > groundY - 24) {
          if (s.shield) {
            s.shield = false;
            sfx.playHit();
            s.popups.push({ x: 65, y: s.y - 10, text: 'SHIELD!', life: 30 });
            return false;
          } else {
            s.active = false;
            sfx.playHit();
            setGameOver(true);
            onFinish('jaan', s.score);
          }
        }
        if (ob.x < 55 && !ob.passed) {
          ob.passed = true;
          s.score += 10;
          setScore(s.score);
        }
        return ob.x > -40;
      });

      // Draw Groom on Ghodi
      ctx.font = '38px sans-serif';
      ctx.fillText('🏇', 48, s.y + 34);
      if (s.shield) {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(68, s.y + 20, 26, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Floating popups
      s.popups = s.popups.filter((p) => {
        p.y -= 1.2;
        p.life--;
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 15px sans-serif';
        ctx.fillText(p.text, p.x, p.y);
        return p.life > 0;
      });

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [kidsMode]);

  const restart = () => {
    stateRef.current = {
      y: 190,
      vy: 0,
      jumps: 0,
      jumpBuffer: 0,
      shield: true,
      obstacles: [],
      items: [],
      particles: [],
      popups: [],
      frame: 0,
      score: 0,
      active: true,
    };
    setScore(0);
    setGameOver(false);
  };

  return (
    <div className="flex flex-col h-full bg-red-950 text-amber-50 p-3 select-none">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏇</span>
          <div>
            <h3 className="font-bold text-amber-300 text-base leading-tight">Jaan Dash</h3>
            <p className="text-[11px] text-amber-200/75">Tap anywhere to double-jump!</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-amber-500 text-red-950 font-black text-sm">
            {score} pts
          </span>
          <button onClick={onClose} className="p-2 rounded-full bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div
        onPointerDown={triggerJump}
        className="relative flex-1 flex items-center justify-center rounded-2xl overflow-hidden border-2 border-amber-500/40 touch-none"
      >
        <canvas ref={canvasRef} width={360} height={300} className="w-full h-full object-cover" />
        {gameOver && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center p-4 text-center">
            <div className="text-4xl mb-2">🎊</div>
            <h4 className="text-xl font-black text-amber-300">Jaan Reached the Gate!</h4>
            <p className="text-sm text-amber-100 mt-1">
              +{score} pts added to {teamSide === 'var' ? 'Var Paksh' : 'Kanya Paksh'}!
            </p>
            <button
              onClick={restart}
              className="mt-4 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 text-red-950 font-black text-base flex items-center gap-2 shadow-lg active:scale-95"
            >
              <RotateCcw className="w-5 h-5" /> Play Again
            </button>
          </div>
        )}
      </div>

      <button
        onPointerDown={triggerJump}
        className="mt-3 h-20 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-red-950 font-black text-xl tracking-wide shadow-lg active:scale-95 flex items-center justify-center gap-2 touch-none"
      >
        <ArrowUp className="w-7 h-7 stroke-[3]" /> TAP TO JUMP!
      </button>
    </div>
  );
}

