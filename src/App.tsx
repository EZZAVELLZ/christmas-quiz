import { useMemo, useState } from "react";
import { Board, Die } from "./Board";
import {
  board,
  copy,
  disneylandParis,
  gift,
  jailIndex,
  memoryImageSrc,
  memoryStopAt,
  money,
  nextPropertyIndex,
  questionById,
  surpriseQuestion,
} from "./data/quiz";

type Phase = "welcome" | "play" | "finale";
type Turn =
  | { kind: "ready" }
  | { kind: "busy" }
  | { kind: "question"; spaceIndex: number }
  | { kind: "surprise" }
  | { kind: "memory"; spaceIndex: number }
  | { kind: "paris" }
  | { kind: "mystery" }
  | { kind: "jail" }
  | { kind: "rescue" }
  | { kind: "rest"; spaceIndex: number };

const PROGRESS_KEY = "christmas-board-progress-v4";
const SESSION_KEY = "christmas-board-open";
const MAX_LANDINGS = 12;
const JAIL_FAIL_ROLLS: [number, number][] = [
  [1, 2],
  [2, 4],
  [3, 5],
];

function openedThisSession() {
  try {
    localStorage.removeItem(PROGRESS_KEY);
    return sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markOpened() {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
    localStorage.removeItem(PROGRESS_KEY);
  } catch {
    // A refresh still starts from the initial state if storage is unavailable.
  }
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

function diceForTotal(total: number): [number, number] {
  const pairs: [number, number][] = [];
  for (let first = 1; first <= 6; first += 1) {
    const second = total - first;
    if (second >= 1 && second <= 6) pairs.push([first, second]);
  }
  return pairs[Math.floor(Math.random() * pairs.length)] ?? [1, 1];
}

function isQuestionPlace(index: number) {
  const space = board[index];
  return space?.kind === "property" && Boolean(space.name) && Boolean(space.questionId);
}

function openingQuestionRoll(from: number): [number, number] {
  const options: [number, number][] = [];
  for (let first = 1; first <= 6; first += 1) {
    for (let second = 1; second <= 6; second += 1) {
      if (isQuestionPlace((from + first + second) % board.length)) options.push([first, second]);
    }
  }
  return options[Math.floor(Math.random() * options.length)] ?? randomDice();
}

function openingMysteryRoll(from: number): [number, number] {
  for (let steps = 2; steps <= 12; steps += 1) {
    if (board[(from + steps) % board.length]?.kind === "mystery") return diceForTotal(steps);
  }
  return randomDice();
}

function randomDieSpots(): [{ x: number; y: number }, { x: number; y: number }] {
  const pick = () => ({
    x: 14 + Math.random() * 62,
    y: 18 + Math.random() * 50,
  });
  const first = pick();
  let second = pick();
  for (let attempt = 0; attempt < 12 && Math.hypot(first.x - second.x, first.y - second.y) < 18; attempt += 1) {
    second = pick();
  }
  const clearRoll = (spot: { x: number; y: number }) =>
    spot.x > 74 && spot.y > 70 ? { x: spot.x - 22, y: spot.y - 18 } : spot;
  return [clearRoll(first), clearRoll(second)];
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
  const [phase, setPhase] = useState<Phase>(() => (openedThisSession() ? "play" : "welcome"));
  const [position, setPosition] = useState(0);
  const [total, setTotal] = useState(0);
  const [landings, setLandings] = useState(0);
  const [rollCount, setRollCount] = useState(0);
  const [jailFails, setJailFails] = useState(0);
  const [storyJail, setStoryJail] = useState(false);
  const [storyJailDone, setStoryJailDone] = useState(false);
  const [turn, setTurn] = useState<Turn>({ kind: "ready" });
  const [lastRoll, setLastRoll] = useState<[number, number] | null>(null);
  const [dieSpots, setDieSpots] = useState(randomDieSpots);
  const [rolling, setRolling] = useState(false);
  const [statusNote, setStatusNote] = useState<string | undefined>();
  const [picked, setPicked] = useState<string | null>(null);
  const [status, setStatus] = useState<"ask" | "right" | "wrong">("ask");
  const [awardedThisTurn, setAwardedThisTurn] = useState(false);
  const start = () => {
    markOpened();
    setPosition(0);
    setTotal(0);
    setLandings(0);
    setStoryJailDone(false);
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
    setPosition(nextPosition);
    setTotal(nextTotal);
    setLandings(nextLandings);
    setPhase("finale");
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
      setTurn(storyJailDone ? { kind: "surprise" } : { kind: "mystery" });
      return;
    }

    if (space.kind === "jail" && storyJailDone) {
      if (nextLandings >= MAX_LANDINGS) {
        showFinale(spaceIndex, nextTotal, nextLandings);
        return;
      }
      setTurn({ kind: "surprise" });
      return;
    }

    if (space.kind === "memory") {
      setTurn({ kind: "memory", spaceIndex });
      return;
    }

    if (space.name === "Disneyland Paris") {
      const awarded = nextTotal + disneylandParis.prize;
      setTotal(awarded);
      setTurn({ kind: "paris" });
      return;
    }

    if (space.kind === "property" && space.questionId) {
      setTurn({ kind: "question", spaceIndex });
      return;
    }

    if (nextLandings >= MAX_LANDINGS) {
      showFinale(spaceIndex, nextTotal, nextLandings);
      return;
    }

    setTurn({ kind: "rest", spaceIndex });
  };

  const animateRoll = async (finalDice: [number, number]) => {
    setRolling(true);
    for (let tick = 0; tick < 8; tick += 1) {
      setLastRoll(randomDice());
      await wait(70);
    }
    setLastRoll(finalDice);
    setDieSpots(randomDieSpots());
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
    const dice =
      rollCount < 4 ? openingQuestionRoll(position) : rollCount === 4 ? openingMysteryRoll(position) : randomDice();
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
    turn.kind === "question"
      ? questionById(board[turn.spaceIndex]?.questionId ?? 0)
      : turn.kind === "surprise"
        ? surpriseQuestion
        : null;
  const currentMemory = turn.kind === "memory" ? memoryStopAt(turn.spaceIndex) : null;

  const choose = (choice: string) => {
    if (!currentQuestion || status === "right") return;
    setPicked(choice);
    if (choice === currentQuestion.answer) {
      setStatus("right");
      if (!awardedThisTurn) {
        const nextTotal = total + currentQuestion.prize;
        setTotal(nextTotal);
        setAwardedThisTurn(true);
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
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);
  };

  const sendToJail = async () => {
    setTurn({ kind: "busy" });
    setPosition(jailIndex);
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
    setStoryJailDone(true);
    landOn(next, landings + 1, total);
  };

  const canRoll = turn.kind === "ready" || turn.kind === "rest" || turn.kind === "jail";
  const showPanel =
    turn.kind === "question" ||
    turn.kind === "surprise" ||
    turn.kind === "memory" ||
    turn.kind === "paris" ||
    turn.kind === "mystery" ||
    turn.kind === "jail" ||
    turn.kind === "rescue";

  const eventPanel = (
    <>
      {(turn.kind === "question" || turn.kind === "surprise") && currentQuestion && (
        <>
          <p className="progress">{turn.kind === "surprise" ? "Surprise question" : board[turn.spaceIndex]?.name}</p>
          <p className="kicker">{turn.kind === "surprise" ? "Later jail visit" : `About ${currentQuestion.child}`}</p>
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

      {turn.kind === "memory" && currentMemory && (
        <div data-testid="memory-lane">
          <p className="kicker">Memory Lane</p>
          <h1>{currentMemory.place}</h1>
          <p className="memory-date">{currentMemory.date}</p>
          <img className="memory-picture" src={memoryImageSrc(currentMemory.image)} alt="Memory Lane picture slot" />
          <button className="primary" type="button" onClick={leaveQuestion}>
            Continue
          </button>
        </div>
      )}

      {turn.kind === "paris" && (
        <div data-testid="disneyland-paris">
          <p className="kicker">Disneyland Paris</p>
          <h1>Memory photos</h1>
          <div className="paris-photos">
            {disneylandParis.photos.map((photo, index) => (
              <img
                key={index}
                className="memory-picture"
                src={memoryImageSrc(photo)}
                alt={`Disneyland Paris photo slot ${index + 1}`}
              />
            ))}
          </div>
          <p className="feedback good">{money(disneylandParis.prize)} added.</p>
          <button className="primary" type="button" onClick={leaveQuestion}>
            Continue
          </button>
        </div>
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
        <div data-testid="jail-double">
          <p className="kicker">Jail</p>
          <h1>{copy.jailTitle}</h1>
          <p className="lead">{statusNote === copy.jailFailLead ? copy.jailFailLead : copy.jailLead}</p>
        </div>
      )}

      {turn.kind === "rescue" && (
        <>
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
            <button className="primary" type="button" onClick={() => start()}>
              Open your gift
            </button>
          </section>
        </main>
      )}

      {phase === "play" && (
        <main className="play-layout">
          <Board position={position} lastRoll={lastRoll} rolling={rolling}>
            <div className="center-rest">
              <h2>MOM-OPOLY</h2>
              <div className="dice-row" aria-live="polite">
                <span className="die-spot" style={{ left: `${dieSpots[0].x}%`, top: `${dieSpots[0].y}%` }}>
                  <Die value={lastRoll?.[0] ?? 1} rolling={rolling} />
                </span>
                <span className="die-spot" style={{ left: `${dieSpots[1].x}%`, top: `${dieSpots[1].y}%` }}>
                  <Die value={lastRoll?.[1] ?? 1} rolling={rolling} delay />
                </span>
              </div>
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
          </Board>
          <div className="side-stack">
            <aside className="bank-panel" data-testid="money-bank" aria-live="polite">
              <p>Money in the bank</p>
              <strong>{money(total)}</strong>
            </aside>
            {showPanel ? (
              <section className="card event-panel" data-testid="side-question">
                {eventPanel}
              </section>
            ) : null}
          </div>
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
