/**
 * 把 src/data/trade/{oecKey}.json 渲染为静态 treemap SVG（public/treemaps/{oecKey}.svg）
 *
 * 用法：
 *   node scripts/build-treemaps.mjs sachl        # 渲染指定国家
 *   node scripts/build-treemaps.mjs --all        # 渲染 trade 目录下全部
 *
 * 特性：
 * - 布局：d3-hierarchy squarify（780×546，高=宽×0.7）
 * - 配色：按 OEC HS92 21 大类标准色系校准，文字色按相对亮度自动切深/浅保证可读性
 * - 交互元数据：每个商品 <rect class="tm-cell"> 带 data-p / data-s / data-pct / data-val / data-c，
 *   游戏页内联加载后可悬浮/点按任意（含极小）色块查看完整商品名与占比；
 *   其他页面以 <img> 加载时依然是 100% 标准静态矢量图。
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";

const IN_DIR = path.resolve("src/data/trade");
const OUT_DIR = path.resolve("public/treemaps");
const W = 780;
const H = 546;

/** HS92 21 个 Section 的 OEC 风格校准配色 */
const SECTION_COLORS = {
  1: "#E46A63", // Animal Products（珊瑚红）
  2: "#E5BE42", // Vegetable Products（麦黄）
  3: "#D1A96E", // Animal and Vegetable Bi-Products（浅棕黄）
  4: "#E08644", // Foodstuffs（暖橙）
  5: "#8C5332", // Mineral Products（OEC 标志性深棕：原油/矿石）
  6: "#C84B82", // Chemical Products（洋红）
  7: "#A54B9A", // Plastics and Rubbers（品紫）
  8: "#A87C4F", // Animal Hides（赤褐）
  9: "#9A7448", // Wood Products（木棕）
  10: "#C4B26C", // Paper Goods（羊皮黄）
  11: "#2F9E6E", // Textiles（OEC 标志性纺织绿）
  12: "#6AB56E", // Footwear and Headwear（苔绿）
  13: "#D06A52", // Stone And Glass（陶土红）
  14: "#C79A2B", // Precious Metals（古铜金）
  15: "#D4653B", // Metals（铁锈橙红）
  16: "#2E7BB8", // Machines（OEC 标志性湖蓝：机械/电子）
  17: "#4B5CA5", // Transportation（靛蓝：汽车/航空/船舶）
  18: "#6D5CAE", // Instruments（蓝紫）
  19: "#9E3A3A", // Weapons（暗红）
  20: "#6A7A8C", // Miscellaneous（石板灰蓝）
  21: "#9A7E8E", // Arts and Antiques（灰紫）
};

const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/** 按 W3C 相对亮度自动选深/浅文字色，确保高对比可读 */
function textColorFor(hex) {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const toLin = (c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  const lum = 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
  return lum > 0.42 ? "#1E2A38" : "#FFFFFF";
}

function fmtValue(v) {
  if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`;
  if (v >= 1e9) return `$${(v / 1e9).toFixed(1)}B`;
  if (v >= 1e6) return `$${Math.round(v / 1e6)}M`;
  if (v >= 1e3) return `$${Math.round(v / 1e3)}K`;
  return `$${Math.round(v)}`;
}

function fmtPct(share) {
  if (share >= 10) return `${share.toFixed(1)}%`;
  if (share >= 0.1) return `${share.toFixed(2)}%`;
  return "<0.1%";
}

function renderSvg(data) {
  const root = hierarchy({ children: data.products })
    .sum((d) => d.value ?? 0)
    .sort((a, b) => b.value - a.value);

  treemap().tile(treemapSquarify).size([W, H]).paddingInner(1)(root);

  const parts = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Export treemap">`
  );
  parts.push(`<rect width="${W}" height="${H}" fill="var(--tm-gap, #ffffff)"/>`);

  for (const node of root.leaves()) {
    const d = node.data;
    const w = node.x1 - node.x0;
    const h = node.y1 - node.y0;
    if (w < 1 || h < 1) continue;
    const share = (node.value / root.value) * 100;
    const color = SECTION_COLORS[d.sectionId] ?? "#6A7A8C";
    const ink = textColorFor(color);

    parts.push(
      `<rect class="tm-cell" x="${node.x0.toFixed(1)}" y="${node.y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" fill="${color}" stroke="var(--tm-gap, #ffffff)" stroke-width="1" data-p="${esc(d.hs2)}" data-s="${esc(d.section)}" data-pct="${esc(fmtPct(share))}" data-val="${esc(fmtValue(node.value))}" data-c="${color}"/>`
    );

    // 大块才放文字：宽高与占比双阈值；pointer-events="none" 确保鼠标始终命中底层色块
    if (w > 68 && h > 34 && share >= 1.2) {
      const cx = node.x0 + w / 2;
      const cy = node.y0 + h / 2;
      const fontName = Math.max(10, Math.min(20, w / 9, h / 3.2));
      const fontPct = fontName * 0.82;
      const showPct = share >= 2.5 || h > 60;
      parts.push(
        `<text pointer-events="none" x="${cx.toFixed(1)}" y="${(cy - (showPct ? fontName * 0.35 : -fontName * 0.35)).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-weight="600" font-size="${fontName.toFixed(1)}" fill="${ink}">${esc(truncate(d.hs2, w, fontName))}</text>`
      );
      if (showPct) {
        parts.push(
          `<text pointer-events="none" x="${cx.toFixed(1)}" y="${(cy + fontPct * 1.05).toFixed(1)}" text-anchor="middle" font-family="sans-serif" font-size="${fontPct.toFixed(1)}" fill="${ink}" fill-opacity="0.88">${share.toFixed(share >= 10 ? 0 : 1)}%</text>`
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
    ? (await readdir(IN_DIR))
        .filter((f) => f.endsWith(".json"))
        .map((f) => f.replace(/\.json$/, ""))
    : args;

  await mkdir(OUT_DIR, { recursive: true });
  let maxKb = 0;
  for (const key of keys) {
    const data = JSON.parse(
      await readFile(path.join(IN_DIR, `${key}.json`), "utf8")
    );
    const svg = renderSvg(data);
    const out = path.join(OUT_DIR, `${key}.svg`);
    await writeFile(out, svg, "utf8");
    maxKb = Math.max(maxKb, svg.length / 1024);
  }
  console.log(`✔ 完成渲染 ${keys.length} 张 SVG（单张最大 ${maxKb.toFixed(1)} KB）`);
}

main();
