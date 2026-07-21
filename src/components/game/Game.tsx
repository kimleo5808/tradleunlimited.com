/**
 * 游戏主组件（Preact island）。
 * 双模式：Unlimited（洗牌袋随机）/ Daily（官方排期同步）。
 * 机制参数 1:1 对齐官方：6 次猜测、接近度封顶 99%、250ms 揭晓动画。
 */
import { useCallback, useEffect, useMemo, useState } from "preact/hooks";
import {
  getCountryByCode,
  getCountryByName,
  type Country,
} from "../../lib/countries";
import { getCompassDirection, getDistance } from "../../lib/geo";
import {
  getDailyCountry,
  getTodayString,
  nextUnlimitedCountry,
  treemapSrc,
} from "../../lib/puzzle";
import {
  loadDailyProgress,
  loadSettings,
  loadStats,
  recordResult,
  saveDailyProgress,
  saveSettings,
  type GameMode,
  type Stats,
} from "../../lib/storage";
import { CountryInput } from "./CountryInput";
import { GuessRow } from "./GuessRow";
import { Share } from "./Share";
import { StatsModal } from "./StatsModal";
import type { GameStatus, GuessResult } from "./types";

const MAX_TRY = 6;
const REVEAL_MS = 250 * 6;

function makeGuess(guessed: Country, target: Country): GuessResult {
  const distance =
    guessed.code === target.code
      ? 0
      : getDistance(
          { lat: guessed.lat, lng: guessed.lng },
          { lat: target.lat, lng: target.lng }
        );
  return {
    code: guessed.code,
    name: guessed.name,
    distance,
    direction: getCompassDirection(
      { lat: guessed.lat, lng: guessed.lng },
      { lat: target.lat, lng: target.lng }
    ),
  };
}

function useTheme(): "light" | "dark" {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => setTheme(mq.matches ? "dark" : "light");
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);
  return theme;
}

export default function Game() {
  const today = useMemo(getTodayString, []);
  const theme = useTheme();

  const [mode, setMode] = useState<GameMode>("unlimited");
  const [target, setTarget] = useState<Country | null>(null);
  const [guesses, setGuesses] = useState<GuessResult[]>([]);
  const [animateLast, setAnimateLast] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [toast, setToast] = useState("");
  const [unit, setUnit] = useState<"km" | "miles">("km");
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsOpen, setStatsOpen] = useState(false);
  const [recorded, setRecorded] = useState(false);

  // 初始化：设置 + unlimited 首题
  useEffect(() => {
    setUnit(loadSettings().unit);
    startUnlimited(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const status: GameStatus =
    guesses.some((g) => g.distance === 0)
      ? "won"
      : guesses.length >= MAX_TRY
        ? "lost"
        : "playing";
  const ended = status !== "playing";

  // 终局记账（每局一次）
  useEffect(() => {
    if (!ended || recorded || revealing) return;
    setRecorded(true);
    setStats(
      recordResult(mode, status === "won" ? "won" : "lost", guesses.length)
    );
    if (mode === "daily") saveDailyProgress(today, guesses.map((g) => g.code));
  }, [ended, recorded, revealing, mode, status, guesses, today]);

  function startUnlimited(countAbandon: boolean) {
    if (countAbandon && guesses.length > 0 && !ended) {
      recordResult("unlimited", "abandoned");
    }
    setTarget(nextUnlimitedCountry());
    setGuesses([]);
    setAnimateLast(false);
    setRecorded(false);
  }

  function switchMode(next: GameMode) {
    if (next === mode) return;
    setMode(next);
    setAnimateLast(false);
    if (next === "unlimited") {
      startUnlimited(false);
      setRecorded(false);
      return;
    }
    // daily：恢复当天进度
    const daily = getDailyCountry(today);
    if (!daily) {
      setTarget(null);
      setGuesses([]);
      return;
    }
    const saved = loadDailyProgress(today)
      .map((code) => {
        const c = getCountryByCode(code);
        return c ? makeGuess(c, daily) : null;
      })
      .filter((g): g is GuessResult => g != null);
    setTarget(daily);
    setGuesses(saved);
    setRecorded(saved.some((g) => g.distance === 0) || saved.length >= MAX_TRY);
  }

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }, []);

  function onSubmitGuess(raw: string) {
    if (!target || ended || revealing) return;
    const country = getCountryByName(raw);
    if (!country) {
      showToast("Unknown country, try another one!");
      return;
    }
    if (guesses.some((g) => g.code === country.code)) {
      showToast("Already guessed!");
      return;
    }
    const guess = makeGuess(country, target);
    const next = [...guesses, guess];
    setGuesses(next);
    setAnimateLast(true);
    setRevealing(true);
    setTimeout(() => setRevealing(false), REVEAL_MS);
    if (mode === "daily") {
      saveDailyProgress(today, next.map((g) => g.code));
    }
  }

  function toggleUnit() {
    const next = unit === "km" ? "miles" : "km";
    setUnit(next);
    saveSettings({ unit: next });
  }

  const dailyUnavailable = mode === "daily" && !target;

  return (
    <div class="tu-game" data-mode={mode}>
      <div class="tu-topbar">
        <div class="tu-tabs" role="tablist" aria-label="Game mode">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "unlimited"}
            class={`tu-tab${mode === "unlimited" ? " tu-tab-active" : ""}`}
            onClick={() => switchMode("unlimited")}
          >
            Unlimited
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "daily"}
            class={`tu-tab${mode === "daily" ? " tu-tab-active" : ""}`}
            onClick={() => switchMode("daily")}
          >
            Daily
          </button>
        </div>
        <p class="tu-prompt">Guess which country exports these products!</p>
        <button
          type="button"
          class="tu-icon-btn"
          aria-label="Statistics"
          onClick={() => {
            setStats(loadStats(mode));
            setStatsOpen(true);
          }}
        >
          📊
        </button>
      </div>

      <div class="tu-treemap">
        {target ? (
          <img
            src={treemapSrc(target)}
            alt="Export treemap of the mystery country"
            width="780"
            height="546"
            decoding="async"
          />
        ) : (
          <div class="tu-treemap-empty">
            {dailyUnavailable
              ? "Today's daily puzzle isn't available yet — try Unlimited!"
              : "Loading…"}
          </div>
        )}
      </div>

      <div class="tu-rows">
        {Array.from({ length: MAX_TRY }).map((_, i) => (
          <GuessRow
            key={`${target?.code}-${i}`}
            guess={guesses[i]}
            unit={unit}
            onToggleUnit={toggleUnit}
            theme={theme}
            animate={animateLast && i === guesses.length - 1}
          />
        ))}
      </div>

      {!ended && target && (
        <CountryInput disabled={revealing} onSubmit={onSubmitGuess} />
      )}

      {ended && !revealing && target && (
        <div class={`tu-result ${status === "won" ? "tu-result-won" : "tu-result-lost"}`}>
          <p class="tu-result-title">
            {status === "won"
              ? `Correct! It's ${target.name} 🎉`
              : `The answer was ${target.name}`}
          </p>
          <div class="tu-result-actions">
            <Share
              mode={mode}
              date={today}
              guesses={guesses}
              won={status === "won"}
              theme={theme}
            />
            {target.iso3 && (
              <a
                class="tu-btn tu-btn-ghost"
                href={`https://oec.world/en/profile/country/${target.iso3.toLowerCase()}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                View exports ↗
              </a>
            )}
            {mode === "unlimited" && (
              <button
                type="button"
                class="tu-btn tu-btn-next"
                onClick={() => startUnlimited(false)}
              >
                Next Game →
              </button>
            )}
          </div>
        </div>
      )}

      {!ended && mode === "unlimited" && guesses.length > 0 && (
        <button
          type="button"
          class="tu-btn tu-btn-ghost tu-btn-skip"
          onClick={() => startUnlimited(true)}
        >
          ↻ New Game
        </button>
      )}

      {toast && <div class="tu-toast" role="status">{toast}</div>}

      {statsOpen && stats && (
        <StatsModal stats={stats} mode={mode} onClose={() => setStatsOpen(false)} />
      )}
    </div>
  );
}
