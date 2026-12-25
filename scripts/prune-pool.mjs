/**
 * 答案池校准与出口总额同步：抓取完成后运行。
 * 1. 凡 countries.json 里 oecKey 对应的贸易数据文件不存在，将其 oecKey 和 exportsTotal 置 null
 *    —— 该国仍可被猜，但不会作为谜底出现。
 * 2. 存在的贸易文件，将其年度出口总额（total，美元）写入 exportsTotal 供游戏界面展示。
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const COUNTRIES = path.resolve("src/data/countries.json");
const TRADE_DIR = path.resolve("src/data/trade");

const files = (await readdir(TRADE_DIR)).filter((f) => f.endsWith(".json"));
const totals = new Map();
for (const f of files) {
  const key = f.replace(/\.json$/, "");
  const trade = JSON.parse(await readFile(path.join(TRADE_DIR, f), "utf8"));
  totals.set(key, typeof trade.total === "number" ? Math.round(trade.total) : null);
}

const countries = JSON.parse(await readFile(COUNTRIES, "utf8"));
let pruned = 0;
let withTotal = 0;
for (const c of countries) {
  if (c.oecKey && !totals.has(c.oecKey)) {
    console.log(`剔除答案池: ${c.code} ${c.name} (${c.oecKey})`);
    c.oecKey = null;
    c.exportsTotal = null;
    pruned++;
  } else if (c.oecKey) {
    c.exportsTotal = totals.get(c.oecKey) ?? null;
    if (c.exportsTotal != null) withTotal++;
  } else {
    c.exportsTotal = null;
  }
}
await writeFile(COUNTRIES, JSON.stringify(countries), "utf8");
const poolSize = countries.filter((c) => c.oecKey).length;
console.log(
  `完成：剔除 ${pruned} 国，答案池剩 ${poolSize} 国，已同步 exportsTotal: ${withTotal} 国`
);
