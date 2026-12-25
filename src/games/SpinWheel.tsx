import { useEffect, useRef, useState } from "react";
import { money, wheelGame } from "../data/quiz";

type Props = {
  onAward: (amount: number) => void;
  onContinue: () => void;
};

const COLORS = ["#b4232c", "#1f7a45", "#d4a017", "#1d4e89", "#8c1820", "#2f6b4f", "#c47b12", "#7a1f4a"];

export function SpinWheel({ onAward, onContinue }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rotationRef = useRef(0);
  const spinningRef = useRef(false);
  const onAwardRef = useRef(onAward);
  useEffect(() => {
    onAwardRef.current = onAward;
  }, [onAward]);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const draw = () => {
      const size = canvas.width;
      const cx = size / 2;
      const cy = size / 2;
      const radius = size / 2 - 8;
      const slices = wheelGame.slices;
      const arc = (Math.PI * 2) / slices.length;
      ctx.clearRect(0, 0, size, size);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotationRef.current);
      slices.forEach((_, i) => {
        const start = i * arc - Math.PI / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, start, start + arc);
        ctx.closePath();
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.fill();
      });
      ctx.beginPath();
      ctx.arc(0, 0, 22, 0, Math.PI * 2);
      ctx.fillStyle = "#fff6e8";
      ctx.fill();
      ctx.restore();

      slices.forEach((slice, i) => {
        const mid = rotationRef.current + i * arc - Math.PI / 2 + arc / 2;
        const lx = cx + Math.cos(mid) * (radius * 0.62);
        const ly = cy + Math.sin(mid) * (radius * 0.62);
        ctx.fillStyle = COLORS[i % COLORS.length] === "#d4a017" ? "#3b2a08" : "#fff8ee";
        ctx.font = "bold 20px Nunito, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(slice.label, lx, ly);
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "alphabetic";

      ctx.beginPath();
      ctx.moveTo(cx, 6);
      ctx.lineTo(cx - 14, 34);
      ctx.lineTo(cx + 14, 34);
      ctx.closePath();
      ctx.fillStyle = "#fff6e8";
      ctx.fill();
    };

    draw();
    const id = window.setInterval(draw, 32);
    return () => window.clearInterval(id);
  }, []);

  const spin = () => {
    if (spinningRef.current || result !== null) return;
    spinningRef.current = true;
    setSpinning(true);
    const slices = wheelGame.slices;
    const index = Math.floor(Math.random() * slices.length);
    const arc = (Math.PI * 2) / slices.length;
    const target = (Math.PI * 2) * 5 + (slices.length - index) * arc - arc / 2;
    const start = rotationRef.current;
    const started = performance.now();
    const duration = 3200;

    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - t) ** 3;
      rotationRef.current = start + target * eased;
      if (t < 1) {
        requestAnimationFrame(tick);
        return;
      }
      spinningRef.current = false;
      setSpinning(false);
      const amount = slices[index].amount;
      setResult(amount);
      onAwardRef.current(amount);
    };
    requestAnimationFrame(tick);
  };

  return (
    <section>
      <p className="kicker">Bonus round</p>
      <h1>{wheelGame.title}</h1>
      <p className="lead">{wheelGame.intro}</p>
      <canvas ref={canvasRef} className="game-canvas" width={420} height={420} aria-label="Prize wheel" />
      {result === null ? (
        <button className="primary" type="button" onClick={spin} disabled={spinning}>
          {spinning ? "Spinning…" : "Spin the wheel"}
        </button>
      ) : (
        <>
          <p className="feedback good">The wheel landed on {money(result)}. Added to your total!</p>
          <button className="primary" type="button" onClick={onContinue}>
            Continue the gift
          </button>
        </>
      )}
    </section>
  );
}
