/**
 * 统计弹窗：场次/胜率/连胜 + 1–6 次猜中分布条形图（官方同款信息结构）
 */
import { useEffect } from "preact/hooks";
import type { GameMode, Stats } from "../../lib/storage";

interface Props {
  stats: Stats;
  mode: GameMode;
  onClose: () => void;
}

export function StatsModal({ stats, mode, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const winPct = stats.played ? Math.round((stats.won / stats.played) * 100) : 0;
  const maxDist = Math.max(...stats.distribution, 1);

  return (
    <div class="tu-modal-backdrop" onClick={onClose}>
      <div
        class="tu-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Statistics"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="tu-modal-head">
          <h2>Statistics — {mode === "daily" ? "Daily" : "Unlimited"}</h2>
          <button type="button" class="tu-modal-close" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>
        <div class="tu-stats-grid">
          <div>
            <strong>{stats.played}</strong>
            <span>Played</span>
          </div>
          <div>
            <strong>{winPct}%</strong>
            <span>Win rate</span>
          </div>
          <div>
            <strong>{stats.currentStreak}</strong>
            <span>Streak</span>
          </div>
          <div>
            <strong>{stats.maxStreak}</strong>
            <span>Best streak</span>
          </div>
        </div>
        <h3>Guess distribution</h3>
        <div class="tu-dist">
          {stats.distribution.map((n, i) => (
            <div key={i} class="tu-dist-row">
              <span class="tu-dist-label">{i + 1}</span>
              <div class="tu-dist-bar" style={{ width: `${(n / maxDist) * 100}%` }}>
                {n > 0 ? n : ""}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
