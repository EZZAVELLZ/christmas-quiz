import { useEffect, useMemo, useRef, useState } from "react";
import { mazeGame, money } from "../data/quiz";

type Props = {
  onAward: (amount: number) => void;
  onContinue: () => void;
};

const MAP = [
  "###########",
  "#S..#.....#",
  "#.#.#.###.#",
  "#.#...#...#",
  "#.###.#.#.#",
  "#.....#.#.#",
  "###.#.#...#",
  "#...#....E#",
  "###########",
];

type Dir = "up" | "down" | "left" | "right";

function findStart(): { x: number; y: number } {
  for (let y = 0; y < MAP.length; y += 1) {
    const x = MAP[y].indexOf("S");
    if (x >= 0) return { x, y };
  }
  return { x: 1, y: 1 };
}

export function Maze({ onAward, onContinue }: Props) {
  const start = useMemo(() => findStart(), []);
  const [pos, setPos] = useState(start);
  const [won, setWon] = useState(false);
  const wonRef = useRef(false);
  const posRef = useRef(start);
  const onAwardRef = useRef(onAward);
  useEffect(() => {
    onAwardRef.current = onAward;
  }, [onAward]);

  const move = (dir: Dir) => {
    if (wonRef.current) return;
    const delta = {
      up: { x: 0, y: -1 },
      down: { x: 0, y: 1 },
      left: { x: -1, y: 0 },
      right: { x: 1, y: 0 },
    }[dir];
    const current = posRef.current;
    const next = { x: current.x + delta.x, y: current.y + delta.y };
    const cell = MAP[next.y]?.[next.x];
    if (!cell || cell === "#") return;
    posRef.current = next;
    setPos(next);
    if (cell === "E") {
      wonRef.current = true;
      setWon(true);
      onAwardRef.current(mazeGame.prize);
    }
  };

  const moveRef = useRef(move);
  useEffect(() => {
    moveRef.current = move;
  });

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowUp" || event.key === "w") moveRef.current("up");
      if (event.key === "ArrowDown" || event.key === "s") moveRef.current("down");
      if (event.key === "ArrowLeft" || event.key === "a") moveRef.current("left");
      if (event.key === "ArrowRight" || event.key === "d") moveRef.current("right");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <section>
      <p className="kicker">Bonus round</p>
      <h1>{mazeGame.title}</h1>
      <p className="lead">{mazeGame.intro}</p>
      <p className="amount-banner">Prize at the end: {money(mazeGame.prize)}</p>
      <div
        className="maze-grid"
        role="img"
        aria-label="Christmas maze"
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${MAP[0].length}, 1fr)`,
          gap: 2,
          maxWidth: 420,
          margin: "0 auto 8px",
          background: "#0d241b",
          padding: 8,
          borderRadius: 16,
        }}
      >
        {MAP.flatMap((row, y) =>
          [...row].map((cell, x) => {
            const here = pos.x === x && pos.y === y;
            const wall = cell === "#";
            return (
              <div
                key={`${x}-${y}`}
                style={{
                  aspectRatio: "1",
                  borderRadius: 4,
                  background: wall ? "#1f4d38" : cell === "E" ? "#d4a017" : "#fff6e8",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "0.85rem",
                }}
              >
                {here ? "🎁" : cell === "E" && !here ? "⭐" : ""}
              </div>
            );
          }),
        )}
      </div>
      {!won && (
        <div className="pad" aria-label="Maze controls">
          <button className="up" type="button" onClick={() => move("up")} aria-label="Move up">
            ↑
          </button>
          <button className="left" type="button" onClick={() => move("left")} aria-label="Move left">
            ←
          </button>
          <button className="down" type="button" onClick={() => move("down")} aria-label="Move down">
            ↓
          </button>
          <button className="right" type="button" onClick={() => move("right")} aria-label="Move right">
            →
          </button>
        </div>
      )}
      {won && (
        <>
          <p className="feedback good">You found the present! {money(mazeGame.prize)} added.</p>
          <button className="primary" type="button" onClick={onContinue}>
            Continue the gift
          </button>
        </>
      )}
    </section>
  );
}
