import { board, money, questionById } from "./data/quiz";

type BoardProps = {
  position: number;
  lastRoll: number | null;
  rolling: boolean;
  statusNote?: string;
};

type Side = "corner" | "left" | "top" | "right" | "bottom";

function cellPlacement(index: number): { gridColumn: number; gridRow: number; side: Side } {
  if (index === 0) return { gridColumn: 1, gridRow: 6, side: "corner" };
  if (index < 5) return { gridColumn: 1, gridRow: 6 - index, side: "left" };
  if (index === 5) return { gridColumn: 1, gridRow: 1, side: "corner" };
  if (index < 10) return { gridColumn: index - 4, gridRow: 1, side: "top" };
  if (index === 10) return { gridColumn: 6, gridRow: 1, side: "corner" };
  if (index < 15) return { gridColumn: 6, gridRow: index - 9, side: "right" };
  if (index === 15) return { gridColumn: 6, gridRow: 6, side: "corner" };
  return { gridColumn: 21 - index, gridRow: 6, side: "bottom" };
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
      <div className="board" role="img" aria-label={`MOM-OPOLY board. Mum is on ${here?.name ?? "the board"}.`}>
        {board.map((space, index) => {
          const place = cellPlacement(index);
          const prize =
            space.kind === "property" && space.questionId ? money(questionById(space.questionId).prize) : null;
          return (
            <div
              key={`${space.name}-${index}`}
              className={`space side-${place.side} kind-${space.kind}${index === position ? " current" : ""}`}
              style={{
                gridColumn: place.gridColumn,
                gridRow: place.gridRow,
                ["--space-color" as string]: space.color ?? "transparent",
              }}
            >
              {space.kind === "property" && <span className="space-bar" />}
              {space.kind === "start" && <span className="start-arrow" aria-hidden="true" />}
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
          <h2>MOM-OPOLY</h2>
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
