/**
 * 出题逻辑：
 *  - daily：查官方排期表（与官方同日同题，UTC 日期）
 *  - unlimited：洗牌袋 —— 答案池整体打乱依次出题，抽完重洗，保证不重复
 */
import schedule from "../data/daily-schedule.json";
import { answerPool, getCountryByCode, type Country } from "./countries";
import { loadBag, saveBag, type ShuffleBag } from "./storage";

const scheduleMap = schedule as Record<string, string>;

/** UTC 当天日期串（官方同款口径） */
export function getTodayString(): string {
  return new Date().toISOString().slice(0, 10);
}

/** 每日一题：排期表没有当天（排期到期后）返回 undefined，由 UI 降级处理 */
export function getDailyCountry(date: string): Country | undefined {
  const code = scheduleMap[date];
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
