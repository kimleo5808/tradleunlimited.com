/**
 * 快捷玩法说明弹窗（? 按钮）：核心规则 + 示例猜测行 + 完整指南链接
 */
import { useEffect } from "preact/hooks";

interface Props {
  onClose: () => void;
}

export function InfoModal({ onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div class="tu-modal-backdrop" onClick={onClose}>
      <div
        class="tu-modal tu-info-modal"
        role="dialog"
        aria-modal="true"
        aria-label="How to play Tradle Unlimited"
        onClick={(e) => e.stopPropagation()}
      >
        <div class="tu-modal-head">
          <h2>How to Play</h2>
          <button
            type="button"
            class="tu-modal-close"
            onClick={onClose}
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <p class="tu-info-lead">
          Guess the mystery country from its <strong>export treemap</strong> and{" "}
          <strong>total exports</strong> in 6 tries.
        </p>

        <div class="tu-info-example" aria-label="Example guess row">
          <div class="tu-row tu-row-ended">
            <div class="tu-cell tu-cell-name">Brazil</div>
            <div class="tu-cell">2,890km</div>
            <div class="tu-cell">↙️</div>
            <div class="tu-cell">85%</div>
          </div>
          <p class="tu-info-caption">
            Target is <strong>2,890 km southwest</strong> of Brazil (85% close).
            Tap any distance to toggle km / miles.
          </p>
        </div>

        <ul class="tu-info-list">
          <li>Each colored block is a product category; larger area = larger export share.</li>
          <li>Every 1% of proximity equals roughly 200 km; 100% wins the round.</li>
          <li>
            <strong>Unlimited</strong> deals endless no-repeat rounds;{" "}
            <strong>Daily</strong> follows one worldwide puzzle per UTC day.
          </li>
        </ul>

        <p class="tu-info-foot">
          <a href="/how-to-play/">Read the full guide &amp; example round →</a>
        </p>
      </div>
    </div>
  );
}
