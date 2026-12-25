import { useLayoutEffect, useRef, type ReactNode } from "react";
import { board } from "./data/quiz";

type BoardProps = {
  position: number;
  lastRoll: [number, number] | null;
  rolling: boolean;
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

function Die({ value, rolling, delay }: { value: number; rolling: boolean; delay?: boolean }) {
  return (
    <div className={`die${rolling ? " rolling" : ""}${delay ? " delay" : ""}`} aria-hidden="true">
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

function fitCentreTitle(root: HTMLElement) {
  const centre = root.querySelector<HTMLElement>(".board-center");
  const title = centre?.querySelector<HTMLElement>("h2");
  if (!centre || !title) return;

  const margin = 3;
  title.style.width = "max-content";

  const fits = () => {
    const box = centre.getBoundingClientRect();
    const range = document.createRange();
    range.selectNodeContents(title);
    const word = range.getBoundingClientRect();
    return (
      word.left >= box.left + margin &&
      word.top >= box.top + margin &&
      word.right <= box.right - margin &&
      word.bottom <= box.bottom - margin
    );
  };

  let low = 16;
  let high = Math.max(32, Math.hypot(centre.clientWidth, centre.clientHeight));
  for (let step = 0; step < 20; step += 1) {
    const mid = (low + high) / 2;
    title.style.fontSize = `${mid}px`;
    if (fits()) low = mid;
    else high = mid;
  }
  title.style.fontSize = `${low}px`;
}

function fitSpaceNames(root: HTMLElement) {
  root.querySelectorAll<HTMLElement>(".space").forEach((space) => {
    const name = space.querySelector<HTMLElement>(".space-name");
    if (!name) return;
    name.style.fontSize = "";
    name.style.overflowWrap = "normal";
    name.style.wordBreak = "normal";

    const overflows = () => {
      const spaceBox = space.getBoundingClientRect();
      const nameBox = name.getBoundingClientRect();
      const bars = space.querySelector(".jail-bars, .start-arrow, .space-boat");
      const barsBox = bars?.getBoundingClientRect();
      const topLimit = barsBox ? barsBox.bottom + 1 : spaceBox.top + 2;
      return (
        nameBox.left < spaceBox.left + 1 ||
        nameBox.right > spaceBox.right - 1 ||
        nameBox.top < topLimit ||
        nameBox.bottom > spaceBox.bottom - 2 ||
        name.scrollWidth > name.clientWidth + 1
      );
    };

    let size = 11;
    name.style.fontSize = `${size}px`;
    while (size > 6 && overflows()) {
      size -= 0.4;
      name.style.fontSize = `${size}px`;
    }
    if (overflows()) {
      name.style.overflowWrap = "anywhere";
      name.style.wordBreak = "break-word";
      while (size > 5 && overflows()) {
        size -= 0.4;
        name.style.fontSize = `${size}px`;
      }
    }
  });
}

export function Board({ position, lastRoll, rolling, children }: BoardProps) {
  const here = board[position];
  const boardRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const root = boardRef.current;
    if (!root) return;
    const fit = () => {
      fitSpaceNames(root);
      fitCentreTitle(root);
    };
    fit();
    void document.fonts?.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(root);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [position]);

  return (
    <div className="board-wrap">
      <div
        ref={boardRef}
        className="board"
        role="img"
        aria-label={`MOM-OPOLY board. Mum is on ${here?.name ?? "the board"}.`}
      >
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
              {space.name === "Mediterranean Cruise" && (
                <span className="space-boat" aria-hidden="true">
                  <svg viewBox="0 0 32 20" width="22" height="14">
                    <path d="M3 12h26l-3 5H7z" fill="#1d4e89" />
                    <path d="M15 3h2v9h-2z" fill="#1d4e89" />
                    <path d="M17 4l8 7H17z" fill="#f4efe2" stroke="#1d4e89" strokeWidth="1" />
                  </svg>
                </span>
              )}
              <span className="space-name">{space.shortName}</span>
              {space.kind === "mystery" && <span className="space-prize">?</span>}
              {space.kind === "memory" && <span className="space-memory" aria-hidden="true" />}
              {index === position && (
                <img
                  className="token"
                  src={`${import.meta.env.BASE_URL}player-marker.png`}
                  alt=""
                  title="Mum"
                  aria-hidden="true"
                />
              )}
            </div>
          );
        })}
        <div className="board-center">
          {children ?? (
            <>
              <h2>MOM-OPOLY</h2>
              <div className="dice-row" aria-live="polite">
                <Die value={lastRoll?.[0] ?? 1} rolling={rolling} />
                <Die value={lastRoll?.[1] ?? 1} rolling={rolling} delay />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export { Die };
