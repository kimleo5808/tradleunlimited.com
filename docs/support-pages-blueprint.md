# 支撑页蓝图：/how-to-play/ 与 /what-is-tradle/

> v1.0 ｜ 2026-07-20 ｜ 方法论：Backlinko Workflow 02（文章大纲）+ Frontend Design
> 附加范围：About / Privacy / Contact / **Terms** / 404 / robots.txt

---

## 一、SERP 调研结论（已实测抓取）

| 排名页 | 字数 | 结构 | 缺口 |
|---|---|---|---|
| tradle.net/posts/tips-and-strategies | ~900 | H1+1 个 H2，5 条泛泛技巧 | 无 FAQ、无表格、无实战示例、无图解 |
| thehakevent.com/tradle-game | ~2,200 | 8 H2 + TOC + 5 问 FAQ | 事实错误多（称其为"词汇游戏"）、占位图、无数据可视化 |
| 其余仿站游戏页 | <400 | 游戏+一段话 | 纯游戏页，无内容深度 |

**全 SERP 共同缺口（我们的 Skyscraper 差异化）**：
1. 没有任何页面用**真实 treemap 配图做逐步实战示例**——我们有 226 张自产 SVG，白拿的独家资产
2. 没有人解释**接近度百分比的数学**（1% ≈ 200km）
3. 没有人讲对 **Tradle 的真实来历**（2022-03 由 OEC 的 Alexander Simoes 创建、fork 自 Worldle、MIT 开源、课堂采用）——信息型词 "tradle oec"（2.4K）与 "what is tradle" 完全无人认真服务
4. 事实准确性普遍差——我们逐条与官方源码/官方博客核对

**Reality Check**：KD 22–31（易），但本站 DR≈0 → 定级 moderate，预期 3–6 个月进前 10。两页作为首页的内链支撑与 AdSense 内容厚度，即使排名慢也有结构价值。

---

## 二、页面 A：/how-to-play/

```
Target keyword: how to play tradle（+ tradle rules / how does tradle work）
Intent: 信息型 ｜ Template: Pillar-lite 教学指南
URL: /how-to-play/ ｜ 目标字数: 1,300–1,500
独家资产: 智利实战示例局（真实 treemap SVG + 逐猜走位表）+ 接近度换算表
Meta title: How to Play Tradle: Rules, Clues & Example Round
Meta desc: Learn how to play Tradle in 2 minutes – the rules, how distance,
direction and proximity clues work, plus a real example round walkthrough.
```

**H 结构**：
1. 开头：40 词快答块（Featured Snippet 目标）+ Play now CTA
2. H2 The Rules at a Glance —— 规则速览表（6 次机会/每格含义）
3. H2 Understanding Your Three Clues
   - H3 Distance / H3 Direction Arrow / H3 Proximity Percent（含 1%≈200km 换算表）
4. H2 A Real Example Round（智利 treemap 图 + 4 猜走位表：Brazil→Peru→Argentina→Chile）
5. H2 Daily Puzzle or Unlimited Practice?（双模式 + 内链首页）
6. H2 Common Beginner Mistakes（4 条）
7. H2 FAQ（5 问，30–80 词自包含答案）
Schema: HowTo + FAQPage + BreadcrumbList

**内链**：↑ 首页（play anchor）、→ /what-is-tradle/、→ 首页 #tips

## 三、页面 B：/what-is-tradle/

```
Target keyword: what is tradle（主）+ tradle oec 2.4K / oec tradle 1.6K（流量主力）
Intent: 信息型 ｜ Template: 解释型 + 时间线
URL: /what-is-tradle/ ｜ 目标字数: 1,100–1,300
独家资产: Tradle 发展时间线（SVG）+ 与 OEC 关系的准确解释（全网没人写对）
Meta title: What Is Tradle? The OEC Trade Guessing Game, Explained
Meta desc: Tradle is the OEC's daily game where you guess a country from its
export treemap. Its history, creator, data source, and where to play unlimited.
```

**H 结构**：
1. 开头：<50 词可引用定义块
2. H2 Who Made Tradle?（Alexander Simoes / Datawheel / OEC，2022-03 上线，fork 自 Worldle，MIT 开源——附源码与官方链接）
3. H2 The Tradle Timeline（SVG 时间线：2011 OEC 诞生 → 2022-03 Tradle 上线 → 2023 media 报道/课堂采用 → 2026 今天）
4. H2 How the Game Works（3 段简述 + 内链 /how-to-play/）
5. H2 Tradle and the OEC: What's the Connection?（正面回答 "tradle oec" 搜索意图：数据从哪来、游戏与数据平台的关系）
6. H2 Why Teachers Use Tradle in Class（教育角度 + 引用）
7. H2 Play Tradle Without Limits（CTA → 首页 Unlimited）
8. H2 FAQ（5 问）
Schema: Article + FAQPage + BreadcrumbList

**内链**：↑ 首页、→ /how-to-play/、→ 首页 #data

## 四、版式设计（frontend-design：Trade Atlas 编辑页模板）

两页共用 **GuideLayout**，与首页同一设计语言但呈现"图集内页"感：

- **页头带**：面包屑（Home ▸ Guides）→ mono 小字 kicker（HOW-TO GUIDE / EXPLAINER）→ Fraunces 900 大标题 → meta 行（更新日期 · 阅读时长 · 作者署名）→ 底部 treemap 分隔条
- **正文**：720px 单栏，复用 content.css 全套（色块编号 H2、callout、compare 表、faq details）
- **Play CTA 带**：首屏文末与文章结尾各一条——墨蓝底金色按钮"▶ Play Tradle Unlimited"，硬阴影
- **配图**（内联 SVG，七色+2px 墨蓝描边规范）：
  - A 页：三线索解剖图（距离/箭头/百分比标注）、智利示例局走位图（南美轮廓+4 个猜测点连线）
  - B 页：发展时间线（横向 4 节点色块）
- **页脚**：站点通用页脚 + 相关页卡片（cards 复用）
- 移动端：页头带字号 clamp，走位表横向滚动

## 五、基础页（AdSense 合规层）

| 页面 | 要点 |
|---|---|
| /about/ | 站点定位、与官方关系声明（unofficial）、数据来源、联系方式 |
| /privacy/ | localStorage 使用、无账号体系、广告（预留 AdSense/Cookie 条款）、分析工具 |
| /terms/ | 服务条款：按现状提供、知识产权（MIT 署名）、数据准确性免责、外链免责 |
| /contact/ | 邮箱 + 说明（合并简单表单不做后端） |
| /404 | 品牌化：色块+一句话+回首页/去玩游戏 |
| robots.txt | allow all + sitemap 指向 |

全站页脚统一加：About · Privacy · Terms · Contact 链接（首页页脚同步更新）。

## 六、验收标准

- 两页字数达标、H 结构与本蓝图一致、Schema через Rich Results 结构合法
- 所有事实与官方源码/OEC 官方页核对（创建时间、作者、开源协议、数据源）
- astro check 0 错误、构建通过、移动端不横向溢出
- 页脚四链接全站可达，无死链（未建页面不出现在导航中）
