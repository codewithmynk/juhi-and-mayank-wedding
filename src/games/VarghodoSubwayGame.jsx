import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Shield } from 'lucide-react';
import { sfx } from '../utils/audio';
import GameShell, { GameOverlay } from './shared/GameShell';
import { clamp, rand, useLatestRef, useSafeTimeouts } from './shared/gameHelpers';
import { useGameLoop } from './shared/useGameLoop';

export default function VarghodoSubwayGame({
  lang = 'gu',
  teamSide,
  kidsMode,
  bestScore = 0,
  muted,
  onToggleMute,
  onFinish,
  onClose,
}) {
  const [lane, setLane] = useState(1);
  const [action, setAction] = useState('run'); // run | jump | slide
  const [items, setItems] = useState([]);
  const [popups, setPopups] = useState([]);
  const [score, setScore] = useState(0);
  const [shieldOn, setShieldOn] = useState(kidsMode);
  const [phase, setPhase] = useState('playing'); // playing | paused | over

  const touchStart = useRef(null);
  const simRef = useRef({
    lane: 1,
    action: 'run',
    items: [],
    popups: [],
    nextId: 1,
    spawnTimer: 0.55,
    elapsed: 0,
    score: 0,
    shield: kidsMode,
    invuln: 0,
    reported: false,
  });

  const kidsRef = useLatestRef(kidsMode);
  const onFinishRef = useLatestRef(onFinish);
  const { setSafeTimeout, clearAllTimeouts } = useSafeTimeouts();

  const moveLane = useCallback(
    (dir) => {
      if (phase !== 'playing') return;
      sfx.init();
      const next = clamp(simRef.current.lane + dir, 0, 2);
      if (next !== simRef.current.lane) {
        sfx.playLane();
        simRef.current.lane = next;
        setLane(next);
      }
    },
    [phase]
  );

  const doJump = useCallback(() => {
    if (phase !== 'playing' || simRef.current.action !== 'run') return;
    sfx.init();
    sfx.playJump();
    simRef.current.action = 'jump';
    setAction('jump');
    setSafeTimeout(() => {
      simRef.current.action = 'run';
      setAction('run');
    }, 560);
  }, [phase, setSafeTimeout]);

  const doSlide = useCallback(() => {
    if (phase !== 'playing' || simRef.current.action !== 'run') return;
    sfx.init();
    sfx.playLane();
    simRef.current.action = 'slide';
    setAction('slide');
    setSafeTimeout(() => {
      simRef.current.action = 'run';
      setAction('run');
    }, 560);
  }, [phase, setSafeTimeout]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') moveLane(-1);
      else if (e.code === 'ArrowRight' || e.code === 'KeyD') moveLane(1);
      else if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
        e.preventDefault();
        doJump();
      } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
        e.preventDefault();
        doSlide();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moveLane, doJump, doSlide]);

  useGameLoop((dt) => {
    const s = simRef.current;
    const isKids = kidsRef.current;
    s.elapsed += dt;
    if (s.invuln > 0) s.invuln = Math.max(0, s.invuln - dt);

    const speed = Math.min(isKids ? 62 : 95, (isKids ? 42 : 58) + s.elapsed * 0.9);

    s.spawnTimer -= dt;
    if (s.spawnTimer <= 0) {
      const r = Math.random();
      const kind = r < 0.46 ? 'sweet' : r < 0.74 ? 'dhol' : 'toran';
      s.items.push({
        id: s.nextId++,
        lane: Math.floor(Math.random() * 3),
        y: -5,
        kind,
        handled: false,
      });
      s.spawnTimer = isKids ? rand(0.75, 1.15) : rand(0.48, 0.85);
    }

    const pushPopup = (l, text, color) => {
      s.popups.push({ id: s.nextId++, lane: l, text, color, life: 0.7 });
    };

    const nextItems = [];
    let died = false;

    for (const it of s.items) {
      it.y += speed * dt;

      if (!it.handled && it.y >= 76 && it.y <= 91 && it.lane === s.lane) {
        it.handled = true;
        if (it.kind === 'sweet') {
          s.score += 20;
          setScore(s.score);
          sfx.playCollect();
          pushPopup(it.lane, '+20', 'text-yellow-300');
          continue;
        }
        if (it.kind === 'dhol' && s.action === 'jump') {
          s.score += 15;
          setScore(s.score);
          pushPopup(it.lane, 'JUMP +15', 'text-emerald-300');
          continue;
        }
        if (it.kind === 'toran' && s.action === 'slide') {
          s.score += 15;
          setScore(s.score);
          pushPopup(it.lane, 'SLIDE +15', 'text-sky-300');
          continue;
        }
        if (s.invuln <= 0) {
          if (s.shield) {
            s.shield = false;
            s.invuln = 1.1;
            setShieldOn(false);
            sfx.playHit();
            pushPopup(it.lane, 'SHIELD!', 'text-emerald-300');
            continue;
          }
          died = true;
          sfx.playHit();
          break;
        }
      }

      if (it.y < 108) {
        nextItems.push(it);
      } else if (it.kind !== 'sweet') {
        s.score += 5;
        setScore(s.score);
      }
    }

    s.items = nextItems;
    s.popups = s.popups.filter((pp) => {
      pp.life -= dt;
      return pp.life > 0;
    });

    setItems([...s.items]);
    setPopups([...s.popups]);

    if (died && !s.reported) {
      s.reported = true;
      setPhase('over');
      onFinishRef.current('subway', s.score);
    }
  }, phase === 'playing');

  const onTouchStart = (e) => {
    const pt = e.touches[0];
    touchStart.current = { x: pt.clientX, y: pt.clientY };
  };

  const onTouchEnd = (e) => {
    if (!touchStart.current) return;
    const pt = e.changedTouches[0];
    const dx = pt.clientX - touchStart.current.x;
    const dy = pt.clientY - touchStart.current.y;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 22) {
      moveLane(dx > 0 ? 1 : -1);
    } else if (Math.abs(dy) > 22) {
      dy < 0 ? doJump() : doSlide();
    }
    touchStart.current = null;
  };

  const restart = () => {
    clearAllTimeouts();
    simRef.current = {
      lane: 1,
      action: 'run',
      items: [],
      popups: [],
      nextId: 1,
      spawnTimer: 0.55,
      elapsed: 0,
      score: 0,
      shield: kidsMode,
      invuln: 0,
      reported: false,
    };
    setLane(1);
    setAction('run');
    setItems([]);
    setPopups([]);
    setScore(0);
    setShieldOn(kidsMode);
    setPhase('playing');
  };

  return (
    <GameShell
      lang={lang}
      icon="🏃‍♂️"
      title={lang === 'gu' ? 'વરઘોડો સબવે ડેશ' : 'Varghodo Subway Dash'}
      subtitle={
        lang === 'gu'
          ? '🥁 ઢોલ કૂદો • 🏮 તોરણ નીચેથી સરકો'
          : 'Swipe or use arrows • Jump 🥁 • Slide 🏮'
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
      themeClass="from-orange-950 via-red-950 to-stone-950"
      onToggleMute={onToggleMute}
      onTogglePause={
        phase !== 'over'
          ? () => setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))
          : undefined
      }
      onClose={onClose}
      footer={
        <div className="grid grid-cols-4 gap-2 h-18">
          <button
            type="button"
            onPointerDown={() => moveLane(-1)}
            className="rounded-2xl bg-amber-400 text-red-950 font-black flex flex-col items-center justify-center cursor-pointer active:scale-90 touch-none"
          >
            <ArrowLeft className="w-6 h-6 stroke-[3]" />
            <span className="text-[10px]">LEFT</span>
          </button>
          <button
            type="button"
            onPointerDown={doJump}
            className="rounded-2xl bg-emerald-400 text-emerald-950 font-black flex flex-col items-center justify-center cursor-pointer active:scale-90 touch-none"
          >
            <ArrowUp className="w-6 h-6 stroke-[3]" />
            <span className="text-[10px]">JUMP</span>
          </button>
          <button
            type="button"
            onPointerDown={doSlide}
            className="rounded-2xl bg-sky-400 text-sky-950 font-black flex flex-col items-center justify-center cursor-pointer active:scale-90 touch-none"
          >
            <ArrowDown className="w-6 h-6 stroke-[3]" />
            <span className="text-[10px]">SLIDE</span>
          </button>
          <button
            type="button"
            onPointerDown={() => moveLane(1)}
            className="rounded-2xl bg-amber-400 text-red-950 font-black flex flex-col items-center justify-center cursor-pointer active:scale-90 touch-none"
          >
            <ArrowRight className="w-6 h-6 stroke-[3]" />
            <span className="text-[10px]">RIGHT</span>
          </button>
        </div>
      }
    >
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative flex-1 rounded-2xl border-2 border-amber-400/35 bg-gradient-to-b from-amber-900/45 via-red-950 to-stone-950 overflow-hidden grid grid-cols-3 touch-none"
      >
        {[0, 1, 2].map((l) => (
          <div
            key={l}
            className={`relative border-r border-amber-300/15 last:border-r-0 ${
              lane === l ? 'bg-amber-400/[0.06]' : ''
            }`}
          >
            {items
              .filter((it) => it.lane === l)
              .map((it) => {
                const scale = 0.65 + (Math.max(0, it.y) / 100) * 0.55;
                return (
                  <div
                    key={it.id}
                    style={{
                      top: `${it.y}%`,
                      transform: `translate(-50%, -50%) scale(${scale})`,
                    }}
                    className="absolute left-1/2 text-3xl pointer-events-none"
                  >
                    {it.kind === 'sweet' ? '🥨' : it.kind === 'dhol' ? '🥁' : '🏮'}
                  </div>
                );
              })}

            {popups
              .filter((pp) => pp.lane === l)
              .map((pp) => (
                <div
                  key={pp.id}
                  className={`absolute bottom-[26%] left-1/2 -translate-x-1/2 text-xs font-black whitespace-nowrap drop-shadow ${pp.color}`}
                >
                  {pp.text}
                </div>
              ))}

            {lane === l && (
              <div
                className={`absolute bottom-[9%] left-1/2 -translate-x-1/2 transition-all duration-150 ${
                  action === 'jump'
                    ? '-translate-y-10 scale-125'
                    : action === 'slide'
                    ? 'scale-y-50 translate-y-3'
                    : ''
                }`}
              >
                <div className="relative text-4xl drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)]">
                  🤴
                  {shieldOn && (
                    <span
                      className="absolute -inset-2 rounded-full border-2 border-emerald-400/85 bg-emerald-400/10"
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        ))}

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

        {phase === 'over' && (
          <GameOverlay
            lang={lang}
            emoji="🎺"
            title={lang === 'gu' ? 'વરઘોડામાં ટ્રાફિક જામ!' : 'Baraat Traffic Jam!'}
            score={score}
            bestScore={Math.max(bestScore, score)}
            teamSide={teamSide}
            primaryLabel={lang === 'gu' ? 'ફરી દોડો' : 'Run Again'}
            onPrimary={restart}
            secondaryLabel={lang === 'gu' ? 'બહાર જાઓ' : 'Exit'}
            onSecondary={onClose}
          />
        )}
      </div>
    </GameShell>
  );
}
