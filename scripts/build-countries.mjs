/**
 * 生成国家主数据 src/data/countries.json
 *
 * 来源：
 *  1. reference/tradle-official/src/domain/countries.ts（MIT）— code/名称/坐标/oecCode 覆盖 + iso2→iso3 映射
 *  2. src/data/oec-members.json — OEC OLAP 成员 key（大洲前缀+iso3）
 *  3. reference/tradle-official/public/data.new.csv — 官方每日排期（顺带转 JSON）
 *
 * 输出：
 *  - src/data/countries.json  [{ code, name, lat, lng, iso3, oecKey }]
 *  - src/data/daily-schedule.json  { "yyyy-MM-dd": "iso2小写", ... }
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const REF = path.resolve("reference/tradle-official");
const OUT_COUNTRIES = path.resolve("src/data/countries.json");
const OUT_SCHEDULE = path.resolve("src/data/daily-schedule.json");

function stripBom(s) {
  return s.replace(/^﻿/, "");
}

async function main() {
  const ts = await readFile(path.join(REF, "src/domain/countries.ts"), "utf8");

  // --- 解析 countries 数组（对象字面量，字段顺序不定） ---
  const arrMatch = ts.match(
    /export const countries: Country\[\] = \[([\s\S]*?)\n\];/
  );
  if (!arrMatch) throw new Error("未找到 countries 数组");
  const objRe = /\{([^{}]*)\}/g;
  const fieldRe = (name) =>
    new RegExp(`${name}:\\s*(?:"([^"]*)"|(-?\\d+(?:\\.\\d+)?))`);
  const countries = [];
  for (const m of arrMatch[1].matchAll(objRe)) {
    const body = m[1];
    const get = (name) => {
      const f = body.match(fieldRe(name));
      return f ? (f[1] !== undefined ? f[1] : Number(f[2])) : undefined;
    };
    const code = get("code");
    if (!code) continue;
    countries.push({
      code,
      name: get("name"),
      lat: get("latitude"),
      lng: get("longitude"),
      oecCode: get("oecCode"), // 少数国家的 OEC 特殊代码覆盖
    });
  }

  // --- 解析 iso2 → iso3 映射 ---
  const isoMatch = ts.match(
    /export const countryISOMapping: Iso = \{([\s\S]*?)\n\};/
  );
  if (!isoMatch) throw new Error("未找到 countryISOMapping");
  const iso = {};
  for (const m of isoMatch[1].matchAll(/([A-Z]{2}):\s*"([A-Z0-9]{3})"/g)) {
    iso[m[1]] = m[2];
  }

  // --- OEC 成员 key：按 iso3 后缀匹配出大洲前缀 key ---
  const members = JSON.parse(
    stripBom(await readFile(path.resolve("src/data/oec-members.json"), "utf8"))
  );
  const keyByIso3 = new Map();
  for (const m of members) {
    keyByIso3.set(m.key.slice(2).toLowerCase(), m.key);
  }

  let matched = 0;
  const out = countries.map((c) => {
    const iso3 = iso[c.code] ?? null;
    // oecCode 覆盖优先（官方处理特殊行政区的方式），否则用 iso3 匹配成员 key
    const overrideKey = c.oecCode
      ? [...keyByIso3.values()].find(
          (k) => k.slice(2) === c.oecCode.toLowerCase()
        ) ?? null
      : null;
    const oecKey =
      overrideKey ??
      (iso3 ? keyByIso3.get(iso3.toLowerCase()) ?? null : null);
    if (oecKey) matched++;
    return {
      code: c.code,
      name: c.name,
      lat: c.lat,
      lng: c.lng,
      iso3,
      oecKey,
      exportsTotal: null,
    };
  });

  await writeFile(OUT_COUNTRIES, JSON.stringify(out), "utf8");
  console.log(
    `countries.json: ${out.length} 国, 匹配到 OEC key: ${matched}, 无 key: ${
      out.length - matched
    }`
  );
  console.log(
    "无 key 国家:",
    out
      .filter((c) => !c.oecKey)
      .map((c) => `${c.code}(${c.name})`)
      .join(", ") || "无"
  );

  // --- 每日排期 CSV → JSON ---
  const csv = stripBom(
    await readFile(path.join(REF, "public/data.new.csv"), "utf8")
  );
  const schedule = {};
  for (const line of csv.split(/\r?\n/).slice(1)) {
    const [date, code] = line.split(",");
    if (date && code) schedule[date.trim()] = code.trim().toLowerCase();
  }
  await writeFile(OUT_SCHEDULE, JSON.stringify(schedule), "utf8");
  const dates = Object.keys(schedule).sort();
  console.log(
    `daily-schedule.json: ${dates.length} 天 (${dates[0]} → ${dates.at(-1)})`
  );
}

main();
