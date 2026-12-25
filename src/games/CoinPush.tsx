import { useEffect, useRef, useState } from "react";
import { coinGame, money } from "../data/quiz";

type Coin = {
  x: number;
  y: number;
  r: number;
  falling: boolean;
  scored: boolean;
  vy: number;
};

type Props = {
  onAward: (amount: number) => void;
  onContinue: () => void;
};

export function CoinPush({ onAward, onContinue }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const coinsRef = useRef<Coin[]>([]);
  const pusherRef = useRef(52);
  const strokeRef = useRef(0);
  const pushingRef = useRef(false);
  const awardedRef = useRef(0);
  const finishedRef = useRef(false);
  const onAwardRef = useRef(onAward);
  useEffect(() => {
    onAwardRef.current = onAward;
  }, [onAward]);
  const [pushesLeft, setPushesLeft] = useState(coinGame.pushes);
  const [earned, setEarned] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const edgeY = height - 64;
    const pusherRest = 52;
    const stroke = 46;
    const coins: Coin[] = [];
    const layout = [
      [70, 150],
      [140, 144],
      [210, 152],
      [280, 146],
      [105, 198],
      [175, 192],
      [245, 200],
      [88, 246],
      [168, 240],
      [248, 248],
    ];
    for (let i = 0; i < coinGame.startCoins; i += 1) {
      const spot = layout[i] ?? [80 + i * 20, 140];
      coins.push({
        x: spot[0],
        y: spot[1],
        r: 16,
        falling: false,
        scored: false,
        vy: 0,
      });
    }
    coinsRef.current = coins;

    let frame = 0;
    let running = true;

    const collide = () => {
      const list = coinsRef.current;
      for (let i = 0; i < list.length; i += 1) {
        for (let j = i + 1; j < list.length; j += 1) {
          const a = list[i];
          const b = list[j];
          if (a.falling || b.falling) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 0.01;
          const min = a.r + b.r - 0.5;
          if (dist < min) {
            const push = (min - dist) / 2;
            const nx = dx / dist;
            const ny = dy / dist;
            a.x -= nx * push;
            a.y -= ny * push;
            b.x += nx * push;
            b.y += ny * push;
          }
        }
      }
    };

    const draw = () => {
      ctx.fillStyle = "#10281d";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#1f4d38";
      ctx.fillRect(16, 40, width - 32, edgeY - 40);
      ctx.fillStyle = "#d4a017";
      ctx.fillRect(16, edgeY, width - 32, 7);
      ctx.fillStyle = "#0a1812";
      ctx.fillRect(16, edgeY + 7, width - 32, height - edgeY - 7);
      ctx.fillStyle = "#f3d27a";
      ctx.font = "bold 15px Nunito, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText("Coins that fall here add money", 24, height - 18);

      const pusherY = pusherRef.current;
      ctx.fillStyle = "#b4232c";
      ctx.fillRect(24, pusherY, width - 48, 18);
      ctx.fillStyle = "#fff6e8";
      ctx.fillRect(24, pusherY, width - 48, 5);

      for (const coin of coinsRef.current) {
        if (coin.scored && coin.y > height + 20) continue;
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, coin.r, 0, Math.PI * 2);
        ctx.fillStyle = coin.falling ? "#f0c14a" : "#e0b325";
        ctx.fill();
        ctx.strokeStyle = "#8a6a10";
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = "#6a4a08";
        ctx.font = "bold 12px Nunito, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("£", coin.x, coin.y + 4);
      }
      ctx.textAlign = "left";
    };

    const step = () => {
      if (!running) return;
      if (pushingRef.current) {
        strokeRef.current += 3.2;
        pusherRef.current = pusherRest + Math.min(stroke, strokeRef.current);
        for (const coin of coinsRef.current) {
          if (!coin.falling) coin.y += 2.4;
        }
        if (strokeRef.current >= stroke) {
          pushingRef.current = false;
          strokeRef.current = 0;
        }
      } else if (pusherRef.current > pusherRest) {
        pusherRef.current = Math.max(pusherRest, pusherRef.current - 4);
      }

      collide();

      let scoredNow = 0;
      for (const coin of coinsRef.current) {
        coin.x = Math.min(width - 34, Math.max(34, coin.x));
        if (!coin.falling && coin.y + coin.r * 0.35 > edgeY) {
          coin.falling = true;
          coin.vy = 2.2;
        }
        if (coin.falling) {
          coin.vy += 0.4;
          coin.y += coin.vy;
          if (!coin.scored && coin.y > edgeY + 18) {
            coin.scored = true;
            scoredNow += 1;
          }
        }
      }
      if (scoredNow > 0) {
        const add = scoredNow * coinGame.coinValue;
        awardedRef.current += add;
        setEarned(awardedRef.current);
        onAwardRef.current(add);
      }

      draw();
      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => {
      running = false;
      cancelAnimationFrame(frame);
    };
  }, []);

  const push = () => {
    if (done || pushesLeft <= 0 || pushingRef.current) return;
    pushingRef.current = true;
    strokeRef.current = 0;
    setPushesLeft((n) => n - 1);
  };

  const finish = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setDone(true);
    onContinue();
  };

  return (
    <section>
      <p className="kicker">Bonus round</p>
      <h1>{coinGame.title}</h1>
      <p className="lead">{coinGame.intro}</p>
      <p className="amount-banner">
        Each fallen coin is worth {money(coinGame.coinValue)} · Pushes left: {pushesLeft}
      </p>
      <canvas ref={canvasRef} className="game-canvas coin-canvas" width={360} height={400} aria-label="Coin push machine" />
      <p className="feedback good">This round so far: {money(earned)}</p>
      {!done && (
        <>
          <button className="primary" type="button" onClick={push} disabled={pushesLeft <= 0}>
            {pushesLeft > 0 ? "Push" : "No pushes left"}
          </button>
          <button className="secondary" type="button" onClick={finish}>
            Collect and continue
          </button>
        </>
      )}
    </section>
  );
}
