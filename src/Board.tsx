import { useLayoutEffect, useRef, type ReactNode } from "react";
import { board } from "./data/quiz";

export const TOKEN_HOP_MS = 280;
export const HELICOPTER_FLIGHT_MS = 2400;
const MAX_STEP_HOPS = 12;

export function hopCount(from: number, to: number) {
  const dist = (to - from + board.length) % board.length;
  if (dist === 0) return 0;
  return dist <= MAX_STEP_HOPS ? dist : 1;
}

type Spot = { left: number; top: number };

function tokenRest(boardEl: HTMLElement, spaceIndex: number, token: HTMLElement): Spot | null {
  const space = boardEl.querySelectorAll<HTMLElement>(".space")[spaceIndex];
  if (!space) return null;
  const boardBox = boardEl.getBoundingClientRect();
  const boardStyle = getComputedStyle(boardEl);
  const originLeft = boardBox.left + Number.parseFloat(boardStyle.borderLeftWidth);
  const originTop = boardBox.top + Number.parseFloat(boardStyle.borderTopWidth);
  const spaceBox = space.getBoundingClientRect();
  const width = token.offsetWidth || token.getBoundingClientRect().width;
  const height = token.offsetHeight || token.getBoundingClientRect().height;
  return {
    left: spaceBox.right - originLeft - width - 1,
    top: spaceBox.bottom - originTop - height - 1,
  };
}

function placeToken(token: HTMLElement, left: number, top: number, lift = 0, stretch = 1) {
  token.style.left = `${left}px`;
  token.style.top = `${top - lift}px`;
  token.style.transform = stretch === 1 ? "" : `scale(${stretch})`;
}

function spaceCenter(boardEl: HTMLElement, spaceIndex: number): Spot | null {
  const space = boardEl.querySelectorAll<HTMLElement>(".space")[spaceIndex];
  if (!space) return null;
  const boardBox = boardEl.getBoundingClientRect();
  const boardStyle = getComputedStyle(boardEl);
  const originLeft = boardBox.left + Number.parseFloat(boardStyle.borderLeftWidth);
  const originTop = boardBox.top + Number.parseFloat(boardStyle.borderTopWidth);
  const spaceBox = space.getBoundingClientRect();
  return {
    left: spaceBox.left + spaceBox.width / 2 - originLeft,
    top: spaceBox.top + spaceBox.height / 2 - originTop,
  };
}

type BoardProps = {
  position: number;
  lastRoll: [number, number] | null;
  rolling: boolean;
  flightTo?: number | null;
  onFlightEnd?: () => void;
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

export function Board({ position, lastRoll, rolling, flightTo = null, onFlightEnd, children }: BoardProps) {
  const here = board[position];
  const boardRef = useRef<HTMLDivElement | null>(null);
  const tokenRef = useRef<HTMLImageElement | null>(null);
  const heliRef = useRef<HTMLImageElement | null>(null);
  const shownRef = useRef(position);
  const hopGen = useRef(0);
  const flightGen = useRef(0);
  const flightEndRef = useRef(onFlightEnd);
  flightEndRef.current = onFlightEnd;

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

  useLayoutEffect(() => {
    const root = boardRef.current;
    const token = tokenRef.current;
    if (!root || !token) return;

    const rest = (index: number) => {
      const spot = tokenRest(root, index, token);
      if (spot) placeToken(token, spot.left, spot.top);
      delete token.dataset.hopping;
    };

    const hopTo = (from: number, to: number, gen: number) =>
      new Promise<void>((resolve) => {
        const start = tokenRest(root, from, token);
        const end = tokenRest(root, to, token);
        if (!start || !end) {
          resolve();
          return;
        }
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          placeToken(token, end.left, end.top);
          resolve();
          return;
        }
        const hopHeight = Math.max(18, token.offsetHeight * 0.72);
        const started = performance.now();
        token.dataset.hopping = "true";
        const frame = (now: number) => {
          if (hopGen.current !== gen) {
            resolve();
            return;
          }
          const t = Math.min(1, (now - started) / TOKEN_HOP_MS);
          const lift = hopHeight * 4 * t * (1 - t);
          const left = start.left + (end.left - start.left) * t;
          const top = start.top + (end.top - start.top) * t;
          placeToken(token, left, top, lift, 1 + 0.1 * Math.sin(Math.PI * t));
          if (t < 1) requestAnimationFrame(frame);
          else {
            placeToken(token, end.left, end.top);
            resolve();
          }
        };
        requestAnimationFrame(frame);
      });

    const gen = ++hopGen.current;
    const from = shownRef.current;
    const to = position;

    const run = async () => {
      if (!token.complete || token.naturalWidth === 0) {
        await new Promise<void>((resolve) => {
          token.addEventListener("load", () => resolve(), { once: true });
          token.addEventListener("error", () => resolve(), { once: true });
        });
      }
      if (hopGen.current !== gen) return;
      const hops = hopCount(from, to);
      if (hops === 0) {
        shownRef.current = to;
        rest(to);
        return;
      }
      let cursor = from;
      for (let hop = 1; hop <= hops; hop += 1) {
        const dist = (to - from + board.length) % board.length;
        const next = hops === 1 && dist > MAX_STEP_HOPS ? to : (from + hop) % board.length;
        await hopTo(cursor, next, gen);
        if (hopGen.current !== gen) return;
        cursor = next;
        shownRef.current = cursor;
      }
      rest(to);
    };

    void run();

    const onResize = () => {
      if (token.dataset.hopping === "true") return;
      rest(shownRef.current);
    };
    const observer = new ResizeObserver(onResize);
    observer.observe(root);
    window.addEventListener("resize", onResize);
    return () => {
      hopGen.current += 1;
      observer.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [position]);

  useLayoutEffect(() => {
    if (flightTo == null) return;
    const root = boardRef.current;
    const token = tokenRef.current;
    const heli = heliRef.current;
    if (!root || !token || !heli) return;

    const gen = ++flightGen.current;
    const from = shownRef.current;
    const to = flightTo;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = reduce ? 240 : HELICOPTER_FLIGHT_MS;

    const placeFlight = (x: number, y: number) => {
      const heliW = heli.offsetWidth || 120;
      const heliH = heli.offsetHeight || 90;
      heli.style.left = `${x - heliW / 2}px`;
      heli.style.top = `${y - heliH / 2}px`;
      const tokenW = token.offsetWidth || 24;
      const tokenH = token.offsetHeight || 40;
      placeToken(token, x - heliW * 0.08 - tokenW / 2, y + heliH * 0.02 - tokenH / 2);
    };

    const finish = () => {
      if (flightGen.current !== gen) return;
      heli.hidden = true;
      token.classList.remove("riding");
      shownRef.current = to;
      const spot = tokenRest(root, to, token);
      if (spot) placeToken(token, spot.left, spot.top);
      flightEndRef.current?.();
    };

    const startFlight = () => {
      if (flightGen.current !== gen) return;
      const start = spaceCenter(root, from);
      const end = spaceCenter(root, to);
      if (!start || !end) {
        finish();
        return;
      }
      const control = {
        left: (start.left + end.left) / 2 + root.clientWidth * 0.16,
        top: Math.min(start.top, end.top) - root.clientHeight * 0.08,
      };
      heli.hidden = false;
      token.classList.add("riding");
      const started = performance.now();
      const frame = (now: number) => {
        if (flightGen.current !== gen) return;
        const t = Math.min(1, (now - started) / duration);
        const eased = t * t * (3 - 2 * t);
        const u = 1 - eased;
        const x = u * u * start.left + 2 * u * eased * control.left + eased * eased * end.left;
        const y = u * u * start.top + 2 * u * eased * control.top + eased * eased * end.top;
        const bob = reduce ? 0 : Math.sin(t * Math.PI * 7) * 5;
        placeFlight(x, y + bob);
        if (t < 1) requestAnimationFrame(frame);
        else finish();
      };
      requestAnimationFrame(frame);
    };

    if (!heli.complete || heli.naturalWidth === 0) {
      heli.addEventListener("load", startFlight, { once: true });
    } else {
      startFlight();
    }

    return () => {
      flightGen.current += 1;
      heli.hidden = true;
      token.classList.remove("riding");
    };
  }, [flightTo]);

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
            </div>
          );
        })}
        <img
          ref={tokenRef}
          className="token"
          src={`${import.meta.env.BASE_URL}player-marker.png`}
          alt=""
          title="Mum"
          aria-hidden="true"
        />
        <img
          ref={heliRef}
          className="rescue-helicopter"
          data-testid="rescue-helicopter"
          src={`${import.meta.env.BASE_URL}helicopter.png`}
          alt=""
          hidden
          aria-hidden="true"
        />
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
