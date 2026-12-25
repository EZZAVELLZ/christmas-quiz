import { useMemo, useState } from "react";
import { Board, Die } from "./Board";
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
  | { kind: "rescue" }
  | { kind: "rest"; spaceIndex: number };

const STORAGE_KEY = "christmas-board-progress-v3";
const MAX_LANDINGS = 12;
const OPENING_ROLLS: [number, number][] = [
  [2, 3],
  [1, 4],
  [2, 3],
  [3, 2],
  [1, 2],
];
const JAIL_FAIL_ROLLS: [number, number][] = [
  [1, 2],
  [2, 4],
  [3, 5],
];

type Saved = {
  phase: Phase;
  position: number;
  total: number;
  landings: number;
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

function randomDice(): [number, number] {
  return [rollDie(), rollDie()];
}

function Snow() {
  const flakes = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 17) % 100}%`,
        delay: `${(i % 7) * 0.6}s`,
        duration: `${9 + (i % 5) * 3}s`,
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
  const [landings, setLandings] = useState(saved?.phase === "play" ? saved.landings : 0);
  const [rollCount, setRollCount] = useState(0);
  const [jailFails, setJailFails] = useState(0);
  const [storyJail, setStoryJail] = useState(false);
  const [turn, setTurn] = useState<Turn>({ kind: "ready" });
  const [lastRoll, setLastRoll] = useState<[number, number] | null>(null);
  const [rolling, setRolling] = useState(false);
  const [statusNote, setStatusNote] = useState<string | undefined>();
  const [picked, setPicked] = useState<string | null>(null);
  const [status, setStatus] = useState<"ask" | "right" | "wrong">("ask");
  const [awardedThisTurn, setAwardedThisTurn] = useState(false);
  const resume = saved?.phase === "play";

  const persist = (next: Partial<Saved> & { phase: Phase }) => {
    saveProgress({
      phase: next.phase,
      position: next.position ?? position,
      total: next.total ?? total,
      landings: next.landings ?? landings,
    });
  };

  const start = (fresh: boolean) => {
    if (fresh) {
      setPosition(0);
      setTotal(0);
      setLandings(0);
      persist({ phase: "play", position: 0, total: 0, landings: 0 });
    } else {
      persist({ phase: "play" });
    }
    setTurn({ kind: "ready" });
    setLastRoll(null);
    setStatusNote(undefined);
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);
    setRollCount(0);
    setJailFails(0);
    setStoryJail(false);
    setPhase("play");
  };

  const showFinale = (nextPosition: number, nextTotal: number, nextLandings: number) => {
    setPhase("finale");
    persist({ phase: "finale", position: nextPosition, total: nextTotal, landings: nextLandings });
  };

  const landOn = (spaceIndex: number, nextLandings: number, nextTotal: number) => {
    const space = board[spaceIndex];
    setPosition(spaceIndex);
    setLandings(nextLandings);
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);

    if (!space) {
      showFinale(spaceIndex, nextTotal, nextLandings);
      return;
    }

    if (space.kind === "mystery") {
      if (nextLandings >= MAX_LANDINGS) {
        showFinale(spaceIndex, nextTotal, nextLandings);
        return;
      }
      setTurn({ kind: "mystery" });
      persist({ phase: "play", position: spaceIndex, total: nextTotal, landings: nextLandings });
      return;
    }

    if (space.kind === "property" && space.questionId) {
      setTurn({ kind: "question", spaceIndex });
      persist({ phase: "play", position: spaceIndex, total: nextTotal, landings: nextLandings });
      return;
    }

    if (nextLandings >= MAX_LANDINGS) {
      showFinale(spaceIndex, nextTotal, nextLandings);
      return;
    }

    setTurn({ kind: "rest", spaceIndex });
    persist({ phase: "play", position: spaceIndex, total: nextTotal, landings: nextLandings });
  };

  const animateRoll = async (finalDice: [number, number]) => {
    setRolling(true);
    for (let tick = 0; tick < 8; tick += 1) {
      setLastRoll(randomDice());
      await wait(70);
    }
    setLastRoll(finalDice);
    setRolling(false);
  };

  const rollDice = async () => {
    if (turn.kind === "jail") {
      setTurn({ kind: "busy" });
      const forced = storyJail && jailFails < JAIL_FAIL_ROLLS.length ? JAIL_FAIL_ROLLS[jailFails] : null;
      let dice = forced ?? randomDice();
      if (storyJail && dice[0] === dice[1]) dice = [dice[0], dice[0] === 6 ? 5 : dice[0] + 1];
      await animateRoll(dice);
      setStatusNote(`Rolled ${dice[0] + dice[1]}`);

      if (!storyJail && dice[0] === dice[1]) {
        setStoryJail(false);
        setJailFails(0);
        const next = nextPropertyIndex(jailIndex);
        const nextLandings = landings + 1;
        landOn(next, nextLandings, total);
        return;
      }

      const nextFails = jailFails + 1;
      setJailFails(nextFails);
      if (nextFails >= 3) {
        setTurn({ kind: "rescue" });
        setStatusNote("Helicopter rescue");
        return;
      }
      setTurn({ kind: "jail" });
      setStatusNote(copy.jailFailLead);
      return;
    }

    if (turn.kind !== "ready" && turn.kind !== "rest") return;
    setTurn({ kind: "busy" });
    const scripted = rollCount < OPENING_ROLLS.length ? OPENING_ROLLS[rollCount] : null;
    const dice = scripted ?? randomDice();
    await animateRoll(dice);
    setRollCount((count) => count + 1);
    setStatusNote(undefined);
    const steps = dice[0] + dice[1];
    let cursor = position;
    for (let step = 1; step <= steps; step += 1) {
      cursor = (position + step) % board.length;
      setPosition(cursor);
      await wait(140);
    }
    landOn(cursor, landings + 1, total);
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
    if (landings >= MAX_LANDINGS) {
      showFinale(position, total, landings);
      return;
    }
    setTurn({ kind: "ready" });
    persist({ phase: "play", position, total, landings });
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);
  };

  const sendToJail = async () => {
    setTurn({ kind: "busy" });
    setPosition(jailIndex);
    persist({ phase: "play", position: jailIndex });
    await wait(350);
    setJailFails(0);
    setStoryJail(rollCount === 5);
    setStatusNote("In jail");
    setTurn({ kind: "jail" });
  };

  const leaveRescue = () => {
    const next = nextPropertyIndex(jailIndex);
    if (landings >= MAX_LANDINGS) {
      showFinale(next, total, landings);
      return;
    }
    setStatusNote("Broken out");
    landOn(next, landings + 1, total);
  };

  const canRoll = turn.kind === "ready" || turn.kind === "rest" || turn.kind === "jail";
  const resting = turn.kind === "ready" || turn.kind === "busy" || turn.kind === "rest" || turn.kind === "jail";
  const here = board[position];

  const eventPanel = (
    <>
      {turn.kind === "question" && currentQuestion && (
        <>
          <p className="center-total" aria-live="polite">
            {money(total)}
          </p>
          <p className="progress">{board[turn.spaceIndex]?.name}</p>
          <p className="kicker">About {currentQuestion.child}</p>
          <h1>{currentQuestion.prompt}</h1>
          <p className="amount-banner">Worth {money(currentQuestion.prize)}</p>
          <div className="choices">
            {currentQuestion.choices.map((choice) => {
              let extra = "";
              if (picked === choice && status === "right") extra = " correct";
              if (picked === choice && status === "wrong") extra = " wrong";
              return (
                <button key={choice} className={`choice${extra}`} type="button" onClick={() => choose(choice)}>
                  {choice}
                </button>
              );
            })}
          </div>
          {status === "right" && (
            <>
              <p className="feedback good">Yes! {money(currentQuestion.prize)} added.</p>
              <button className="primary" type="button" onClick={leaveQuestion}>
                Continue
              </button>
            </>
          )}
          {status === "wrong" && (
            <>
              <p className="feedback kind">Not quite. Try again, or keep going.</p>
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
          <p className="center-total">{money(total)}</p>
          <p className="kicker">Mystery parcel</p>
          <h1>{copy.mysteryTitle}</h1>
          <p className="lead">{copy.mysteryLead}</p>
          <button className="primary" type="button" data-testid="go-to-jail" onClick={() => void sendToJail()}>
            Go to jail
          </button>
        </>
      )}

      {turn.kind === "rescue" && (
        <>
          <p className="center-total">{money(total)}</p>
          <p className="kicker">Rescue</p>
          <h1>Helicopter rescue</h1>
          <p className="lead">{copy.rescueLead}</p>
          <div className="kids">
            {gift.children.map((child) => (
              <div key={child} className="kid arrived">
                <span aria-hidden="true">🚁</span>
                <strong>{child}</strong>
              </div>
            ))}
          </div>
          <button className="primary" type="button" data-testid="kids-rescue" onClick={leaveRescue}>
            Continue
          </button>
        </>
      )}
    </>
  );

  return (
    <div className="app-shell">
      <Snow />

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
          <aside className="bank-panel" data-testid="money-bank" aria-live="polite">
            <p>Money in the bank</p>
            <strong>{money(total)}</strong>
          </aside>
          <Board
            position={position}
            lastRoll={lastRoll}
            rolling={rolling}
            statusNote={statusNote}
            totalLabel={money(total)}
          >
            {resting ? (
              <div className="center-rest">
                <p className="center-kicker">Christmas Board</p>
                <h2>MOM-OPOLY</h2>
                <p className="center-total" aria-live="polite">
                  {money(total)}
                </p>
                <div className="dice-row" aria-live="polite">
                  <Die value={lastRoll?.[0] ?? 1} rolling={rolling} />
                  <Die value={lastRoll?.[1] ?? 1} rolling={rolling} delay />
                </div>
                {turn.kind === "jail" ? (
                  <div className="jail-note" data-testid="jail-double">
                    <p className="kicker">Jail</p>
                    <h1>{copy.jailTitle}</h1>
                    <p className="lead">{statusNote === copy.jailFailLead ? copy.jailFailLead : copy.jailLead}</p>
                  </div>
                ) : (
                  <p className="center-here">
                    {statusNote ?? (lastRoll ? `Rolled ${lastRoll[0] + lastRoll[1]}` : here?.name)}
                  </p>
                )}
                <button
                  className="roll-button"
                  type="button"
                  data-testid="roll-dice"
                  onClick={() => void rollDice()}
                  disabled={!canRoll || rolling}
                >
                  {rolling ? "Rolling…" : "Roll"}
                </button>
              </div>
            ) : null}

            {!resting ? (
              <>
                <div className="center-rest phone-center-idle">
                  <p className="center-kicker">Christmas Board</p>
                  <h2>MOM-OPOLY</h2>
                  <p className="center-total">{money(total)}</p>
                </div>
                <div className="center-event desktop-event">{eventPanel}</div>
              </>
            ) : null}
          </Board>
          {!resting ? <section className="card event-panel phone-event">{eventPanel}</section> : null}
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
                setLandings(0);
                persist({ phase: "welcome", position: 0, total: 0, landings: 0 });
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
