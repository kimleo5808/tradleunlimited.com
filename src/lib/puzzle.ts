/**
 * 客户端出题逻辑：
 *  - daily：优先查构建期注入的 3 天窗口 dailyMap（不打包全量排期，减小体积并防剧透）；
 *           若日期进入 2027+，则直接走确定性兜底算法，跨年无需重建也与服务端一致。
 *  - unlimited：洗牌袋 —— 答案池整体打乱依次出题，抽完重洗，保证不重复。
 */
import { answerPool, getCountryByCode, type Country } from "./countries";
import { getFallbackCodeForDate } from "./dailyFallback";
import { loadBag, saveBag, type ShuffleBag } from "./storage";

const answerPoolCodes = answerPool.map((c) => c.code);

/** UTC 当天日期串（官方同款口径） */
export function getTodayString(): string {
  return new Date().toISOString().slice(0, 10);
}

/** 每日一题：优先查服务端注入的窗口表，超出官方排期（2027+）走确定性算法 */
export function getDailyCountry(
  date: string,
  dailyMap?: Record<string, string>
): Country | undefined {
  const code =
    dailyMap?.[date] ?? getFallbackCodeForDate(date, answerPoolCodes);
  return code ? getCountryByCode(code) : undefined;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function newBag(): ShuffleBag {
  return { order: shuffle(answerPool.map((c) => c.code)), index: 0 };
}

/** 取下一个 unlimited 题目并推进袋指针 */
export function nextUnlimitedCountry(): Country {
  let bag = loadBag();
  // 袋失效（为空 / 指针越界 / 池子变了导致 code 失效）时重洗
  if (!bag || bag.index >= bag.order.length) {
    bag = newBag();
  }
  let country: Country | undefined;
  while (!country && bag.index < bag.order.length) {
    country = getCountryByCode(bag.order[bag.index]!);
    bag.index++;
    if (country && !country.oecKey) country = undefined; // 数据池变动兜底
  }
  if (!country) {
    bag = newBag();
    country = getCountryByCode(bag.order[0]!)!;
    bag.index = 1;
  }
  saveBag(bag);
  return country;
}

/** treemap SVG 路径 */
export function treemapSrc(country: Country): string {
  return `/treemaps/${country.oecKey}.svg`;
}
