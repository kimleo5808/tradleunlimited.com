/**
 * 从 OEC 公开 OLAP 接口抓取各国出口 HS2 数据，落盘为 src/data/trade/{oecKey}.json
 *
 * 用法：
 *   node scripts/fetch-trade-data.mjs sachl astjk eudeu   # 抓指定国家
 *   node scripts/fetch-trade-data.mjs --all               # 抓全部 231 个成员（限速）
 *
 * 数据口径与官方 Tradle 一致：cube=trade_i_baci_a_92（BACI HS92）、export、YEAR
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const execFileAsync = promisify(execFile);

const YEAR = 2024;
const CUBE = "trade_i_baci_a_92";
const OUT_DIR = path.resolve("src/data/trade");
const MEMBERS_FILE = path.resolve("src/data/oec-members.json");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126";
const CONCURRENCY = 2; // 温和并发，兼顾速度与限速礼仪
const DELAY_MS = 500; // 每次请求后短暂停顿
const RETRIES = 2; // 网络抖动时自动重试

function apiUrl(oecKey) {
  const params = new URLSearchParams({
    cube: CUBE,
    drilldowns: "HS2",
    measures: "Trade Value",
    "Exporter Country": oecKey,
    Year: String(YEAR),
    parents: "true",
  });
  return `https://oec.world/olap-proxy/data.jsonrecords?${params}`;
}

async function fetchCountry(oecKey, caption) {
  // 注：node 原生 fetch 的 TLS 指纹会被 OEC 的 Cloudflare 拦截（403），
  // 走系统 curl.exe（-L 跟随其 307 重定向）可正常访问。
  const { stdout } = await execFileAsync(
    "curl.exe",
    ["-sL", "--max-time", "60", "-A", UA, apiUrl(oecKey)],
    { maxBuffer: 20 * 1024 * 1024 }
  );
  const json = JSON.parse(stdout);
  const rows = json.data ?? [];
  if (rows.length === 0) return null;

  const total = rows.reduce((sum, r) => sum + (r["Trade Value"] ?? 0), 0);
  return {
    oecKey,
    name: caption,
    year: YEAR,
    total,
    products: rows
      .map((r) => ({
        sectionId: r["Section ID"],
        section: r["Section"],
        hs2Id: r["HS2 ID"],
        hs2: r["HS2"],
        value: r["Trade Value"],
      }))
      .sort((a, b) => b.value - a.value),
  };
}

async function fetchCountryWithRetry(oecKey, caption) {
  let lastErr;
  for (let attempt = 0; attempt <= RETRIES; attempt++) {
    try {
      return await fetchCountry(oecKey, caption);
    } catch (err) {
      lastErr = err;
      if (attempt < RETRIES) {
        await new Promise((r) => setTimeout(r, 1500 * (attempt + 1)));
      }
    }
  }
  throw lastErr;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("用法: node scripts/fetch-trade-data.mjs <oecKey...> | --all");
    process.exit(1);
  }

  const members = JSON.parse(
    (await readFile(MEMBERS_FILE, "utf8")).replace(/^﻿/, "")
  );
  const byKey = new Map(members.map((m) => [m.key, m.caption]));
  const keys = args.includes("--all") ? [...byKey.keys()] : args;

  await mkdir(OUT_DIR, { recursive: true });

  let ok = 0;
  let empty = 0;
  let failed = 0;
  let cursor = 0;

  async function worker() {
    while (cursor < keys.length) {
      const idx = cursor++;
      const key = keys[idx];
      if (!byKey.has(key)) {
        console.warn(`跳过未知 key: ${key}`);
        continue;
      }
      try {
        const data = await fetchCountryWithRetry(key, byKey.get(key));
        if (data == null) {
          empty++;
          console.warn(`无 ${YEAR} 数据（保留旧文件）: ${key} (${byKey.get(key)})`);
        } else {
          await writeFile(
            path.join(OUT_DIR, `${key}.json`),
            JSON.stringify(data),
            "utf8"
          );
          ok++;
          console.log(
            `[${idx + 1}/${keys.length}] ✔ ${key} ${byKey.get(key)} — ${data.products.length} 条, $${(
              data.total / 1e9
            ).toFixed(1)}B (${YEAR})`
          );
        }
      } catch (err) {
        failed++;
        console.error(`[${idx + 1}/${keys.length}] ✘ ${key}: ${err.message}`);
      }
      if (keys.length > 5) await new Promise((r) => setTimeout(r, DELAY_MS));
    }
  }

  const workers = Array.from(
    { length: Math.min(CONCURRENCY, keys.length) },
    () => worker()
  );
  await Promise.all(workers);
  console.log(`完成: 成功 ${ok}, 无数据 ${empty}, 失败 ${failed}, 总计 ${keys.length}`);
}

main();
