/**
 * 服务端/构建期统一排期模块（供首页、Footer、今日答案页、归档页、单日详情页共用）。
 *
 * 规则：
 * - 官方排期表（daily-schedule.json）内的日期优先查表，保留历史编号与官方一致；
 * - 超出官方排期表最后日期（2026-12-31）后，自动无缝切入确定性兜底序列（dailyFallback.ts）；
 * - 永远不向页面泄露 > maxDate 的未来答案（仅首页给 Game 注入 [昨天, 今天, 明天] 3 天窗口兼容时区边界）。
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  FALLBACK_START_DATE,
  getFallbackCodeForDate,
  shiftUtcDate,
} from "./dailyFallback";

export interface ServerCountry {
  code: string;
  name: string;
  lat: number;
  lng: number;
  iso3: string | null;
  oecKey: string | null;
  exportsTotal: number | null;
}

const dataFile = (p: string) => resolve(`src/data/${p}`);

const rawSchedule: Record<string, string> = JSON.parse(
  readFileSync(dataFile("daily-schedule.json"), "utf8")
);
const allCountries: ServerCountry[] = JSON.parse(
  readFileSync(dataFile("countries.json"), "utf8")
);

const byCode = new Map(allCountries.map((c) => [c.code.toLowerCase(), c]));
const poolCodes = allCountries
  .filter((c) => c.oecKey != null)
  .map((c) => c.code.toLowerCase())
  .sort();

const officialDatesSorted = Object.keys(rawSchedule).sort();
const lastOfficialDate = officialDatesSorted[officialDatesSorted.length - 1]!;
const officialIndexMap = new Map(officialDatesSorted.map((d, i) => [d, i + 1]));
const DAY_MS = 86_400_000;

export function getUtcTodayString(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getServerCountryByCode(code: string): ServerCountry | undefined {
  return byCode.get(code.toLowerCase());
}

/** 查指定 UTC 日期的排期国家 iso2（小写）：官方表优先，到期后自动走确定性兜底 */
export function getScheduleCode(date: string): string | undefined {
  const fromOfficial = rawSchedule[date];
  if (fromOfficial) return fromOfficial;
  if (date > lastOfficialDate) {
    return getFallbackCodeForDate(date, poolCodes);
  }
  return undefined;
}

/** 返回从首日（2022-06-14）至 maxDate（含）的所有有效排期日期（升序） */
export function getDatesUpTo(maxDate: string): string[] {
  const dates = officialDatesSorted.filter((d) => d <= maxDate);
  if (maxDate > lastOfficialDate) {
    let cursor = shiftUtcDate(lastOfficialDate, 1);
    while (cursor <= maxDate) {
      dates.push(cursor);
      cursor = shiftUtcDate(cursor, 1);
    }
  }
  return dates;
}

/** 计算谜题编号 #N（官方表内沿用既有索引，表后连续递增） */
export function getPuzzleNumber(date: string): number {
  const existing = officialIndexMap.get(date);
  if (existing != null) return existing;
  const baseMs = Date.parse(`${FALLBACK_START_DATE}T00:00:00Z`);
  const dateMs = Date.parse(`${date}T00:00:00Z`);
  const offset = Math.floor((dateMs - baseMs) / DAY_MS);
  return officialDatesSorted.length + Math.max(0, offset) + 1;
}

/**
 * 给前端 Game island 注入的极简排期窗口（仅 [昨天, 今天, 明天] 3 天），
 * 既避免把 1,663 天全量排期打进客户端 JS，又兼容全球 UTC 跨日临界点。
 */
export function getDailyWindowMap(centerDate: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const delta of [-1, 0, 1]) {
    const d = shiftUtcDate(centerDate, delta);
    const code = getScheduleCode(d);
    if (code) out[d] = code;
  }
  return out;
}
