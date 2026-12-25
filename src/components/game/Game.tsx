/**
 * 游戏主组件（Preact island）。
 * 双模式：Unlimited（洗牌袋随机）/ Daily（官方排期 + 2027+ 确定性延续）。
 * 机制参数 1:1 对齐官方：6 次猜测、接近度封顶 99%、250ms 揭晓动画、出口总额线索。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "preact/hooks";
import {
  countryUrl,
  formatExportsTotal,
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
  type ThemePref,
} from "../../lib/storage";
import { CountryInput } from "./CountryInput";
import { GuessRow } from "./GuessRow";
import { InfoModal } from "./InfoModal";
import { Share } from "./Share";
import { StatsModal } from "./StatsModal";
import { TreemapView } from "./TreemapView";
import type { GameStatus, GuessResult } from "./types";

const MAX_TRY = 6;
const REVEAL_MS = 250 * 6;

interface Props {
  /** 构建期注入的近 3 天 UTC 排期窗口（避免打包全量排期表） */
  dailyMap?: Record<string, string>;
}

interface UnlimitedSnapshot {
  target: Country;
  guesses: GuessResult[];
  recorded: boolean;
}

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

function applyThemeToDom(pref: ThemePref): "light" | "dark" {
  const root = document.documentElement;
  if (pref === "system") {
    root.removeAttribute("data-theme");
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  root.setAttribute("data-theme", pref);
  return pref;
}

function loadDailyState(
  today: string,
  dailyMap?: Record<string, string>
): { target: Country | null; guesses: GuessResult[]; recorded: boolean } {
  const daily = getDailyCountry(today, dailyMap);
  if (!daily) return { target: null, guesses: [], recorded: false };
  const saved = loadDailyProgress(today)
    .map((code) => {
      const c = getCountryByCode(code);
      return c ? makeGuess(c, daily) : null;
    })
    .filter((g): g is GuessResult => g != null);
  const recorded =
    saved.some((g) => g.distance === 0) || saved.length >= MAX_TRY;
  return { target: daily, guesses: saved, recorded };
}

export default function Game({ dailyMap }: Props) {
  const today = useMemo(getTodayString, []);

  const [mode, setMode] = useState<GameMode>("unlimited");
  const [target, setTarget] = useState<Country | null>(null);
  const [guesses, setGuesses] = useState<GuessResult[]>([]);
  const [animateLast, setAnimateLast] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [toast, setToast] = useState("");
  const [unit, setUnit] = useState<"km" | "miles">("km");
  const [themePref, setThemePref] = useState<ThemePref>("system");
  const [resolvedTheme, setResolvedTheme] = useState<"light" | "dark">("light");
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsOpen, setStatsOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [recorded, setRecorded] = useState(false);

  // 切去 Daily 时缓存 Unlimited 当前局，切回不丢进度
  const unlimitedCacheRef = useRef<UnlimitedSnapshot | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // 初始化：读取设置、系统主题监听 + 根据 ?mode=daily 决定首屏模式
  useEffect(() => {
    const s = loadSettings();
    setUnit(s.unit);
    setThemePref(s.theme);
    setResolvedTheme(applyThemeToDom(s.theme));

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onMq = () => {
      const cur = loadSettings().theme;
      if (cur === "system") setResolvedTheme(mq.matches ? "dark" : "light");
    };
    mq.addEventListener("change", onMq);

    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "daily") {
      const d = loadDailyState(today, dailyMap);
      setMode("daily");
      setTarget(d.target);
      setGuesses(d.guesses);
      setRecorded(d.recorded);
    } else {
      startUnlimited(false);
    }

    return () => {
      mq.removeEventListener("change", onMq);
      if (toastTimerRef.current != null) clearTimeout(toastTimerRef.current);
    };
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
    const next = nextUnlimitedCountry();
    unlimitedCacheRef.current = null;
    setTarget(next);
    setGuesses([]);
    setAnimateLast(false);
    setRecorded(false);
  }

  function syncUrlMode(next: GameMode) {
    try {
      const url = new URL(window.location.href);
      if (next === "daily") url.searchParams.set("mode", "daily");
      else url.searchParams.delete("mode");
      window.history.replaceState({}, "", url.pathname + url.search + url.hash);
    } catch {
      /* 忽略历史 API 限制 */
    }
  }

  function switchMode(next: GameMode) {
    if (next === mode) return;

    // 离开 Unlimited 时缓存当前局，切回来能接着猜
    if (mode === "unlimited" && target) {
      unlimitedCacheRef.current = { target, guesses, recorded };
    }

    setMode(next);
    setAnimateLast(false);
    setRevealing(false);
    syncUrlMode(next);

    if (next === "unlimited") {
      const cached = unlimitedCacheRef.current;
      if (cached) {
        setTarget(cached.target);
        setGuesses(cached.guesses);
        setRecorded(cached.recorded);
      } else {
        startUnlimited(false);
      }
      return;
    }

    const d = loadDailyState(today, dailyMap);
    setTarget(d.target);
    setGuesses(d.guesses);
    setRecorded(d.recorded);
  }

  const showToast = useCallback((msg: string) => {
    if (toastTimerRef.current != null) clearTimeout(toastTimerRef.current);
    setToast(msg);
    toastTimerRef.current = window.setTimeout(() => {
      setToast("");
      toastTimerRef.current = null;
    }, 2200);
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
    saveSettings({ unit: next, theme: themePref });
  }

  function toggleTheme() {
    const next: ThemePref = resolvedTheme === "dark" ? "light" : "dark";
    setThemePref(next);
    setResolvedTheme(applyThemeToDom(next));
    saveSettings({ unit, theme: next });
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
        <div class="tu-actions">
          <button
            type="button"
            class="tu-icon-btn"
            aria-label="How to play"
            title="How to play"
            onClick={() => setInfoOpen(true)}
          >
            ?
          </button>
          <button
            type="button"
            class="tu-icon-btn"
            aria-label={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${resolvedTheme === "dark" ? "light" : "dark"} theme`}
            onClick={toggleTheme}
          >
            {resolvedTheme === "dark" ? "☀️" : "🌙"}
          </button>
          <button
            type="button"
            class="tu-icon-btn"
            aria-label="Statistics"
            title="Statistics"
            onClick={() => {
              setStats(loadStats(mode));
              setStatsOpen(true);
            }}
          >
            📊
          </button>
        </div>
      </div>

      {target && target.exportsTotal != null && (
        <div class="tu-treemap-bar">
          <span>
            Total exports:{" "}
            <strong>{formatExportsTotal(target.exportsTotal)}</strong>
          </span>
          <span class="tu-treemap-year">Inspect blocks · 2024</span>
        </div>
      )}

      {target ? (
        <TreemapView
          src={treemapSrc(target)}
          alt="Export treemap of the mystery country"
        />
      ) : (
        <div class="tu-treemap">
          <div class="tu-treemap-empty">
            {dailyUnavailable
              ? "Today's daily puzzle isn't available yet — try Unlimited!"
              : "Loading…"}
          </div>
        </div>
      )}

      <div class="tu-rows">
        {Array.from({ length: MAX_TRY }).map((_, i) => (
          <GuessRow
            key={`${target?.code}-${i}`}
            guess={guesses[i]}
            unit={unit}
            onToggleUnit={toggleUnit}
            theme={resolvedTheme}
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
              theme={resolvedTheme}
            />
            <a class="tu-btn tu-btn-ghost" href={countryUrl(target.name)}>
              Export profile →
            </a>
            {target.iso3 && (
              <a
                class="tu-btn tu-btn-ghost"
                href={`https://oec.world/en/profile/country/${target.iso3.toLowerCase()}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                OEC ↗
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

      {infoOpen && <InfoModal onClose={() => setInfoOpen(false)} />}
    </div>
  );
}
