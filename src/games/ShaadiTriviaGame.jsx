import React, { useMemo, useRef, useState } from 'react';
import { Lightbulb } from 'lucide-react';
import { TRIVIA_QUESTIONS } from '../data/weddingData';
import { sfx } from '../utils/audio';
import GameShell, { GameOverlay } from './shared/GameShell';
import { useLatestRef, useSafeTimeouts } from './shared/gameHelpers';
import { useGameLoop } from './shared/useGameLoop';

function shuffleIndices(n) {
  const arr = Array.from({ length: n }, (_, i) => i);
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function ShaadiTriviaGame({
  lang = 'gu',
  teamSide,
  kidsMode,
  bestScore = 0,
  muted,
  onToggleMute,
  onFinish,
  onClose,
}) {
  const maxTime = kidsMode ? 22 : 14;
  const [roundSeed, setRoundSeed] = useState(0);
  const order = useMemo(() => shuffleIndices(TRIVIA_QUESTIONS.length), [roundSeed]);

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [picked, setPicked] = useState(null); // option idx or -1 for timeout
  const [showHint, setShowHint] = useState(false);
  const [timeLeft, setTimeLeft] = useState(maxTime);
  const [finished, setFinished] = useState(false);

  const scoreRef = useRef(0);
  const streakRef = useRef(0);
  const timeRef = useRef(maxTime);
  const reportedRef = useRef(false);
  const onFinishRef = useLatestRef(onFinish);
  const { setSafeTimeout, clearAllTimeouts } = useSafeTimeouts();

  const q = TRIVIA_QUESTIONS[order[step]];

  const advance = () => {
    if (step + 1 < order.length) {
      setStep((s) => s + 1);
      setPicked(null);
      setShowHint(false);
      timeRef.current = maxTime;
      setTimeLeft(maxTime);
    } else if (!reportedRef.current) {
      reportedRef.current = true;
      setFinished(true);
      sfx.playWin();
      onFinishRef.current('trivia', scoreRef.current);
    }
  };

  const handleAnswer = (optIdx) => {
    if (picked !== null || finished) return;
    sfx.init();
    setPicked(optIdx);

    const isCorrect = optIdx === q.answer;
    if (isCorrect) {
      streakRef.current += 1;
      const bonus = Math.min(20, (streakRef.current - 1) * 5);
      const pts = 35 + bonus;
      scoreRef.current += pts;
      setStreak(streakRef.current);
      setScore(scoreRef.current);
      sfx.playCollect();
    } else {
      streakRef.current = 0;
      setStreak(0);
      sfx.playHit();
    }

    setSafeTimeout(advance, 950);
  };

  useGameLoop((dt) => {
    timeRef.current = Math.max(0, timeRef.current - dt);
    setTimeLeft(timeRef.current);
    if (timeRef.current <= 0) {
      handleAnswer(-1);
    }
  }, !finished && picked === null);

  const restart = () => {
    clearAllTimeouts();
    scoreRef.current = 0;
    streakRef.current = 0;
    timeRef.current = maxTime;
    reportedRef.current = false;
    setRoundSeed((r) => r + 1);
    setStep(0);
    setScore(0);
    setStreak(0);
    setPicked(null);
    setShowHint(false);
    setTimeLeft(maxTime);
    setFinished(false);
  };

  const options = lang === 'gu' ? q.optionsGu : q.optionsEn;

  return (
    <GameShell
      lang={lang}
      icon="🧠"
      title={lang === 'gu' ? 'લગ્ન અને કપલ ક્વિઝ' : 'Shaadi & Couple Trivia'}
      subtitle={
        lang === 'gu'
          ? `પ્રશ્ન ${step + 1} / ${order.length} • સ્ટ્રીક: ${streak}x`
          : `Question ${step + 1} / ${order.length} • Streak: ${streak}x`
      }
      score={score}
      bestScore={bestScore}
      kidsMode={kidsMode}
      muted={muted}
      themeClass="from-indigo-950 via-red-950 to-stone-950"
      onToggleMute={onToggleMute}
      onClose={onClose}
    >
      {/* Question Timer Bar */}
      <div className="h-2 rounded-full bg-white/10 overflow-hidden mb-2.5 shrink-0">
        <div
          className={`h-full transition-all duration-100 ${
            timeLeft / maxTime < 0.28 ? 'bg-rose-500' : 'bg-amber-400'
          }`}
          style={{ width: `${(timeLeft / maxTime) * 100}%` }}
        />
      </div>

      <div className="relative flex-1 flex flex-col justify-between bg-white/[0.06] border border-amber-400/25 rounded-2xl p-4 overflow-y-auto">
        <div>
          <div className="flex justify-between items-center mb-3 gap-2">
            <span className="text-xs font-black px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300">
              +35 {streak > 0 ? `+${Math.min(20, streak * 5)}🔥` : 'PTS'}
            </span>
            <button
              type="button"
              onClick={() => setShowHint(true)}
              className="text-xs font-bold px-3 py-1.5 rounded-full bg-purple-500/30 border border-purple-300/30 text-purple-100 flex items-center gap-1 cursor-pointer hover:bg-purple-500/45 transition"
            >
              <Lightbulb className="w-3.5 h-3.5" />
              {lang === 'gu' ? 'મામાની હિન્ટ' : 'Ask AI Mama'}
            </button>
          </div>

          <h4 className={`text-lg sm:text-xl font-bold text-amber-100 leading-snug ${lang === 'gu' ? 'gu-d' : ''}`}>
            {lang === 'gu' ? q.qGu : q.qEn}
          </h4>

          {showHint && (
            <p className="mt-2.5 text-xs bg-purple-900/65 border border-purple-400/35 rounded-xl p-2.5 text-purple-100">
              💡 {q.hint}
            </p>
          )}
        </div>

        <div className="space-y-2.5 my-4">
          {options.map((opt, i) => {
            let cls =
              'bg-white/10 border-white/15 text-amber-50 hover:bg-white/15 cursor-pointer';
            if (picked !== null) {
              if (i === q.answer) cls = 'bg-emerald-600 border-emerald-300 text-white';
              else if (i === picked) cls = 'bg-red-600 border-red-300 text-white';
              else cls = 'bg-white/5 border-white/10 text-amber-100/50';
            }
            return (
              <button
                key={i}
                type="button"
                disabled={picked !== null}
                onClick={() => handleAnswer(i)}
                className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 text-left font-bold text-sm flex items-center gap-3 transition-all active:scale-98 ${cls}`}
              >
                <span className="w-7 h-7 rounded-full bg-black/30 flex items-center justify-center text-xs font-black shrink-0">
                  {['A', 'B', 'C', 'D'][i]}
                </span>
                <span>{opt}</span>
              </button>
            );
          })}
        </div>

        {finished && (
          <GameOverlay
            lang={lang}
            emoji="🎓👑"
            title={lang === 'gu' ? 'સર્ટિફાઈડ VIP મહેમાન!' : 'Certified VIP Relative!'}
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
