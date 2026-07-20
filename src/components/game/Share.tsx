/**
 * 结果分享：官方方块语言 + 我们的域名。
 * Unlimited: "Tradle Unlimited 🌍 3/6"；Daily: "Tradle Daily 2026-07-20 3/6"
 */
import { useState } from "preact/hooks";
import { computeProximityPercent, generateSquareCharacters } from "../../lib/geo";
import type { GameMode } from "../../lib/storage";
import type { GuessResult } from "./types";

interface Props {
  mode: GameMode;
  date?: string;
  guesses: GuessResult[];
  won: boolean;
  theme: "light" | "dark";
}

export function buildShareText(
  mode: GameMode,
  guesses: GuessResult[],
  won: boolean,
  theme: "light" | "dark",
  date?: string
): string {
  const score = won ? String(guesses.length) : "X";
  const title =
    mode === "daily" && date
      ? `Tradle Daily ${date} ${score}/6`
      : `Tradle Unlimited 🌍 ${score}/6`;
  const rows = guesses.map((g) =>
    generateSquareCharacters(computeProximityPercent(g.distance), theme).join("")
  );
  return [title, ...rows, "tradleunlimited.com"].join("\n");
}

export function Share({ mode, date, guesses, won, theme }: Props) {
  const [copied, setCopied] = useState(false);

  const onShare = async () => {
    const text = buildShareText(mode, guesses, won, theme, date);
    try {
      if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) {
        await navigator.share({ text });
        return;
      }
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* 用户取消或剪贴板不可用 */
    }
  };

  return (
    <button type="button" class="tu-btn tu-btn-share" onClick={onShare}>
      {copied ? "✓ Copied!" : "📋 Share"}
    </button>
  );
}
