import React, { useState } from 'react';
import { Check, HelpCircle, RotateCcw, Trophy, X } from 'lucide-react';
import { sfx } from '../utils/audio';
import { TRIVIA_QUESTIONS } from '../data/weddingData';

// ============================================================================
// 6. GAME 4: SHAADI & COUPLE TRIVIA (BILINGUAL)
// ============================================================================
export default function ShaadiTriviaGame({ lang, teamSide, onFinish, onClose }) {
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [finished, setFinished] = useState(false);

  const q = TRIVIA_QUESTIONS[idx];

  const handleAnswer = (optIdx) => {
    if (picked !== null) return;
    setPicked(optIdx);
    const correct = optIdx === q.answer;
    if (correct) {
      sfx.playCollect();
      setScore((s) => s + 35);
    } else {
      sfx.playHit();
    }
    setTimeout(() => {
      if (idx + 1 < TRIVIA_QUESTIONS.length) {
        setIdx(idx + 1);
        setPicked(null);
        setShowHint(false);
      } else {
        const finalScore = score + (correct ? 35 : 0);
        setFinished(true);
        sfx.playWin();
        onFinish('trivia', finalScore);
      }
    }, 950);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-amber-950 via-red-950 to-stone-950 text-amber-50 p-3 select-none">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xl">🧠</span>
          <div>
            <h3 className="font-bold text-amber-300 text-base leading-tight">
              {lang === 'gu' ? 'લગ્ન અને કપલ ક્વિઝ' : 'Shaadi & Couple Trivia'}
            </h3>
            <p className="text-[11px] text-amber-200/75">
              Question {idx + 1} / {TRIVIA_QUESTIONS.length}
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

      {!finished ? (
        <div className="flex-1 flex flex-col justify-between bg-white/5 border border-amber-400/25 rounded-2xl p-4">
          <div>
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300">
                +35 PTS
              </span>
              <button
                onClick={() => setShowHint(true)}
                className="text-xs font-bold px-3 py-1 rounded-full bg-purple-500/30 text-purple-200"
              >
                💡 Ask AI Mama
              </button>
            </div>

            <h4 className="text-lg font-bold text-amber-100 leading-snug">
              {lang === 'gu' ? q.qGu : q.qEn}
            </h4>

            {showHint && (
              <p className="mt-2 text-xs bg-purple-900/60 border border-purple-400/30 rounded-xl p-2.5 text-purple-100">
                💡 {q.hint}
              </p>
            )}
          </div>

          <div className="space-y-2.5 my-auto">
            {(lang === 'gu' ? q.optionsGu : q.optionsEn).map((opt, i) => {
              let btnStyle = 'bg-white/10 border-white/15 text-amber-50';
              if (picked !== null) {
                if (i === q.answer) btnStyle = 'bg-emerald-600 border-emerald-300 text-white';
                else if (i === picked) btnStyle = 'bg-red-600 border-red-300 text-white';
              }
              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border-2 text-left font-bold text-sm flex items-center gap-3 transition-all active:scale-98 ${btnStyle}`}
                >
                  <span className="w-7 h-7 rounded-full bg-black/30 flex items-center justify-center text-xs font-black">
                    {['A', 'B', 'C', 'D'][i]}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-black/50 rounded-2xl p-6 text-center">
          <div className="text-5xl mb-3">🎓👑</div>
          <h4 className="text-2xl font-black text-amber-300">Certified VIP Relative!</h4>
          <p className="text-sm text-amber-100 mt-1">
            You scored +{score} pts for {teamSide === 'var' ? 'Var Paksh' : 'Kanya Paksh'}!
          </p>
          <button
            onClick={() => {
              setIdx(0);
              setScore(0);
              setPicked(null);
              setFinished(false);
            }}
            className="mt-5 px-6 py-3.5 rounded-2xl bg-amber-400 text-red-950 font-black text-base flex items-center gap-2"
          >
            <RotateCcw className="w-5 h-5" /> Play Again
          </button>
        </div>
      )}
    </div>
  );
}

