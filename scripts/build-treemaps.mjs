/**
 * 把 src/data/trade/{oecKey}.json 渲染为静态 treemap SVG（public/treemaps/{oecKey}.svg）
 *
 * 用法：
 *   node scripts/build-treemaps.mjs sachl        # 渲染指定国家
 *   node scripts/build-treemaps.mjs --all        # 渲染 trade 目录下全部
 *
 * 布局对齐官方视觉：squarify treemap、Section 定色、大块显示商品名+占比、
 * 顶部 Total 头（Total 由游戏 UI 外部渲染，SVG 本体只做图）。
 * 视口比例对齐官方 iframe（390:315 ≈ 1.238）。
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";

const IN_DIR = path.resolve("src/data/trade");
const OUT_DIR = path.resolve("public/treemaps");
// 视口比例对齐官方（高 = 宽 × 0.7），保证 1366×768 桌面首屏能容纳完整游戏卡片
const W = 780;
const H = 546;

/**
 * HS92 21 个 Section 的配色。
 * TODO(Phase 2): 与官方 OEC 逐色校准；当前为按官方色系印象的占位板。
 */
const SECTION_COLORS = {
  1: "#F05C56", // Animal Products
  2: "#F5C25B", // Vegetable Products
  3: "#EFA0A6", // Animal and Vegetable Bi-Products
  4: "#F0985B", // Foodstuffs
  5: "#9E5B2B", // Mineral Products
  6: "#C25BF0", // Chemical Products
  7: "#E05B9E", // Plastics and Rubbers
  8: "#C2A05B", // Animal Hides
  9: "#8B6F47", // Wood Products
  10: "#B0B57A", // Paper Goods
  11: "#AEC65B", // Textiles
  12: "#7AC65B", // Footwear and Headwear
  13: "#5BC69E", // Stone And Glass
  14: "#5BC6C6", // Precious Metals
  15: "#F0C65B", // Metals
  16: "#5B9EF0", // Machines
  17: "#5B6FF0", // Transportation
  18: "#9E7AF0", // Instruments
  19: "#C65B5B", // Weapons
  20: "#7A7AC6", // Miscellaneous
  21: "#C6A07A", // Arts and Antiques
};

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

function renderSvg(data) {
  const root = hierarchy({ children: data.products })
    .sum((d) => d.value ?? 0)
    .sort((a, b) => b.value - a.value);

  treemap().tile(treemapSquarify).size([W, H]).paddingInner(1)(root);

  const parts = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Export treemap">`
  );
  parts.push(`<rect width="${W}" height="${H}" fill="#ffffff"/>`);

  for (const node of root.leaves()) {
    const d = node.data;
    const w = node.x1 - node.x0;
    const h = node.y1 - node.y0;
    if (w < 1 || h < 1) continue;
    const share = (node.value / root.value) * 100;
    const color = SECTION_COLORS[d.sectionId] ?? "#999999";

    parts.push(
      `<rect x="${node.x0.toFixed(1)}" y="${node.y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${color}" stroke="#ffffff" stroke-width="1"/>`
    );

    // 大块才放文字：宽高与占比双阈值（官方同款处理，小块只留色块）
    if (w > 68 && h > 34 && share >= 1.2) {
      const cx = node.x0 + w / 2;
      const cy = node.y0 + h / 2;
      const fontName = Math.max(10, Math.min(20, w / 9, h / 3.2));
      const fontPct = fontName * 0.82;
      const label = share >= 2.5 || h > 60;
      parts.push(
        `<text x="${cx.toFixed(1)}" y="${(cy - (label ? fontName * 0.35 : -fontName * 0.35)).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="${fontName.toFixed(1)}" fill="#ffffff">${esc(truncate(d.hs2, w, fontName))}</text>`
      );
      if (label) {
        parts.push(
          `<text x="${cx.toFixed(1)}" y="${(cy + fontPct * 1.05).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="${fontPct.toFixed(1)}" fill="#ffffff" fill-opacity="0.9">${share.toFixed(share >= 10 ? 0 : 1)}%</text>`
        );
      }
    }
  }
  parts.push("</svg>");
  return parts.join("\n");
}

function truncate(text, boxWidth, fontSize) {
  const maxChars = Math.floor(boxWidth / (fontSize * 0.58));
  return text.length > maxChars ? text.slice(0, maxChars - 1) + "…" : text;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.error("用法: node scripts/build-treemaps.mjs <oecKey...> | --all");
    process.exit(1);
  }
  const keys = args.includes("--all")
    ? (await readdir(IN_DIR)).filter((f) => f.endsWith(".json")).map((f) => f.replace(/\.json$/, ""))
    : args;

  await mkdir(OUT_DIR, { recursive: true });
  for (const key of keys) {
    const data = JSON.parse(
      await readFile(path.join(IN_DIR, `${key}.json`), "utf8")
    );
    const svg = renderSvg(data);
    const out = path.join(OUT_DIR, `${key}.svg`);
    await writeFile(out, svg, "utf8");
    console.log(`✔ ${key}.svg (${(svg.length / 1024).toFixed(1)} KB, ${data.products.length} 块)`);
  }
}

main();
