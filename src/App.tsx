import { useMemo, useState } from "react";
import { CoinPush } from "./games/CoinPush";
import { Maze } from "./games/Maze";
import { SpinWheel } from "./games/SpinWheel";
import { flow, gift, money, questionById, questions } from "./data/quiz";

type Phase = "welcome" | "play" | "finale";

const STORAGE_KEY = "christmas-quiz-progress";

type Saved = {
  step: number;
  total: number;
  phase: Phase;
};

function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Saved;
  } catch {
    return null;
  }
}

function saveProgress(saved: Saved) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

function Snow() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 17) % 100}%`,
        delay: `${(i % 7) * 0.6}s`,
        duration: `${9 + (i % 5)}s`,
        size: `${12 + (i % 5) * 3}px`,
      })),
    [],
  );
  return (
    <div className="snow" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="flake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            fontSize: flake.size,
          }}
        >
          ❄
        </span>
      ))}
    </div>
  );
}

function Confetti() {
  const bits = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => ({
        id: i,
        left: `${(i * 13) % 100}%`,
        color: ["#b4232c", "#d4a017", "#1f7a45", "#fff6e8"][i % 4],
        delay: `${(i % 8) * 0.12}s`,
      })),
    [],
  );
  return (
    <div className="confetti" aria-hidden="true">
      {bits.map((bit) => (
        <i key={bit.id} style={{ left: bit.left, background: bit.color, animationDelay: bit.delay }} />
      ))}
    </div>
  );
}

export default function App() {
  const saved = loadSaved();
  const [phase, setPhase] = useState<Phase>(saved?.phase === "finale" ? "finale" : "welcome");
  const [step, setStep] = useState(saved?.phase === "play" ? saved.step : 0);
  const [total, setTotal] = useState(saved?.total ?? 0);
  const [picked, setPicked] = useState<string | null>(null);
  const [status, setStatus] = useState<"ask" | "right" | "wrong">("ask");
  const [awardedThisStep, setAwardedThisStep] = useState(false);
  const resume = saved?.phase === "play";

  const persist = (nextPhase: Phase, nextStep: number, nextTotal: number) => {
    saveProgress({ phase: nextPhase, step: nextStep, total: nextTotal });
  };

  const start = (fresh: boolean) => {
    if (fresh) {
      setStep(0);
      setTotal(0);
      persist("play", 0, 0);
    } else {
      persist("play", step, total);
    }
    setPicked(null);
    setStatus("ask");
    setAwardedThisStep(false);
    setPhase("play");
  };

  const goNext = () => {
    const nextStep = step + 1;
    setPicked(null);
    setStatus("ask");
    setAwardedThisStep(false);
    if (nextStep >= flow.length) {
      setPhase("finale");
      persist("finale", nextStep, total);
      return;
    }
    setStep(nextStep);
    persist("play", nextStep, total);
  };

  const current = flow[step];
  const question = current?.type === "question" ? questionById(current.questionId) : null;
  const questionNumber = questions.findIndex((q) => q.id === question?.id) + 1;

  const choose = (choice: string) => {
    if (!question || status === "right") return;
    setPicked(choice);
    if (choice === question.answer) {
      setStatus("right");
      if (!awardedThisStep) {
        const nextTotal = total + question.prize;
        setTotal(nextTotal);
        setAwardedThisStep(true);
        persist("play", step, nextTotal);
      }
    } else {
      setStatus("wrong");
    }
  };

  const awardGame = (amount: number) => {
    setTotal((currentTotal) => {
      const next = currentTotal + amount;
      persist("play", step, next);
      return next;
    });
  };

  return (
    <div className="app-shell">
      <Snow />
      <header className="topbar">
        <div className="brand">{gift.title}</div>
        <div className="prize-pill" aria-live="polite">
          <span>Prize total</span>
          <strong>{money(total)}</strong>
        </div>
      </header>

      <main className="card">
        {phase === "welcome" && (
          <section>
            <div className="welcome-tree" aria-hidden="true">
              🎄
            </div>
            <p className="kicker">A gift from {gift.fromWhom}</p>
            <h1>Merry Christmas, {gift.forWhom}</h1>
            <p className="lead">
              Twelve questions about your four children, with games and prizes along the way. Every
              right answer adds money. Wrong answers are fine — try again, or keep going.
            </p>
            <p className="lead">Questions and amounts are placeholders for now, ready for the real family facts.</p>
            {resume ? (
              <>
                <button className="primary" type="button" onClick={() => start(false)}>
                  Continue your gift
                </button>
                <button className="secondary" type="button" onClick={() => start(true)}>
                  Start again
                </button>
              </>
            ) : (
              <button className="primary" type="button" onClick={() => start(true)}>
                Open your gift
              </button>
            )}
          </section>
        )}

        {phase === "play" && question && (
          <section>
            <p className="progress">
              Question {questionNumber} of {questions.length}
            </p>
            <p className="kicker">About {question.child}</p>
            <h1>{question.prompt}</h1>
            <p className="amount-banner">This question is worth {money(question.prize)}</p>
            <div className="choices">
              {question.choices.map((choice) => {
                let extra = "";
                if (picked === choice && status === "right") extra = " correct";
                if (picked === choice && status === "wrong") extra = " wrong";
                return (
                  <button
                    key={choice}
                    className={`choice${extra}`}
                    type="button"
                    onClick={() => choose(choice)}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
            {status === "right" && (
              <>
                <p className="feedback good">Yes! {money(question.prize)} added to your total.</p>
                <button className="primary" type="button" onClick={goNext}>
                  Lovely — continue
                </button>
              </>
            )}
            {status === "wrong" && (
              <>
                <p className="feedback kind">
                  Not quite, and that is completely fine. Have another go, or keep going with a smile.
                </p>
                <div className="row-actions">
                  <button
                    className="primary"
                    type="button"
                    onClick={() => {
                      setPicked(null);
                      setStatus("ask");
                    }}
                  >
                    Try again
                  </button>
                  <button className="secondary" type="button" onClick={goNext}>
                    Keep going
                  </button>
                </div>
              </>
            )}
          </section>
        )}

        {phase === "play" && current?.type === "wheel" && (
          <SpinWheel onAward={awardGame} onContinue={goNext} />
        )}
        {phase === "play" && current?.type === "coins" && (
          <CoinPush onAward={awardGame} onContinue={goNext} />
        )}
        {phase === "play" && current?.type === "maze" && <Maze onAward={awardGame} onContinue={goNext} />}

        {phase === "finale" && (
          <section className="finale">
            <Confetti />
            <div className="welcome-tree" aria-hidden="true">
              ✨🎄✨
            </div>
            <p className="kicker">You did it</p>
            <h1>Merry Christmas, {gift.forWhom}</h1>
            <p className="lead">Your Christmas prize total is</p>
            <p className="total">{money(total)}</p>
            <p className="lead">
              That is your winnings from the questions and the games. Thank you for playing this gift
              from {gift.fromWhom}.
            </p>
            <button
              className="primary"
              type="button"
              onClick={() => {
                setPhase("welcome");
                setStep(0);
                setTotal(0);
                persist("welcome", 0, 0);
              }}
            >
              Play again
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
