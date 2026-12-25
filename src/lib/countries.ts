/**
 * 国家主数据与查找。数据来自 src/data/countries.json
 * （构建脚本 scripts/build-countries.mjs 生成，源为官方 MIT 仓库 + OEC 成员表）。
 */
import rawCountries from "../data/countries.json";

export interface Country {
  code: string; // iso2 大写
  name: string;
  lat: number;
  lng: number;
  iso3: string | null;
  oecKey: string | null; // OEC OLAP id（大洲前缀+iso3），null = 无贸易数据
  exportsTotal: number | null; // 年度出口总额（美元，BACI 2024），null = 无贸易数据
}

/** 生成稳定的国家 URL slug（226 国经校验 0 冲突） */
export function countrySlug(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** 国家出口图鉴页站内路径 */
export function countryUrl(name: string): string {
  return `/country/${countrySlug(name)}/`;
}

/** 格式化出口总额（如 $100.1B / $842M / $450K） */
export function formatExportsTotal(total: number): string {
  if (total >= 1e12) return `$${(total / 1e12).toFixed(2)}T`;
  if (total >= 1e9) return `$${(total / 1e9).toFixed(1)}B`;
  if (total >= 1e6) return `$${Math.round(total / 1e6)}M`;
  if (total >= 1e3) return `$${Math.round(total / 1e3)}K`;
  return `$${Math.round(total)}`;
}

export const countries: Country[] = rawCountries as Country[];

/** 有贸易数据（即有 treemap）的国家 —— 答案池 */
export const answerPool: Country[] = countries.filter((c) => c.oecKey != null);

const byCode = new Map(countries.map((c) => [c.code.toLowerCase(), c]));

export function getCountryByCode(code: string): Country | undefined {
  return byCode.get(code.toLowerCase());
}

/** 归一化：去音调、去空格连字符括号、转小写（官方同款） */
export function sanitizeCountryName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[- '()]/g, "")
    .toLowerCase();
}

/** 常用别名 → iso2（输入宽容度） */
const ALIASES: Record<string, string> = {
  usa: "US",
  america: "US",
  unitedstatesofamerica: "US",
  uk: "GB",
  britain: "GB",
  greatbritain: "GB",
  england: "GB",
  uae: "AE",
  drc: "CD",
  drcongo: "CD",
  southkorea: "KR",
  northkorea: "KP",
  holland: "NL",
  burma: "MM",
  czechia: "CZ",
  ivorycoast: "CI",
  capeverde: "CV",
  eswatini: "SZ",
  swaziland: "SZ",
  macedonia: "MK",
  turkiye: "TR",
};

const bySanitizedName = new Map(
  countries.map((c) => [sanitizeCountryName(c.name), c])
);

export function getCountryByName(input: string): Country | undefined {
  const key = sanitizeCountryName(input);
  if (!key) return undefined;
  const alias = ALIASES[key];
  if (alias) return byCode.get(alias.toLowerCase());
  return bySanitizedName.get(key);
}

/** 自动补全：前缀优先，其次包含匹配，最多 maxItems 项 */
export function suggestCountries(input: string, maxItems = 5): Country[] {
  const key = sanitizeCountryName(input);
  if (!key) return [];
  const starts: Country[] = [];
  const contains: Country[] = [];
  for (const c of countries) {
    const s = sanitizeCountryName(c.name);
    if (s.startsWith(key)) starts.push(c);
    else if (s.includes(key)) contains.push(c);
  }
  return [...starts, ...contains].slice(0, maxItems);
}
