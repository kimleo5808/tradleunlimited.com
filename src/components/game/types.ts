import type { Direction } from "../../lib/geo";

export interface GuessResult {
  code: string; // iso2
  name: string;
  distance: number; // 米
  direction: Direction;
}

export type GameStatus = "playing" | "won" | "lost";
