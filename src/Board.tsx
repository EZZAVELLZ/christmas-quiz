import { board, money, questionById } from "./data/quiz";

type BoardProps = {
  position: number;
  lastRoll: number | null;
  rolling: boolean;
  statusNote?: string;
};

function cellPlacement(index: number): { gridColumn: number; gridRow: number } {
  if (index <= 5) return { gridColumn: 6 - index, gridRow: 6 };
  if (index <= 10) return { gridColumn: 1, gridRow: 11 - index };
  if (index <= 15) return { gridColumn: index - 9, gridRow: 1 };
  return { gridColumn: 6, gridRow: index - 14 };
}

function Die({ value, rolling }: { value: number; rolling: boolean }) {
  return (
    <div className={`die${rolling ? " rolling" : ""}`} aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => {
        const pipOn = [
          [],
          [4],
          [0, 8],
          [0, 4, 8],
          [0, 2, 6, 8],
          [0, 2, 4, 6, 8],
          [0, 2, 3, 5, 6, 8],
        ][value] ?? [];
        return <span key={i} className={pipOn.includes(i) ? "pip on" : "pip"} />;
      })}
    </div>
  );
}

export function Board({ position, lastRoll, rolling, statusNote }: BoardProps) {
  const here = board[position];

  return (
    <div className="board-wrap">
      <div className="board" role="img" aria-label={`Christmas board. Mum is on ${here?.name ?? "the board"}.`}>
        {board.map((space, index) => {
          const prize =
            space.kind === "property" && space.questionId ? money(questionById(space.questionId).prize) : null;
          return (
            <div
              key={`${space.name}-${index}`}
              className={`space kind-${space.kind}${index === position ? " current" : ""}`}
              style={{
                ...cellPlacement(index),
                ["--space-color" as string]: space.color ?? "transparent",
              }}
            >
              <span className="space-bar" />
              <span className="space-name">{space.shortName}</span>
              {prize && <span className="space-prize">{prize}</span>}
              {space.kind === "mystery" && <span className="space-prize">?</span>}
              {index === position && (
                <span className="token" title="Mum" aria-hidden="true">
                  ★
                </span>
              )}
            </div>
          );
        })}
        <div className="board-center">
          <p className="center-kicker">Christmas Board</p>
          <h2>Mum's festive Monopoly</h2>
          <div className="dice-row" aria-live="polite">
            <Die value={lastRoll ?? 1} rolling={rolling} />
          </div>
          <p className="center-here">
            {statusNote ?? (lastRoll ? `Rolled ${lastRoll}` : "Ready to roll")}
            <span>Now on {here?.name}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
