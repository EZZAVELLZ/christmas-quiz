import { useEffect, useMemo, useState } from "react";
import { Board, Die, TOKEN_HOP_MS } from "./Board";
import {
  board,
  copy,
  finaleTotal,
  gift,
  hawkesyardIndex,
  hawkesyardMessage,
  jailIndex,
  memoryImageSrc,
  memoryStopAt,
  money,
  mysteryQuestions,
  nextPropertyIndex,
  openingPrize,
  placesLeftAfter,
  preHawkesyardTarget,
  stopForPlace,
} from "./data/quiz";

type Phase = "welcome" | "play" | "finale";
type Turn =
  | { kind: "ready" }
  | { kind: "busy" }
  | { kind: "question"; spaceIndex: number }
  | { kind: "memory"; spaceIndex: number }
  | { kind: "mystery" }
  | { kind: "mysteryQuestion" }
  | { kind: "home" }
  | { kind: "jail" }
  | { kind: "bail" }
  | { kind: "rescue" }
  | { kind: "rest"; spaceIndex: number };

const PROGRESS_KEY = "christmas-board-progress-v4";
const SESSION_KEY = "christmas-board-open";
const QUESTION_ROLLS = 10;
const STORY_JAIL_ROLL = 11;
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

function isPlace(index: number) {
  const space = board[index];
  return Boolean(space && (space.kind === "property" || space.kind === "rest") && space.name);
}

function isQuestionPlace(index: number) {
  const space = board[index];
  return space?.kind === "property" && Boolean(space.name);
}

function rollToIndex(from: number, target: number): [number, number] {
  const steps = (target - from + board.length) % board.length || board.length;
  if (steps >= 2 && steps <= 12) return diceForTotal(steps);
  return diceForTotal(2);
}

function normalizeAnswer(value: string) {
  return value.trim().toLowerCase().replace(/[.!?]+$/g, "").replace(/\s+/g, " ");
}

function openingQuestionRoll(from: number, visited: string[], avoidEvesham = false): { dice: [number, number]; target: number } {
  const options: { dice: [number, number]; target: number }[] = [];
  for (let first = 1; first <= 6; first += 1) {
    for (let second = 1; second <= 6; second += 1) {
      const index = (from + first + second) % board.length;
      const name = board[index]?.name ?? "";
      if (!isQuestionPlace(index) || name === "Hawkesyard road" || visited.includes(name)) continue;
      if (avoidEvesham && name === "Evesham") continue;
      options.push({ dice: [first, second], target: index });
    }
  }
  if (options.length) return options[Math.floor(Math.random() * options.length)] ?? options[0];
  for (let step = 1; step <= board.length; step += 1) {
    const index = (from + step) % board.length;
    const name = board[index]?.name ?? "";
    if (!isQuestionPlace(index) || name === "Hawkesyard road" || visited.includes(name)) continue;
    if (avoidEvesham && name === "Evesham") continue;
    return { dice: rollToIndex(from, index), target: index };
  }
  return { dice: randomDice(), target: (from + 2) % board.length };
}

const memoryIndexes = [5, 15, 25, 35];

function nextTourRoll(
  from: number,
  visited: string[],
  mysteryAsked: number,
  visitedMemory: number[],
): { dice: [number, number]; target: number } {
  const placesLeft = board.some(
    (space, index) => isPlace(index) && space.name !== "Hawkesyard road" && !visited.includes(space.name),
  );
  const memoryLeft = memoryIndexes.some((index) => !visitedMemory.includes(index));
  if (!placesLeft && !memoryLeft) return { dice: rollToIndex(from, hawkesyardIndex), target: hawkesyardIndex };

  const wantMystery = placesLeft && mysteryAsked < mysteryQuestions.length;
  if (wantMystery) {
    for (let steps = 2; steps <= 12; steps += 1) {
      const index = (from + steps) % board.length;
      if (board[index]?.kind === "mystery") return { dice: diceForTotal(steps), target: index };
    }
  }

  if (memoryLeft) {
    for (let steps = 2; steps <= 12; steps += 1) {
      const index = (from + steps) % board.length;
      if (board[index]?.kind === "memory" && !visitedMemory.includes(index)) {
        return { dice: diceForTotal(steps), target: index };
      }
    }
  }

  if (placesLeft) {
    const options: { dice: [number, number]; target: number }[] = [];
    for (let first = 1; first <= 6; first += 1) {
      for (let second = 1; second <= 6; second += 1) {
        const index = (from + first + second) % board.length;
        const space = board[index];
        if (!space || !isPlace(index) || space.name === "Hawkesyard road" || visited.includes(space.name)) continue;
        options.push({ dice: [first, second], target: index });
      }
    }
    if (options.length) return options[Math.floor(Math.random() * options.length)] ?? options[0];
    for (let step = 1; step <= board.length; step += 1) {
      const index = (from + step) % board.length;
      const space = board[index];
      if (!space || !isPlace(index) || space.name === "Hawkesyard road" || visited.includes(space.name)) continue;
      return { dice: rollToIndex(from, index), target: index };
    }
  }

  for (let steps = 12; steps >= 2; steps -= 1) {
    const index = (from + steps) % board.length;
    const space = board[index];
    if (!space || index === hawkesyardIndex) continue;
    if (space.kind === "property" || space.kind === "rest") continue;
    if (space.kind === "memory" && visitedMemory.includes(index)) continue;
    return { dice: diceForTotal(steps), target: index };
  }
  return { dice: diceForTotal(2), target: (from + 2) % board.length };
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

function Confetti({ count = 28, burst = false }: { count?: number; burst?: boolean }) {
  const bits = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        left: `${(i * 17) % 100}%`,
        color: ["#b4232c", "#d4a017", "#1f7a45", "#fff6e8", "#2f6fbf", "#c4519a"][i % 6],
        delay: `${(i % 12) * 0.05}s`,
        drift: `${((i % 9) - 4) * 18}px`,
      })),
    [count],
  );
  return (
    <div className={`confetti${burst ? " confetti-burst" : ""}`} data-testid={burst ? "hawkesyard-confetti" : undefined} aria-hidden="true">
      {bits.map((bit) => (
        <i
          key={bit.id}
          style={{ left: bit.left, background: bit.color, animationDelay: bit.delay, ["--drift" as string]: bit.drift }}
        />
      ))}
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState<Phase>(() => (openedThisSession() ? "play" : "welcome"));
  const [position, setPosition] = useState(0);
  const [total, setTotal] = useState(0);
  const [bankAmount, setBankAmount] = useState(0);
  const [bankTone, setBankTone] = useState<"gold" | "red" | "green">("gold");
  const [bankMotion, setBankMotion] = useState<"still" | "fall" | "rise" | "count">("still");
  const [visitedPlaces, setVisitedPlaces] = useState<string[]>([]);
  const [visitedMemory, setVisitedMemory] = useState<number[]>([]);
  const [mysteryAsked, setMysteryAsked] = useState(0);
  const [mysteryResult, setMysteryResult] = useState<"ask" | "right" | "wrong">("ask");
  const [bailFull, setBailFull] = useState(0);
  const [rescueReady, setRescueReady] = useState(false);
  const [landings, setLandings] = useState(0);
  const [rollCount, setRollCount] = useState(0);
  const [jailFails, setJailFails] = useState(0);
  const [storyJail, setStoryJail] = useState(false);
  const [storyJailDone, setStoryJailDone] = useState(false);
  const [turn, setTurn] = useState<Turn>({ kind: "ready" });
  const [lastRoll, setLastRoll] = useState<[number, number] | null>(null);
  const [dieSpots, setDieSpots] = useState(randomDieSpots);
  const [rolling, setRolling] = useState(false);
  const [flying, setFlying] = useState(false);
  const [statusNote, setStatusNote] = useState<string | undefined>();
  const [picked, setPicked] = useState<string | null>(null);
  const [status, setStatus] = useState<"ask" | "right" | "wrong">("ask");
  const [awardedThisTurn, setAwardedThisTurn] = useState(false);
  const [typedAnswer, setTypedAnswer] = useState("");
  const [matches, setMatches] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [stopPrize, setStopPrize] = useState(0);

  useEffect(() => {
    if (bankTone === "gold") setBankAmount(total);
  }, [total, bankTone]);

  const resetBankStory = () => {
    setBankAmount(0);
    setBankTone("gold");
    setBankMotion("still");
    setBailFull(0);
    setRescueReady(false);
  };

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
    setTypedAnswer("");
    setMatches({});
    setSelected([]);
    setRollCount(0);
    setJailFails(0);
    setStoryJail(false);
    setFlying(false);
    setVisitedPlaces([]);
    setVisitedMemory([]);
    setMysteryAsked(0);
    setMysteryResult("ask");
    resetBankStory();
    setPhase("play");
  };

  const animateBank = async (from: number, to: number, motion: "fall" | "rise") => {
    setBankMotion(motion);
    const frames = 18;
    for (let frame = 1; frame <= frames; frame += 1) {
      setBankAmount(Math.round((from + ((to - from) * frame) / frames) * 100) / 100);
      await wait(55);
    }
    setBankAmount(to);
    setBankMotion("still");
  };

  const showFinale = (nextPosition: number, nextTotal: number, nextLandings: number) => {
    setPosition(nextPosition);
    setTotal(nextTotal);
    setLandings(nextLandings);
    setPhase("finale");
  };

  const markVisited = (name: string) => {
    setVisitedPlaces((current) => (current.includes(name) ? current : [...current, name]));
  };

  const beginHome = async (nextLandings: number, fromTotal: number) => {
    const startTotal = fromTotal < preHawkesyardTarget ? preHawkesyardTarget : fromTotal;
    if (startTotal !== fromTotal) {
      setTotal(startTotal);
      setBankAmount(startTotal);
    }
    setTurn({ kind: "home" });
    setBankTone("green");
    setBankMotion("count");
    const frames = 32;
    for (let frame = 1; frame <= frames; frame += 1) {
      setBankAmount(Math.round((startTotal + ((finaleTotal - startTotal) * frame) / frames) * 100) / 100);
      await wait(80);
    }
    setBankAmount(finaleTotal);
    setTotal(finaleTotal);
    await wait(700);
    showFinale(hawkesyardIndex, finaleTotal, nextLandings);
  };

  const landOn = (spaceIndex: number, nextLandings: number, nextTotal: number) => {
    const space = board[spaceIndex];
    setPosition(spaceIndex);
    setLandings(nextLandings);
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);
    setTypedAnswer("");
    setMatches({});
    setSelected([]);
    setMysteryResult("ask");

    if (!space) {
      setTurn({ kind: "ready" });
      return;
    }

    if (space.name === "Hawkesyard road") {
      markVisited(space.name);
      void beginHome(nextLandings, nextTotal);
      return;
    }

    if (space.kind === "mystery") {
      if (!storyJailDone) {
        setTurn({ kind: "mystery" });
        return;
      }
      setTurn({ kind: "mysteryQuestion" });
      return;
    }

    if (space.kind === "jail") {
      setTurn({ kind: "rest", spaceIndex });
      return;
    }

    if (space.kind === "memory") {
      setVisitedMemory((current) => (current.includes(spaceIndex) ? current : [...current, spaceIndex]));
      const awarded = nextTotal + (memoryStopAt(spaceIndex)?.prize ?? 0);
      setTotal(awarded);
      setTurn({ kind: "memory", spaceIndex });
      return;
    }

    if (space.kind === "property" && space.name) {
      markVisited(space.name);
      setStopPrize(openingPrize(nextLandings, space.name, nextTotal, placesLeftAfter(visitedPlaces, space.name)));
      setTurn({ kind: "question", spaceIndex });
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
        await moveToken(jailIndex, next);
        landOn(next, nextLandings, total);
        return;
      }

      const nextFails = jailFails + 1;
      setJailFails(nextFails);
      if (nextFails >= 3) {
        setBailFull(total);
        setRescueReady(false);
        setTurn({ kind: "bail" });
        setStatusNote("Spend 80% to leave");
        return;
      }
      setTurn({ kind: "jail" });
      setStatusNote(copy.jailFailLead);
      return;
    }

    if (turn.kind !== "ready" && turn.kind !== "rest") return;
    setTurn({ kind: "busy" });
    const plan =
      rollCount < QUESTION_ROLLS
        ? openingQuestionRoll(position, visitedPlaces, landings === 9)
        : rollCount === QUESTION_ROLLS
          ? (() => {
              const dice = openingMysteryRoll(position);
              return { dice, target: (position + dice[0] + dice[1]) % board.length };
            })()
          : nextTourRoll(position, visitedPlaces, mysteryAsked, visitedMemory);
    await animateRoll(plan.dice);
    setRollCount((count) => count + 1);
    setStatusNote(undefined);
    const cursor = await moveToken(position, plan.target);
    landOn(cursor, landings + 1, total);
  };

  const moveToken = async (from: number, to: number) => {
    let cursor = from;
    const steps = (to - from + board.length) % board.length;
    for (let step = 1; step <= steps; step += 1) {
      cursor = (from + step) % board.length;
      setPosition(cursor);
      await wait(TOKEN_HOP_MS + 40);
    }
    return cursor;
  };

  const currentStop =
    turn.kind === "question" ? stopForPlace(board[turn.spaceIndex]?.name ?? "", board[turn.spaceIndex]?.questionId) : null;
  const currentQuestion = currentStop?.kind === "choice" ? currentStop : null;
  const currentMemory = turn.kind === "memory" ? memoryStopAt(turn.spaceIndex) : null;
  const currentPrize = turn.kind === "question" ? stopPrize : 0;
  const currentMystery = mysteryQuestions[mysteryAsked % mysteryQuestions.length];

  const choose = (choice: string) => {
    if (!currentQuestion || status === "right") return;
    if (currentStop?.kind === "choice" && currentStop.answersPending) return;
    setPicked(choice);
    if (choice === currentQuestion.answer) {
      awardStop();
    } else {
      setStatus("wrong");
    }
  };

  const submitText = () => {
    if (currentStop?.kind !== "text" || status === "right") return;
    if (typedAnswer.trim().toLowerCase() === currentStop.answer.toLowerCase()) awardStop();
    else setStatus("wrong");
  };

  const submitMatch = () => {
    if (currentStop?.kind !== "match" || status === "right") return;
    const complete = currentStop.pairs.every((pair) => matches[pair.person] === pair.item);
    if (complete) awardStop();
    else setStatus("wrong");
  };

  const toggleMulti = (label: string) => {
    if (currentStop?.kind !== "multi" || status !== "ask") return;
    setSelected((current) => (current.includes(label) ? current.filter((item) => item !== label) : [...current, label]));
  };

  const submitMulti = () => {
    if (currentStop?.kind !== "multi" || status === "right") return;
    const correct = currentStop.choices.filter((choice) => choice.correct).map((choice) => choice.label);
    const pickedEveryCorrect = correct.every((label) => selected.includes(label));
    const pickedWrong = currentStop.choices.some((choice) => !choice.correct && selected.includes(choice.label));
    if (pickedEveryCorrect && !pickedWrong && selected.length === correct.length) awardStop();
    else setStatus("wrong");
  };

  const leaveQuestion = () => {
    setTurn({ kind: "ready" });
    setPicked(null);
    setStatus("ask");
    setAwardedThisTurn(false);
    setTypedAnswer("");
    setMatches({});
    setSelected([]);
    setMysteryResult("ask");
  };

  const leaveMystery = () => {
    setMysteryAsked((count) => count + 1);
    leaveQuestion();
  };

  const submitMysteryText = () => {
    if (currentMystery?.kind !== "text" || mysteryResult !== "ask") return;
    const given = normalizeAnswer(typedAnswer);
    setMysteryResult(currentMystery.answers.includes(given) ? "right" : "wrong");
  };

  const chooseMystery = (choice: string) => {
    if (currentMystery?.kind !== "choice" || mysteryResult !== "ask") return;
    setPicked(choice);
    setMysteryResult(choice === currentMystery.answer ? "right" : "wrong");
  };

  const judgeMystery = (correct: boolean) => {
    if (currentMystery?.kind !== "judge" || mysteryResult !== "ask") return;
    setMysteryResult(correct ? "right" : "wrong");
  };

  const awardStop = () => {
    if (status === "right") return;
    setStatus("right");
    if (!awardedThisTurn) {
      setTotal(total + currentPrize);
      setAwardedThisTurn(true);
    }
  };

  const sendToJail = async () => {
    setTurn({ kind: "busy" });
    const jailSteps = (jailIndex - position + board.length) % board.length;
    if (jailSteps > 0 && jailSteps <= 12) {
      await moveToken(position, jailIndex);
    } else {
      setPosition(jailIndex);
      await wait(jailSteps === 0 ? 40 : TOKEN_HOP_MS + 40);
    }
    setJailFails(0);
    setStoryJail(rollCount === STORY_JAIL_ROLL);
    setStatusNote("In jail");
    setTurn({ kind: "jail" });
  };

  const payBail = async () => {
    setTurn({ kind: "busy" });
    const kept = Math.round(bailFull * 20) / 100;
    setBankTone("red");
    await animateBank(bailFull, kept, "fall");
    setTotal(kept);
    setBankAmount(kept);
    await wait(900);
    setRescueReady(false);
    setTurn({ kind: "rescue" });
    setStatusNote("Helicopter rescue");
    setBankTone("green");
    await animateBank(kept, bailFull, "rise");
    setTotal(bailFull);
    setBankAmount(bailFull);
    setRescueReady(true);
  };

  const leaveRescue = () => {
    if (!rescueReady) return;
    setTurn({ kind: "busy" });
    setStatusNote("Helicopter rescue");
    setStoryJailDone(true);
    setBankTone("gold");
    setFlying(true);
  };

  const finishFlight = () => {
    setFlying(false);
    setPosition(0);
    setStatusNote("Back at Start");
    setTurn({ kind: "ready" });
  };

  const canRoll = turn.kind === "ready" || turn.kind === "rest" || turn.kind === "jail";
  const showPanel =
    turn.kind === "question" ||
    turn.kind === "memory" ||
    turn.kind === "mystery" ||
    turn.kind === "mysteryQuestion" ||
    turn.kind === "home" ||
    turn.kind === "jail" ||
    turn.kind === "rest";

  const eventPanel = (
    <>
      {turn.kind === "mysteryQuestion" && currentMystery && (
        <div data-testid="mystery-question">
          <p className="kicker">Mystery parcel</p>
          <h1>{currentMystery.prompt}</h1>
          {currentMystery.kind === "judge" && (
            <>
              <p className="lead">Mum answers, then the family judges.</p>
              {mysteryResult === "ask" && (
                <>
                  <form
                    className="answer-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                    }}
                  >
                    <input
                      data-testid="mystery-answer"
                      value={typedAnswer}
                      onChange={(event) => setTypedAnswer(event.target.value)}
                      aria-label="Your answer"
                    />
                  </form>
                  <div className="row-actions">
                    <button className="primary" type="button" data-testid="family-correct" onClick={() => judgeMystery(true)}>
                      Correct
                    </button>
                    <button className="secondary" type="button" data-testid="family-wrong" onClick={() => judgeMystery(false)}>
                      Not correct
                    </button>
                  </div>
                </>
              )}
            </>
          )}
          {currentMystery.kind === "text" && mysteryResult === "ask" && (
            <form
              className="answer-form"
              onSubmit={(event) => {
                event.preventDefault();
                submitMysteryText();
              }}
            >
              <input
                data-testid="mystery-answer"
                value={typedAnswer}
                onChange={(event) => setTypedAnswer(event.target.value)}
                aria-label="Your answer"
              />
              <button className="primary" type="submit">
                Check
              </button>
            </form>
          )}
          {currentMystery.kind === "choice" && (
            <div className="choices">
              {currentMystery.choices.map((choice) => {
                let extra = "";
                if (picked === choice && mysteryResult === "right") extra = " correct";
                if (picked === choice && mysteryResult === "wrong") extra = " wrong";
                return (
                  <button
                    key={choice}
                    className={`choice${extra}`}
                    type="button"
                    disabled={mysteryResult !== "ask"}
                    onClick={() => chooseMystery(choice)}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          )}
          {mysteryResult === "right" && <p className="feedback good">Yes, that's right.</p>}
          {mysteryResult === "wrong" && <p className="feedback kind">Not quite.</p>}
          {mysteryResult !== "ask" && (
            <button className="primary" type="button" data-testid="mystery-continue" onClick={leaveMystery}>
              Continue
            </button>
          )}
        </div>
      )}

      {turn.kind === "home" && (
        <div data-testid="hawkesyard-home">
          <p className="kicker">Hawkesyard road</p>
          <h1>{hawkesyardMessage}</h1>
          <img
            className="hawkesyard-family hawkesyard-family-card"
            src={`${import.meta.env.BASE_URL}hawkesyard-family.png`}
            alt="Family"
          />
        </div>
      )}

      {turn.kind === "rest" && (
        <div data-testid="rest-stop">
          <p className="kicker">{board[turn.spaceIndex]?.name}</p>
          <h1>{board[turn.spaceIndex]?.kind === "jail" ? copy.jailVisitLead : copy.restLead}</h1>
        </div>
      )}

      {turn.kind === "question" && currentStop && (
        <>
          <p className="progress">{board[turn.spaceIndex]?.name}</p>
          <h1>{currentStop.prompt}</h1>
          {currentStop.kind === "choice" && currentStop.image && (
            <img
              className="stop-photo"
              data-testid={
                currentStop.image === "petes-sew-good.jpg"
                  ? "petes-photo"
                  : currentStop.image === "crete.jpg"
                    ? "crete-photo"
                    : currentStop.image === "scouts.jpg"
                      ? "scouts-photo"
                      : "stop-photo"
              }
              src={memoryImageSrc(currentStop.image)}
              alt={currentStop.alt ?? board[turn.spaceIndex]?.name ?? "Stop photo"}
            />
          )}
          {currentPrize > 0 && <p className="amount-banner">Worth {money(currentPrize)}</p>}
          {currentStop.kind === "choice" && currentStop.answersPending && (
            <p className="lead">
              {currentStop.choices.some((choice) => choice.startsWith("Placeholder"))
                ? "Placeholder answers. Ezra will add the real choices later."
                : "The correct answer is still pending. Ezra will mark it later."}
            </p>
          )}

          {currentStop.kind === "choice" && !(currentStop.image && status === "right") && (
            <div className="choices">
              {currentStop.choices.map((choice) => {
                let extra = "";
                if (picked === choice && status === "right") extra = " correct";
                if (picked === choice && status === "wrong") extra = " wrong";
                return (
                  <button
                    key={choice}
                    className={`choice${extra}`}
                    type="button"
                    disabled={Boolean(currentStop.answersPending)}
                    onClick={() => choose(choice)}
                  >
                    {choice}
                  </button>
                );
              })}
              {currentStop.answersPending && status !== "right" && (
                <button className="primary" type="button" data-testid="placeholder-continue" onClick={awardStop}>
                  Continue
                </button>
              )}
            </div>
          )}

          {currentStop.kind === "text" && status !== "right" && (
            <form
              className="answer-form"
              onSubmit={(event) => {
                event.preventDefault();
                submitText();
              }}
            >
              <input
                data-testid="text-answer"
                value={typedAnswer}
                onChange={(event) => setTypedAnswer(event.target.value)}
                aria-label="Your answer"
              />
              <button className="primary" type="submit">
                Check
              </button>
            </form>
          )}

          {currentStop.kind === "multi" && (
            <div className="choices">
              {currentStop.choices.map((choice) => {
                const on = selected.includes(choice.label);
                let extra = "";
                if (status === "right" && choice.correct) extra = " correct";
                else if (status === "wrong" && on && choice.correct) extra = " correct";
                else if (status === "wrong" && on && !choice.correct) extra = " wrong";
                else if (on) extra = " picked";
                const showNote = status === "wrong" && on && Boolean(choice.note);
                return (
                  <button
                    key={choice.label}
                    className={`choice${extra}`}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleMulti(choice.label)}
                  >
                    {choice.label}
                    {showNote && <span className="choice-note">{choice.note}</span>}
                  </button>
                );
              })}
              {status === "ask" && (
                <button className="primary" type="button" onClick={submitMulti}>
                  Check
                </button>
              )}
            </div>
          )}

          {currentStop.kind === "match" && status !== "right" && (
            <div className="match-list">
              {currentStop.pairs.map((pair) => (
                <label key={pair.person} className="match-row">
                  <span>{pair.person}</span>
                  <select
                    data-testid={`match-${pair.person}`}
                    value={matches[pair.person] ?? ""}
                    onChange={(event) => setMatches((current) => ({ ...current, [pair.person]: event.target.value }))}
                  >
                    <option value="">Choose an item</option>
                    {currentStop.pairs.map((option) => (
                      <option key={option.item} value={option.item}>
                        {option.item}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <button className="primary" type="button" onClick={submitMatch}>
                Check matches
              </button>
            </div>
          )}

          {currentStop.kind === "perform" && status !== "right" && (
            <button className="primary" type="button" data-testid="confirm-sign" onClick={awardStop}>
              I did the hand sign
            </button>
          )}

          {currentStop.kind === "spoken" && status !== "right" && (
            <button className="primary" type="button" data-testid="got-it-right" onClick={awardStop}>
              I got it right
            </button>
          )}

          {currentStop.kind === "fact" && status !== "right" && (
            <button className="primary" type="button" data-testid="fact-continue" onClick={awardStop}>
              Continue
            </button>
          )}

          {currentStop.kind === "photo" && status !== "right" && (
            <div data-testid="yenton-photo">
              <img
                className="memory-picture"
                data-testid="yenton-nathaniel"
                src={memoryImageSrc(currentStop.image, "nathaniel-placeholder.svg")}
                alt={currentStop.alt}
              />
              <button className="primary" type="button" data-testid="photo-continue" onClick={awardStop}>
                Continue
              </button>
            </div>
          )}

          {currentStop.kind === "gift" && status !== "right" && (
            <button className="primary" type="button" data-testid="gift-continue" onClick={awardStop}>
              Continue
            </button>
          )}

          {status === "right" && (
            <>
              <p className="feedback good">
                {currentStop.kind === "fact" ||
                currentStop.kind === "gift" ||
                currentStop.kind === "photo" ||
                (currentStop.kind === "choice" && currentStop.answersPending)
                  ? currentPrize > 0
                    ? `${money(currentPrize)} added.`
                    : "Continue when you are ready."
                  : currentPrize > 0
                    ? `Yes! ${money(currentPrize)} added.`
                    : "Yes!"}
              </p>
              {currentStop.kind === "choice" && currentStop.thanks && <p className="feedback good">{currentStop.thanks}</p>}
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
                    setTypedAnswer("");
                    setMatches({});
                    setSelected([]);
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
          {("images" in currentMemory ? currentMemory.images : [currentMemory.image]).map((image, index) => (
            <img
              key={`${image}-${index}`}
              className={`memory-picture${"images" in currentMemory && currentMemory.images.length > 1 ? " memory-picture-pair" : ""}`}
              data-testid={image ? "memory-photo" : "memory-placeholder"}
              data-photo={image || undefined}
              src={memoryImageSrc(image)}
              alt={image ? `${currentMemory.place}, ${currentMemory.date}` : "Memory Lane picture slot"}
            />
          ))}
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

    </>
  );

  return (
    <div className="app-shell">
      <Snow />
      {phase === "play" && turn.kind === "home" && <Confetti count={160} burst />}

      {phase === "welcome" && (
        <main className="card">
          <section>
            <div className="welcome-tree" aria-hidden="true">
              🎄
            </div>
            <p className="kicker">A gift from {gift.fromWhom}</p>
            <h1>Merry Christmas, {gift.forWhom}</h1>
            <p className="lead">{copy.welcomeLead}</p>
            <p className="lead">Brownies still asks a placeholder question.</p>
            <button className="primary" type="button" onClick={() => start()}>
              Open your gift
            </button>
          </section>
        </main>
      )}

      {phase === "play" && (
        <main className="play-layout">
          <Board
            position={position}
            lastRoll={lastRoll}
            rolling={rolling}
            flightTo={flying ? 0 : null}
            onFlightEnd={finishFlight}
          >
            <div className="center-rest">
              {turn.kind === "home" ? (
                <img
                  className="hawkesyard-family"
                  data-testid="hawkesyard-family"
                  src={`${import.meta.env.BASE_URL}hawkesyard-family.png`}
                  alt="Family"
                />
              ) : (
                <h2>MOM-OPOLY</h2>
              )}
              {turn.kind !== "home" && (
                <div className="dice-row" aria-live="polite">
                  <span className="die-spot" style={{ left: `${dieSpots[0].x}%`, top: `${dieSpots[0].y}%` }}>
                    <Die value={lastRoll?.[0] ?? 1} rolling={rolling} />
                  </span>
                  <span className="die-spot" style={{ left: `${dieSpots[1].x}%`, top: `${dieSpots[1].y}%` }}>
                    <Die value={lastRoll?.[1] ?? 1} rolling={rolling} delay />
                  </span>
                </div>
              )}
              {turn.kind !== "home" && (
                <button
                  className="roll-button"
                  type="button"
                  data-testid="roll-dice"
                  onClick={() => void rollDice()}
                  disabled={!canRoll || rolling}
                >
                  {rolling ? "Rolling…" : "Roll"}
                </button>
              )}
            </div>
          </Board>
          <div className="side-stack">
            <aside
              className={`bank-panel bank-${bankTone}${bankMotion === "still" ? "" : ` bank-${bankMotion}`}${turn.kind === "home" ? " bank-count" : ""}`}
              data-testid="money-bank"
              aria-live="polite"
            >
              <p>Money in the bank</p>
              <strong data-testid="money-amount">{money(bankAmount)}</strong>
            </aside>
            {showPanel ? (
              <section className="card event-panel" data-testid="side-question">
                {eventPanel}
              </section>
            ) : null}
          </div>
        </main>
      )}

      {phase === "play" && turn.kind === "bail" && (
        <div className="story-popup" data-testid="bail-popup" role="dialog" aria-modal="true" aria-labelledby="bail-title">
          <section className="card story-popup-card">
            <p className="kicker">Jail</p>
            <h1 id="bail-title">You need to spend 80% of your money to leave</h1>
            <p className="lead">Three rolls, and still no double. The only way out is to pay 80% of the money in the bank.</p>
            <button className="primary" type="button" data-testid="pay-bail" onClick={() => void payBail()}>
              Spend 80%
            </button>
          </section>
        </div>
      )}

      {phase === "play" && turn.kind === "rescue" && (
        <div className="story-popup" data-testid="rescue-popup" role="dialog" aria-modal="true" aria-labelledby="rescue-title">
          <section className="card story-popup-card">
            <p className="kicker">Rescue</p>
            <h1 id="rescue-title">Helicopter rescue</h1>
            <p className="lead">{copy.rescueLead}</p>
            <div className="kids">
              {gift.children.map((child) => (
                <div key={child} className="kid arrived">
                  <span aria-hidden="true">🚁</span>
                  <strong>{child}</strong>
                </div>
              ))}
            </div>
            <button
              className="primary"
              type="button"
              data-testid="kids-rescue"
              onClick={leaveRescue}
              disabled={!rescueReady}
            >
              Continue
            </button>
          </section>
        </div>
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
                setVisitedPlaces([]);
                setMysteryAsked(0);
                setMysteryResult("ask");
                resetBankStory();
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
