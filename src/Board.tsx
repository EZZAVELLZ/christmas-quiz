import type { ReactNode } from "react";
import { board } from "./data/quiz";

type BoardProps = {
  position: number;
  lastRoll: number | null;
  rolling: boolean;
  statusNote?: string;
  totalLabel: string;
  children?: ReactNode;
};

type Side = "corner" | "left" | "top" | "right" | "bottom";

const SIDE = 11;

function cellPlacement(index: number): { gridColumn: number; gridRow: number; side: Side } {
  if (index === 0) return { gridColumn: 1, gridRow: SIDE, side: "corner" };
  if (index < SIDE - 1) return { gridColumn: 1, gridRow: SIDE - index, side: "left" };
  if (index === SIDE - 1) return { gridColumn: 1, gridRow: 1, side: "corner" };
  if (index < SIDE * 2 - 2) return { gridColumn: index - (SIDE - 2), gridRow: 1, side: "top" };
  if (index === SIDE * 2 - 2) return { gridColumn: SIDE, gridRow: 1, side: "corner" };
  if (index < SIDE * 3 - 3) return { gridColumn: SIDE, gridRow: index - (SIDE * 2 - 3), side: "right" };
  if (index === SIDE * 3 - 3) return { gridColumn: SIDE, gridRow: SIDE, side: "corner" };
  return { gridColumn: SIDE * 4 - 3 - index, gridRow: SIDE, side: "bottom" };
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

export function Board({ position, lastRoll, rolling, statusNote, totalLabel, children }: BoardProps) {
  const here = board[position];

  return (
    <div className="board-wrap">
      <div className="board" role="img" aria-label={`MOM-OPOLY board. Mum is on ${here?.name ?? "the board"}.`}>
        {board.map((space, index) => {
          const place = cellPlacement(index);
          return (
            <div
              key={`${space.name}-${index}`}
              className={`space side-${place.side} kind-${space.kind}${index === position ? " current" : ""}`}
              style={{
                gridColumn: place.gridColumn,
                gridRow: place.gridRow,
                ["--space-color" as string]: space.color ?? "transparent",
              }}
              title={space.name}
            >
              {space.kind === "property" && <span className="space-bar" />}
              {space.kind === "start" && <span className="start-arrow" aria-hidden="true" />}
              {space.kind === "jail" && (
                <span className="jail-bars" aria-hidden="true">
                  <i /><i /><i /><i />
                </span>
              )}
              <span className="space-name">{space.shortName}</span>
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
          {children ?? (
            <>
              <p className="center-kicker">Christmas Board</p>
              <h2>MOM-OPOLY</h2>
              <p className="center-total">{totalLabel}</p>
              <div className="dice-row" aria-live="polite">
                <Die value={lastRoll ?? 1} rolling={rolling} />
              </div>
              <p className="center-here">
                {statusNote ?? (lastRoll ? `Rolled ${lastRoll}` : "Ready to roll")}
                <span>Now on {here?.name}</span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export { Die };
