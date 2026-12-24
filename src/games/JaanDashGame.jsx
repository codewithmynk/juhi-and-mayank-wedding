import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUp, Shield } from 'lucide-react';
import { sfx } from '../utils/audio';
import GameShell, { GameOverlay } from './shared/GameShell';
import { pick, rand, useLatestRef } from './shared/gameHelpers';
import { useGameLoop } from './shared/useGameLoop';

const LOGIC_W = 420;
const LOGIC_H = 320;
const GROUND_Y = 250;
const PLAYER_X = 76;
const GRAVITY = 1580;

function createInitialState() {
  return {
    y: GROUND_Y - 40,
    vy: 0,
    jumps: 0,
    coyote: 0,
    jumpBuffer: 0,
    shield: true,
    invuln: 0,
    obstacles: [],
    items: [],
    particles: [],
    popups: [],
    spawnTimer: 1.0,
    itemTimer: 0.7,
    scroll: 0,
    elapsed: 0,
    score: 0,
    hitFlash: 0,
  };
}

export default function JaanDashGame({
  lang = 'gu',
  teamSide,
  kidsMode,
  bestScore = 0,
  muted,
  onToggleMute,
  onFinish,
  onClose,
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef(createInitialState());
  const reportedRef = useRef(false);

  const [score, setScore] = useState(0);
  const [shieldOn, setShieldOn] = useState(true);
  const [phase, setPhase] = useState('playing'); // playing | paused | over

  const kidsRef = useLatestRef(kidsMode);
  const onFinishRef = useLatestRef(onFinish);

  // Sync HiDPI backing store so canvas is razor-sharp on Retina phones
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGIC_W * dpr;
    canvas.height = LOGIC_H * dpr;
    const ctx = canvas.getContext('2d');
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const triggerJump = useCallback(() => {
    if (phase !== 'playing') return;
    sfx.init();
    stateRef.current.jumpBuffer = 0.14;
  }, [phase]);

  // Keyboard support
  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
        e.preventDefault();
        triggerJump();
      } else if (e.code === 'KeyP') {
        setPhase((p) => (p === 'playing' ? 'paused' : p === 'paused' ? 'playing' : p));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerJump]);

  const spawnBurst = (s, x, y, color, count = 10) => {
    for (let i = 0; i < count; i++) {
      const a = rand(0, Math.PI * 2);
      const sp = rand(60, 190);
      s.particles.push({
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        r: rand(2.5, 5),
        color,
        life: rand(0.35, 0.65),
        maxLife: 0.65,
      });
    }
  };

  useGameLoop((dt) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const s = stateRef.current;
    const isKids = kidsRef.current;
    s.elapsed += dt;

    // Progressive gentle speed ramp
    const baseSpeed = isKids ? 205 : 275;
    const speed = Math.min(isKids ? 300 : 420, baseSpeed + s.elapsed * (isKids ? 3.5 : 6.5));
    s.scroll += speed * dt;
    if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);
    if (s.hitFlash > 0) s.hitFlash = Math.max(0, s.hitFlash - dt * 2.5);

    // Coyote time + jump buffering
    const grounded = s.y >= GROUND_Y - 40;
    if (grounded) s.coyote = 0.1;
    else s.coyote = Math.max(0, s.coyote - dt);

    if (s.jumpBuffer > 0) {
      s.jumpBuffer = Math.max(0, s.jumpBuffer - dt);
      if (s.coyote > 0 || s.jumps < 2) {
        s.vy = isKids ? -590 : -625;
        s.jumps = s.coyote > 0 ? 1 : s.jumps + 1;
        s.coyote = 0;
        s.jumpBuffer = 0;
        sfx.playJump();
        spawnBurst(s, PLAYER_X + 6, s.y + 38, '#fde68a', 6);
      }
    }

    s.vy += GRAVITY * dt;
    s.y += s.vy * dt;
    if (s.y >= GROUND_Y - 40) {
      s.y = GROUND_Y - 40;
      s.vy = 0;
      s.jumps = 0;
    }

    // Spawners
    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      const emoji = pick(['🥁', '🎺', '🚗', '🥁']);
      s.obstacles.push({ x: LOGIC_W + 40, emoji, passed: false });
      s.spawnTimer = isKids ? rand(1.35, 2.0) : rand(0.95, 1.55);
    }

    s.itemTimer -= dt;
    if (s.itemTimer <= 0) {
      const rare = Math.random() < 0.28;
      s.items.push({
        x: LOGIC_W + 30,
        y: GROUND_Y - rand(58, 155),
        emoji: rare ? '🧧' : '🟡',
        pts: rare ? 30 : 15,
      });
      s.itemTimer = rand(0.65, 1.2);
    }

    // Update items
    const nextItems = [];
    for (const it of s.items) {
      it.x -= speed * dt;
      if (Math.hypot(it.x - PLAYER_X, it.y - (s.y + 18)) < 36) {
        s.score += it.pts;
        setScore(s.score);
        sfx.playCollect();
        spawnBurst(s, it.x, it.y, '#facc15', 8);
        s.popups.push({ x: it.x, y: it.y - 8, text: `+${it.pts}`, color: '#fde047', life: 0.7 });
      } else if (it.x > -40) {
        nextItems.push(it);
      }
    }
    s.items = nextItems;

    // Update obstacles
    const nextObs = [];
    let died = false;
    for (const ob of s.obstacles) {
      ob.x -= speed * dt;
      const hitX = Math.abs(ob.x - PLAYER_X) < 22;
      const hitY = s.y + 38 > GROUND_Y - 26;

      if (hitX && hitY && s.invuln <= 0) {
        if (s.shield) {
          s.shield = false;
          s.invuln = 1.1;
          s.hitFlash = 0.9;
          setShieldOn(false);
          sfx.playHit();
          spawnBurst(s, PLAYER_X + 4, s.y + 20, '#34d399', 16);
          s.popups.push({
            x: PLAYER_X,
            y: s.y - 12,
            text: lang === 'gu' ? 'કવચ તૂટ્યું!' : 'SHIELD SAVED!',
            color: '#6ee7b7',
            life: 0.9,
          });
          continue;
        }
        died = true;
        s.hitFlash = 1;
        sfx.playHit();
        spawnBurst(s, PLAYER_X + 4, s.y + 20, '#fb7185', 22);
        break;
      }

      if (!ob.passed && ob.x < PLAYER_X - 24) {
        ob.passed = true;
        s.score += 10;
        setScore(s.score);
      }
      if (ob.x > -50) nextObs.push(ob);
    }
    s.obstacles = nextObs;

    // Update particles & popups
    s.particles = s.particles.filter((pt) => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 420 * dt;
      pt.life -= dt;
      return pt.life > 0;
    });
    s.popups = s.popups.filter((pp) => {
      pp.y -= 48 * dt;
      pp.life -= dt;
      return pp.life > 0;
    });

    // ===================== RENDER SCENE =====================
    const sky = ctx.createLinearGradient(0, 0, 0, LOGIC_H);
    sky.addColorStop(0, '#3c0711');
    sky.addColorStop(0.55, '#7c1425');
    sky.addColorStop(1, '#a61c30');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);

    // Subtle stars & moon
    ctx.fillStyle = 'rgba(247, 226, 168, 0.25)';
    ctx.beginPath();
    ctx.arc(348, 66, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(348, 66, 20, 0, Math.PI * 2);
    ctx.fill();

    // Parallax haveli domes
    ctx.fillStyle = 'rgba(74, 7, 17, 0.45)';
    const domeOffset = (s.scroll * 0.22) % 140;
    for (let x = -domeOffset - 70; x < LOGIC_W + 140; x += 140) {
      ctx.fillRect(x, 176, 92, 74);
      ctx.beginPath();
      ctx.arc(x + 46, 176, 34, Math.PI, 0);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x + 12, 176, 12, Math.PI, 0);
      ctx.arc(x + 80, 176, 12, Math.PI, 0);
      ctx.fill();
    }

    // Scrolling festive toran
    const toranOff = (s.scroll * 0.55) % 42;
    for (let x = -toranOff; x < LOGIC_W + 42; x += 42) {
      ctx.fillStyle = '#2d6a36';
      ctx.beginPath();
      ctx.moveTo(x + 12, 12);
      ctx.quadraticCurveTo(x + 21, 38, x + 21, 40);
      ctx.quadraticCurveTo(x + 21, 38, x + 30, 12);
      ctx.fill();
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(x + 21, 12, 10, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(x + 21, 12, 5, 0, Math.PI);
      ctx.fill();
    }

    // Royal road ground
    ctx.fillStyle = '#f5e1b8';
    ctx.fillRect(0, GROUND_Y, LOGIC_W, LOGIC_H - GROUND_Y);
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(0, GROUND_Y, LOGIC_W, 7);
    ctx.fillStyle = 'rgba(139, 21, 38, 0.14)';
    const tileOff = s.scroll % 44;
    for (let x = -tileOff; x < LOGIC_W + 44; x += 44) {
      ctx.fillRect(x, GROUND_Y + 18, 22, 5);
    }

    // Draw items
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const it of s.items) {
      const bob = Math.sin(s.elapsed * 6 + it.x * 0.05) * 4;
      ctx.font = '26px sans-serif';
      ctx.fillText(it.emoji, it.x, it.y + bob);
    }

    // Draw obstacles
    for (const ob of s.obstacles) {
      ctx.font = '34px sans-serif';
      ctx.fillText(ob.emoji, ob.x, GROUND_Y - 14);
    }

    // Ground shadow under groom
    const heightRatio = Math.max(0.25, 1 - (GROUND_Y - 40 - s.y) / 140);
    ctx.fillStyle = `rgba(74, 7, 17, ${0.28 * heightRatio})`;
    ctx.beginPath();
    ctx.ellipse(PLAYER_X, GROUND_Y + 6, 22 * heightRatio, 6 * heightRatio, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw Groom on Ghodi (flip horizontally so rider faces right!)
    ctx.save();
    if (s.invuln > 0 && Math.floor(s.invuln * 14) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.translate(PLAYER_X, s.y + 20);
    ctx.rotate(grounded ? Math.sin(s.scroll * 0.08) * 0.05 : -0.1);
    ctx.scale(-1, 1);
    ctx.font = '42px sans-serif';
    ctx.fillText('🏇', 0, 0);
    ctx.restore();

    // Shield bubble
    if (s.shield) {
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
      ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(PLAYER_X, s.y + 18, 29, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Particles
    for (const pt of s.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Popups
    for (const pp of s.popups) {
      ctx.globalAlpha = Math.max(0, pp.life / 0.8);
      ctx.fillStyle = pp.color;
      ctx.font = 'bold 16px sans-serif';
      ctx.fillText(pp.text, pp.x, pp.y);
    }
    ctx.globalAlpha = 1;

    // Hit flash
    if (s.hitFlash > 0) {
      ctx.fillStyle = `rgba(244, 63, 94, ${s.hitFlash * 0.32})`;
      ctx.fillRect(0, 0, LOGIC_W, LOGIC_H);
    }

    if (died && !reportedRef.current) {
      reportedRef.current = true;
      setPhase('over');
      onFinishRef.current('jaan', s.score);
    }
  }, phase === 'playing');

  const restart = () => {
    stateRef.current = createInitialState();
    reportedRef.current = false;
    setScore(0);
    setShieldOn(true);
    setPhase('playing');
  };

  return (
    <GameShell
      lang={lang}
      icon="🏇"
      title={lang === 'gu' ? 'જાન ડેશ (Jaan Dash)' : 'Jaan Dash Runner'}
      subtitle={
        lang === 'gu'
          ? 'ડબલ જમ્પ માટે ટૅપ કરો • લાડુ ભેગા કરો'
          : 'Tap anywhere or Space to double-jump!'
      }
      score={score}
      bestScore={bestScore}
      kidsMode={kidsMode}
      muted={muted}
      paused={phase === 'paused'}
      badge={
        shieldOn ? (
          <span className="inline-flex items-center gap-1 text-emerald-300">
            <Shield className="w-3 h-3" /> ON
          </span>
        ) : undefined
      }
      onToggleMute={onToggleMute}
      onTogglePause={
        phase !== 'over'
          ? () => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))
          : undefined
      }
      onClose={onClose}
      footer={
        <button
          type="button"
          onPointerDown={triggerJump}
          className="w-full h-16 sm:h-20 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-red-950 font-black text-lg tracking-wide shadow-lg cursor-pointer active:scale-95 flex items-center justify-center gap-2 touch-none"
        >
          <ArrowUp className="w-6 h-6 stroke-[3]" />
          {lang === 'gu' ? 'કૂદવા માટે ટૅપ કરો!' : 'TAP TO JUMP!'}
        </button>
      }
    >
      <div
        onPointerDown={triggerJump}
        className="relative flex-1 rounded-2xl overflow-hidden border-2 border-amber-500/40 bg-[#3c0711] touch-none flex items-center justify-center"
      >
        <canvas
          ref={canvasRef}
          className="w-full h-full object-contain"
        />

        {phase === 'paused' && (
          <GameOverlay
            lang={lang}
            emoji="⏸️"
            title={lang === 'gu' ? 'ગેમ થોભાવી છે' : 'Paused'}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ચાલુ રાખો' : 'Resume'}
            onPrimary={() => setPhase('playing')}
            secondaryLabel={lang === 'gu' ? 'ફરીથી શરૂ કરો' : 'Restart'}
            onSecondary={restart}
          />
        )}

        {phase === 'over' && (
          <GameOverlay
            lang={lang}
            emoji="🎊"
            title={lang === 'gu' ? 'જાન માંડવે પહોંચી ગઈ!' : 'Jaan Reached the Gate!'}
            score={score}
            bestScore={Math.max(bestScore, score)}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ફરી રમો' : 'Play Again'}
            onPrimary={restart}
            secondaryLabel={lang === 'gu' ? 'બહાર જાઓ' : 'Exit'}
            onSecondary={onClose}
          />
        )}
      </div>
    </GameShell>
  );
}
