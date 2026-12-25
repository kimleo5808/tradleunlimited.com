/**
 * 官方每日排期到期后的确定性兜底出题算法（客户端与服务端共用，零 Node 依赖）。
 *
 * 规则：
 * - 官方排期表（daily-schedule.json）覆盖至 2026-12-31。
 * - 自 2027-01-01 起，按答案池大小（226 国）分周期，每周期用确定性 PRNG 洗牌：
 *   1. 同周期内 226 天不重复；
 *   2. 跨周期边界不与上一周期最后一天重复；
 *   3. 服务端构建期与客户端浏览器算出同一天的结果 100% 一致。
 */

export const FALLBACK_START_DATE = "2027-01-01";
const FALLBACK_START_MS = Date.parse(`${FALLBACK_START_DATE}T00:00:00Z`);
const DAY_MS = 86_400_000;

/** 确定性 32 位伪随机数生成器（Mulberry32） */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cycleOrder(sortedCodes: string[], cycle: number): string[] {
  const arr = [...sortedCodes];
  // 固定盐值 'TRAD' (0x54524144) 与周期号混合
  const rand = mulberry32(0x54524144 ^ Math.imul(cycle + 1, 0x9e3779b1));
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j]!, arr[i]!];
  }
  return arr;
}

/**
 * 为 date >= FALLBACK_START_DATE 计算确定性的 iso2 小写国家代码。
 * poolCodes 会内部按字母升序归一化，不依赖调用方顺序。
 */
export function getFallbackCodeForDate(
  date: string,
  poolCodes: string[]
): string | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || poolCodes.length === 0) {
    return undefined;
  }
  const ms = Date.parse(`${date}T00:00:00Z`);
  if (Number.isNaN(ms) || ms < FALLBACK_START_MS) return undefined;

  const sorted = [...poolCodes].map((c) => c.toLowerCase()).sort();
  const offset = Math.floor((ms - FALLBACK_START_MS) / DAY_MS);
  const cycle = Math.floor(offset / sorted.length);
  const idx = offset % sorted.length;

  const order = cycleOrder(sorted, cycle);
  // 防止跨周期边界（上一周期最后一天 vs 本周期第一天）连续出同一国家
  if (cycle > 0 && order.length > 1) {
    const prevOrder = cycleOrder(sorted, cycle - 1);
    if (order[0] === prevOrder[prevOrder.length - 1]) {
      [order[0], order[1]] = [order[1]!, order[0]!];
    }
  }
  return order[idx];
}

/** 日期加减天（UTC yyyy-MM-dd） */
export function shiftUtcDate(date: string, deltaDays: number): string {
  const ms = Date.parse(`${date}T00:00:00Z`) + deltaDays * DAY_MS;
  return new Date(ms).toISOString().slice(0, 10);
}
