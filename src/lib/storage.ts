/**
 * localStorage 持久化：统计 / 洗牌袋 / 每日进度。
 * 隐私模式下 localStorage 不可用时全部静默降级（游戏可玩、统计丢弃）。
 */

export type GameMode = "unlimited" | "daily";

export interface Stats {
  version: 1;
  played: number;
  won: number;
  abandoned: number; // 仅 unlimited：New Game 跳题
  currentStreak: number;
  maxStreak: number;
  /** 1..6 次猜中的分布，下标 0 = 1 次猜中 */
  distribution: [number, number, number, number, number, number];
}

export const EMPTY_STATS: Stats = {
  version: 1,
  played: 0,
  won: 0,
  abandoned: 0,
  currentStreak: 0,
  maxStreak: 0,
  distribution: [0, 0, 0, 0, 0, 0],
};

function safeGet(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSet(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* 静默降级 */
  }
}

const statsKey = (mode: GameMode) => `tu.stats.${mode}`;

export function loadStats(mode: GameMode): Stats {
  const raw = safeGet(statsKey(mode));
  if (!raw) return structuredClone(EMPTY_STATS);
  try {
    const parsed = JSON.parse(raw) as Stats;
    return parsed.version === 1 ? parsed : structuredClone(EMPTY_STATS);
  } catch {
    return structuredClone(EMPTY_STATS);
  }
}

export function recordResult(
  mode: GameMode,
  outcome: "won" | "lost" | "abandoned",
  guessCount?: number
): Stats {
  const s = loadStats(mode);
  if (outcome === "abandoned") {
    s.abandoned++;
  } else {
    s.played++;
    if (outcome === "won") {
      s.won++;
      s.currentStreak++;
      s.maxStreak = Math.max(s.maxStreak, s.currentStreak);
      if (guessCount && guessCount >= 1 && guessCount <= 6) {
        s.distribution[guessCount - 1]++;
      }
    } else {
      s.currentStreak = 0;
    }
  }
  safeSet(statsKey(mode), JSON.stringify(s));
  return s;
}

/* ---------- 洗牌袋（unlimited 出题序列） ---------- */

export interface ShuffleBag {
  order: string[]; // 打乱后的 iso2 序列
  index: number;
}

const BAG_KEY = "tu.bag";

export function loadBag(): ShuffleBag | null {
  const raw = safeGet(BAG_KEY);
  if (!raw) return null;
  try {
    const bag = JSON.parse(raw) as ShuffleBag;
    return Array.isArray(bag.order) && typeof bag.index === "number"
      ? bag
      : null;
  } catch {
    return null;
  }
}

export function saveBag(bag: ShuffleBag): void {
  safeSet(BAG_KEY, JSON.stringify(bag));
}

/* ---------- 每日进度（当天猜测持久化，刷新不丢） ---------- */

export interface DailyProgress {
  date: string;
  guessCodes: string[]; // 已猜国家 iso2 序列
}

const DAILY_KEY = "tu.daily";

export function loadDailyProgress(date: string): string[] {
  const raw = safeGet(DAILY_KEY);
  if (!raw) return [];
  try {
    const p = JSON.parse(raw) as DailyProgress;
    return p.date === date && Array.isArray(p.guessCodes) ? p.guessCodes : [];
  } catch {
    return [];
  }
}

export function saveDailyProgress(date: string, guessCodes: string[]): void {
  safeSet(DAILY_KEY, JSON.stringify({ date, guessCodes }));
}

/* ---------- 设置 ---------- */

export type ThemePref = "system" | "light" | "dark";

export interface Settings {
  unit: "km" | "miles";
  theme: ThemePref;
}

const SETTINGS_KEY = "tu.settings";

export function loadSettings(): Settings {
  const raw = safeGet(SETTINGS_KEY);
  if (!raw) return { unit: "km", theme: "system" };
  try {
    return {
      unit: "km",
      theme: "system",
      ...(JSON.parse(raw) as Partial<Settings>),
    };
  } catch {
    return { unit: "km", theme: "system" };
  }
}

export function saveSettings(s: Settings): void {
  safeSet(SETTINGS_KEY, JSON.stringify(s));
}
