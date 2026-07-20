/**
 * 猜测结果行 —— 布局与动画 1:1 对齐官方：
 * 7 列网格（国名3/距离2/方向1/接近度1），250ms×6 逐格揭晓 + 百分比滚动。
 */
import { useEffect, useRef, useState } from "preact/hooks";
import {
  computeProximityPercent,
  DIRECTION_ARROWS,
  formatDistance,
  generateSquareCharacters,
} from "../../lib/geo";
import type { GuessResult } from "./types";

const STEP = 250; // ms，官方 SQUARE_ANIMATION_LENGTH

interface Props {
  guess?: GuessResult;
  unit: "km" | "miles";
  onToggleUnit: () => void;
  theme: "light" | "dark";
  /** 该行是否是刚提交的（需要播放揭晓动画） */
  animate: boolean;
}

export function GuessRow({ guess, unit, onToggleUnit, theme, animate }: Props) {
  const [phase, setPhase] = useState<"idle" | "running" | "ended">(
    guess ? (animate ? "running" : "ended") : "idle"
  );
  const [count, setCount] = useState(0);
  const rafRef = useRef<number>(0);

  const proximity = guess ? computeProximityPercent(guess.distance) : 0;
  const squares = generateSquareCharacters(proximity, theme);

  useEffect(() => {
    if (!guess) {
      setPhase("idle");
      return;
    }
    if (!animate) {
      setPhase("ended");
      setCount(proximity);
      return;
    }
    setPhase("running");
    const start = performance.now();
    const dur = STEP * 5;
    const tick = (t: number) => {
      const p = Math.min((t - start) / dur, 1);
      setCount(Math.round(p * proximity));
      if (p < 1) rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    const timeout = setTimeout(() => setPhase("ended"), STEP * 6);
    return () => {
      cancelAnimationFrame(rafRef.current);
      clearTimeout(timeout);
    };
  }, [guess, animate, proximity]);

  if (!guess || phase === "idle") {
    return <div class="tu-row tu-row-empty" />;
  }

  if (phase === "running") {
    return (
      <div class="tu-row tu-row-running">
        <div class="tu-squares">
          {squares.map((ch, i) => (
            <span
              key={i}
              class="tu-square-reveal"
              style={{ animationDelay: `${STEP * i}ms` }}
            >
              {ch}
            </span>
          ))}
        </div>
        <div class="tu-cell tu-cell-percent">{count}%</div>
      </div>
    );
  }

  const won = guess.distance === 0;
  const cellClass = `tu-cell${won ? " tu-cell-won" : ""}`;
  return (
    <div class="tu-row tu-row-ended">
      <div class={`${cellClass} tu-cell-name`} title={guess.name}>
        {guess.name}
      </div>
      <button
        type="button"
        class={`${cellClass} tu-cell-distance`}
        onClick={onToggleUnit}
        aria-label={`Switch distance unit to ${unit === "km" ? "miles" : "kilometers"}`}
      >
        {formatDistance(guess.distance, unit)}
      </button>
      <div class={`${cellClass} tu-cell-dir`}>
        {won ? "🎉" : DIRECTION_ARROWS[guess.direction]}
      </div>
      <div class={`${cellClass} tu-cell-percent tu-pop`}>{proximity}%</div>
    </div>
  );
}
