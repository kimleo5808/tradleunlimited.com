/**
 * 答案池校准：抓取完成后运行。
 * 凡 countries.json 里 oecKey 对应的贸易数据文件不存在（该国无出口数据或抓取失败），
 * 将其 oecKey 置 null —— 该国仍可被猜，但不会作为谜底出现。
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const COUNTRIES = path.resolve("src/data/countries.json");
const TRADE_DIR = path.resolve("src/data/trade");

const have = new Set(
  (await readdir(TRADE_DIR))
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(/\.json$/, ""))
);

const countries = JSON.parse(await readFile(COUNTRIES, "utf8"));
let pruned = 0;
for (const c of countries) {
  if (c.oecKey && !have.has(c.oecKey)) {
    console.log(`剔除答案池: ${c.code} ${c.name} (${c.oecKey})`);
    c.oecKey = null;
    pruned++;
  }
}
await writeFile(COUNTRIES, JSON.stringify(countries), "utf8");
const poolSize = countries.filter((c) => c.oecKey).length;
console.log(`完成：剔除 ${pruned} 国，答案池剩 ${poolSize} 国`);
