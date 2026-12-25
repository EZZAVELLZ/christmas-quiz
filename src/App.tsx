import { useEffect, useMemo, useRef, useState } from "react";
import { Board } from "./Board";
import {
  board,
  copy,
  gift,
  jailIndex,
  money,
  nextPropertyIndex,
  questionById,
} from "./data/quiz";

type Phase = "welcome" | "play" | "finale";
type Turn =
  | { kind: "ready" }
  | { kind: "busy" }
  | { kind: "question"; spaceIndex: number }
  | { kind: "mystery" }
  | { kind: "jail" }
  | { kind: "rest"; spaceIndex: number };

const STORAGE_KEY = "christmas-board-progress";

type Saved = {
  phase: Phase;
  position: number;
  total: number;
  completing: boolean;
};

function loadSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Saved;
    if (parsed.phase !== "welcome" && parsed.phase !== "play" && parsed.phase !== "finale") return null;
    return parsed;
  } catch {
    return null;
  }
}

function saveProgress(saved: Saved) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
}

function wait(ms: number) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

function rollDie() {
  return 1 + Math.floor(Math.random() * 6);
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
  const [position, setPosition] = useState(saved?.phase === "play" ? saved.position : 0);
  const [total, setTotal] = useState(saved?.total ?? 0);
  const [completing, setCompleting] = useState(saved?.completing ?? false);
  const [turn, setTurn] = useState<Turn>({ kind: "ready" });
  const [lastRoll, setLastRoll] = useState<number | null>(null);
  const [rolling, setRolling] = useState(false);
  const [statusNote, setStatusNote] = useState<string | undefined>();
  const playCardRef = useRef<HTMLElement | null>(null);
  const [picked, setPicked] = useState<string | null>(null);
  const [status, setStatus] = useState<"ask" | "right" | "wrong">("ask");
  const [awardedThisTurn, setAwardedThisTurn] = useState(false);
  const [rescueStep, setRescueStep] = useState(0);
  const resume = saved?.phase === "play";

  useEffect(() => {
    if (phase !== "play") return;
    if (turn.kind === "question" || turn.kind === "mystery" || turn.kind === "jail" || turn.kind === "rest") {
      playCardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [phase, turn.kind]);

  const persist = (next: Partial<Saved> & { phase: Phase }) => {
    saveProgress({
      phase: next.phase,
      position: next.position ?? position,
      total: next.total ?? total,
      completing: next.completing ?? completing,
    });
  };

  const start = (fresh: boolean) => {
    if (fresh) {
      setPosition(0);
      setTotal(0);
      setCompleting(false);
      persist({ phase: "play", position: 0, total: 0, completing: false });
    } else {
      persist({ phase: "play" });
    }
    setTurn({ kind: "ready" });
    setLastRoll(null);
    setStatusNote(undefined);
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);
    setRescueStep(0);
    setPhase("play");
  };

  const finishIfNeeded = (nextCompleting: boolean, nextPosition: number, nextTotal: number) => {
    if (!nextCompleting) {
      setTurn({ kind: "ready" });
      persist({ phase: "play", position: nextPosition, total: nextTotal, completing: false });
      return;
    }
    setPhase("finale");
    persist({ phase: "finale", position: nextPosition, total: nextTotal, completing: true });
  };

  const landOn = (spaceIndex: number, nextCompleting: boolean, nextTotal: number) => {
    const space = board[spaceIndex];
    setPosition(spaceIndex);
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);

    if (!space) {
      finishIfNeeded(nextCompleting, spaceIndex, nextTotal);
      return;
    }

    if (space.kind === "start") {
      setPhase("finale");
      persist({ phase: "finale", position: spaceIndex, total: nextTotal, completing: true });
      return;
    }

    if (space.kind === "mystery") {
      setTurn({ kind: "mystery" });
      persist({ phase: "play", position: spaceIndex, total: nextTotal, completing: nextCompleting });
      return;
    }

    if (space.kind === "property" && space.questionId) {
      setTurn({ kind: "question", spaceIndex });
      persist({ phase: "play", position: spaceIndex, total: nextTotal, completing: nextCompleting });
      return;
    }

    setTurn({ kind: "rest", spaceIndex });
    persist({ phase: "play", position: spaceIndex, total: nextTotal, completing: nextCompleting });
  };

  const rollDice = async () => {
    if (turn.kind !== "ready" && turn.kind !== "rest") return;
    setTurn({ kind: "busy" });
    setRolling(true);
    await wait(650);
    const die = rollDie();
    setLastRoll(die);
    setStatusNote(undefined);
    setRolling(false);
    const steps = die;
    let cursor = position;
    for (let step = 1; step <= steps; step += 1) {
      cursor = (position + step) % board.length;
      setPosition(cursor);
      await wait(180);
    }
    const raw = position + steps;
    const nextCompleting = completing || raw >= board.length;
    setCompleting(nextCompleting);
    landOn(cursor, nextCompleting, total);
  };

  const currentQuestion =
    turn.kind === "question" ? questionById(board[turn.spaceIndex]?.questionId ?? 0) : null;

  const choose = (choice: string) => {
    if (!currentQuestion || status === "right") return;
    setPicked(choice);
    if (choice === currentQuestion.answer) {
      setStatus("right");
      if (!awardedThisTurn) {
        const nextTotal = total + currentQuestion.prize;
        setTotal(nextTotal);
        setAwardedThisTurn(true);
        persist({ phase: "play", total: nextTotal });
      }
    } else {
      setStatus("wrong");
    }
  };

  const leaveQuestion = () => {
    finishIfNeeded(completing, position, total);
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);
  };

  const sendToJail = async () => {
    setTurn({ kind: "busy" });
    setPosition(jailIndex);
    persist({ phase: "play", position: jailIndex });
    await wait(350);
    setRescueStep(0);
    setStatusNote("In jail");
    setTurn({ kind: "jail" });
  };

  const breakOut = async () => {
    setTurn({ kind: "busy" });
    for (let step = 1; step <= gift.children.length; step += 1) {
      setRescueStep(step);
      setTurn({ kind: "jail" });
      await wait(550);
    }
    const next = nextPropertyIndex(jailIndex);
    setStatusNote("Broken out");
    landOn(next, completing, total);
  };

  const restSpace = turn.kind === "rest" ? board[turn.spaceIndex] : null;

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

      {phase === "welcome" && (
        <main className="card">
          <section>
            <div className="welcome-tree" aria-hidden="true">
              🎄
            </div>
            <p className="kicker">A gift from {gift.fromWhom}</p>
            <h1>Merry Christmas, {gift.forWhom}</h1>
            <p className="lead">{copy.welcomeLead}</p>
            <p className="lead">Questions, amounts, and board names are placeholders for now, ready for the real family facts.</p>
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
        </main>
      )}

      {phase === "play" && (
        <main className="play-layout">
          <Board position={position} lastRoll={lastRoll} rolling={rolling} statusNote={statusNote} />
          <section className="card play-card" ref={playCardRef}>
            {(turn.kind === "ready" || turn.kind === "busy" || turn.kind === "rest") && (
              <>
                <p className="kicker">{turn.kind === "rest" ? restSpace?.name : "Your turn"}</p>
                <h1>{turn.kind === "rest" ? restSpace?.name : "Roll the dice"}</h1>
                <p className="lead">
                  {turn.kind === "rest"
                    ? restSpace?.kind === "jail"
                      ? copy.jailVisitLead
                      : copy.restLead
                    : "Tap the button to roll and move around the board."}
                </p>
                <button
                  className="primary"
                  type="button"
                  data-testid="roll-dice"
                  onClick={() => void rollDice()}
                  disabled={turn.kind === "busy" || rolling}
                >
                  {rolling ? "Rolling…" : "Roll the dice"}
                </button>
              </>
            )}

            {turn.kind === "question" && currentQuestion && (
              <>
                <p className="progress">{board[turn.spaceIndex]?.name}</p>
                <p className="kicker">About {currentQuestion.child}</p>
                <h1>{currentQuestion.prompt}</h1>
                <p className="amount-banner">This question is worth {money(currentQuestion.prize)}</p>
                <div className="choices">
                  {currentQuestion.choices.map((choice) => {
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
                    <p className="feedback good">Yes! {money(currentQuestion.prize)} added to your total.</p>
                    <button className="primary" type="button" onClick={leaveQuestion}>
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
                      <button className="secondary" type="button" onClick={leaveQuestion}>
                        Keep going
                      </button>
                    </div>
                  </>
                )}
              </>
            )}

            {turn.kind === "mystery" && (
              <>
                <p className="kicker">Mystery parcel</p>
                <h1>{copy.mysteryTitle}</h1>
                <p className="lead">{copy.mysteryLead}</p>
                <button className="primary" type="button" data-testid="go-to-jail" onClick={() => void sendToJail()}>
                  Go to jail
                </button>
              </>
            )}

            {turn.kind === "jail" && (
              <>
                <p className="kicker">Jail</p>
                <h1>{copy.jailTitle}</h1>
                <p className="lead">{rescueStep === 0 ? copy.jailLead : copy.rescueLead}</p>
                <div className="kids">
                  {gift.children.map((child, index) => (
                    <div key={child} className={`kid${rescueStep > index ? " arrived" : ""}`}>
                      <span aria-hidden="true">{rescueStep > index ? "🎁" : "❄️"}</span>
                      <strong>{child}</strong>
                    </div>
                  ))}
                </div>
                <button
                  className="primary"
                  type="button"
                  data-testid="kids-rescue"
                  onClick={() => void breakOut()}
                  disabled={rescueStep > 0}
                >
                  {rescueStep > 0 ? "The children are breaking you out…" : "Let the children break you out"}
                </button>
              </>
            )}
          </section>
        </main>
      )}

      {phase === "finale" && (
        <main className="card">
          <section className="finale">
            <Confetti />
            <div className="welcome-tree" aria-hidden="true">
              ✨🎄✨
            </div>
            <p className="kicker">You finished the board</p>
            <h1>Merry Christmas, {gift.forWhom}</h1>
            <p className="lead">{copy.finishLead}</p>
            <p className="lead">Your Christmas prize total is</p>
            <p className="total">{money(total)}</p>
            <p className="lead">Thank you for playing this gift from {gift.fromWhom}.</p>
            <button
              className="primary"
              type="button"
              onClick={() => {
                setPhase("welcome");
                setPosition(0);
                setTotal(0);
                setCompleting(false);
                persist({ phase: "welcome", position: 0, total: 0, completing: false });
              }}
            >
              Play again
            </button>
          </section>
        </main>
      )}
    </div>
  );
}
