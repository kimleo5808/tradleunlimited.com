# tradleunlimited.com 首页需求文档（内容 + UI 设计 + Todolist）

> 版本：v1.0 ｜ 日期：2026-07-20 ｜ 状态：规划完成，待开发
> 技术栈：Astro + Preact island ｜ 部署：GitHub → Cloudflare Pages
> 本文档为首页唯一需求来源，开发时逐项对照 Todolist 执行。

---

## 第一部分：SEO 内容规划（Backlinko 方法论）

### 1.1 关键词与意图

| 项目 | 内容 |
|---|---|
| 核心关键词 | **Tradle Unlimited** |
| 次级关键词 | tradle game, tradle, play tradle, unlimited tradle |
| 长尾覆盖 | how to play tradle, tradle tips, tradle vs worldle, tradle oec |
| 搜索意图 | 游戏型（Play 意图）——用户想立刻玩，教育内容为排名服务 |
| 页面类型 | 工具页（轻量 Authority 变体：游戏首屏 + 1500+ 词教育内容） |

### 1.2 关键词密度控制

- 正文总字数目标：**1,700–1,900 英文词**（下限 1,500）
- "Tradle Unlimited" 出现次数目标：**20–28 次**（密度约 1.2–1.6%，落在 1–3% 要求区间且不堆砌）
- 分布规则：H1 一次、每个 H2 标题或其首段至少一次、FAQ 至少 4 次、其余自然穿插
- 变体分担：单独的 "Tradle"、"the game"、"this unlimited version" 交替使用，避免密度超 3% 触发堆砌信号

### 1.3 Meta 信息

```
Title  (≤60字符): Tradle Unlimited – Play Unlimited Tradle Game Online
Description (≤155字符): Play Tradle Unlimited free – guess countries by their export
treemaps with no daily limit. Unlimited rounds, hints, and stats. No signup needed.
H1: Tradle Unlimited — Guess Countries by Their Exports, No Daily Limit
URL: https://tradleunlimited.com/ (首页即游戏页)
```

### 1.4 页面内容大纲（H 层级 + 字数预算）

> 首屏 = 游戏（无 SEO 长文），第二屏起为教育内容。每段 ≤ 3 句话，短段落。

#### 首屏（Above the Fold，~60 词）
- **H1**: Tradle Unlimited — Guess Countries by Their Exports, No Daily Limit
- 副标题一句话：What it does + who it's for（含关键词 1 次）
- 游戏组件（Preact island）：treemap 展示区 + 猜测输入框 + 6 行猜测记录 + New Game 按钮
- 模式切换 Tab：Unlimited（默认）/ Daily
- 信任行：`Free · No signup · Based on real OEC trade data`

#### 第二屏起（SEO 内容区）

**H2-1: What Is Tradle Unlimited?**（~220 词）
- 首段为「可引用定义块」（<50 词，供 LLM/精选摘要引用）：一句话定义 Tradle Unlimited 是什么
- 提及原版 Tradle 由 OEC 创建（外链官方，覆盖 "tradle oec"）
- **H3: How Tradle Unlimited Differs from the Daily Tradle**（无限次 vs 每日一题，2 短段）

**H2-2: How to Play Tradle Unlimited**（~380 词）⚙️ 生成 HowTo Schema
- **H3: Step 1 — Read the Export Treemap**（看懂色块=商品类别、面积=出口占比）
- **H3: Step 2 — Make Your First Guess**（输入国家名，自动补全）
- **H3: Step 3 — Use Distance and Direction Clues**（公里数、箭头、接近度百分比怎么读）
- **H3: Step 4 — Solve It Within 6 Guesses**（胜负判定 + 分享结果）
- 每个 Step 配 1 张 SVG 步骤插图（见 UI 部分资产清单）

**H2-3: Why Play Tradle Unlimited?**（~260 词）
- **H3: Practice Without Waiting 24 Hours**（核心卖点：无限模式价值）
- **H3: Learn Real-World Trade and Geography**（教育价值，引 1 条真实贸易统计数据 + 来源）
- **H3: Track Your Streaks and Stats**（本地统计功能）

**H2-4: Tradle Unlimited Tips and Strategies**（~320 词）
- **H3: Recognize Signature Exports**
  - **H4: Crude Oil and Petroleum** → 中东/俄罗斯/挪威方向
  - **H4: Electronics and Machinery** → 东亚方向
  - **H4: Coffee, Cocoa and Agriculture** → 拉美/西非方向
- **H3: Narrow Down by Region First**（先猜大洲中心国家，用距离三角定位）
- **H3: Watch the Economy Size**（treemap 总额判断大国/小国）

**H2-5: Tradle Unlimited vs Daily Tradle**（~200 词）
- 6 行对比表：每日次数 / 答案 / 统计 / 提示 / 难度选项 / 归档
- 诚实定位：日常仪式感玩官方，练习和补场玩 Unlimited（防御性姿态，降低版权观感风险）

**H2-6: The Trade Data Behind the Game**（~160 词）
- 数据来自 OEC 公开贸易数据（E-E-A-T 信号 + 引用来源）
- 一句话说明 treemap 如何生成

**H2-7: Frequently Asked Questions**（~420 词）⚙️ 生成 FAQPage Schema
每题为 H3，答案 2–4 句，覆盖 6 个必答原型：
- **H3: Is Tradle Unlimited free?**（免费/无限制）
- **H3: Do I need an account to play?**（无需注册）
- **H3: What's the difference between Tradle Unlimited and the official Tradle?**（内链 /what-is-tradle/）
- **H3: Where does the export data come from?**（数据准确性，提 OEC）
- **H3: How many guesses do I get?**（规则）
- **H3: What should I do if I'm stuck on a country?**（内链 /tips/）
- **H3: Can I play the daily Tradle here too?**（Daily 模式入口）
- **H3: Does Tradle Unlimited work on mobile?**（移动端）

**H2-8: More Geography Games**（~80 词，占位）
- 卡片网格，一期先放 Daily 模式 + Answer 页入口，三期扩游戏矩阵

**页面底部**：作者/站点署名行 + Last updated 日期（E-E-A-T）+ MIT 署名与官方链接声明

### 1.5 Schema 结构化数据（三件套）

1. `WebApplication`（含 GameApplication 类别，price=0）
2. `FAQPage`（由 H2-7 生成）
3. `HowTo`（由 H2-2 四步生成）

### 1.6 内链规划（首页出链）

| 位置 | 目标 URL | 锚文本 |
|---|---|---|
| H2-1 | `/what-is-tradle/` | what is Tradle and its OEC origins |
| H2-2 末尾 | `/how-to-play/` | full Tradle rules guide |
| H2-4 末尾 | `/tips/` | more Tradle strategies |
| H2-5 | `/daily/` | play today's daily Tradle |
| FAQ | `/answer/` | today's Tradle answer and hints |
| H2-8 | `/games/`（三期） | more geography guessing games |

### 1.7 GEO（AI 搜索）信号清单

- [x] 可引用一句话定义块（H2-1 首段）
- [x] ≥3 条带来源的具体统计数据（贸易数据、游戏规则数字）
- [x] FAQ 直接 Q→A 格式
- [x] 页底署名 + 更新日期
- [x] WebApplication + FAQPage + HowTo Schema

---

## 第二部分：UI 设计方案（Frontend Design）

### 2.1 设计方向：**「经济图集 / Trade Atlas」**

概念：整站视觉从游戏核心元素——**出口 treemap 马赛克**——生长出来。像一本精装的世界贸易图集：纸感底色、墨蓝正文、treemap 色块作为唯一的色彩来源。克制的编辑排版 + 大胆的色块点缀，避免所有"AI 味"套路（禁用紫色渐变、Inter 字体、玻璃拟态卡片）。

**记忆点**：Logo 与全站装饰元素都由 treemap 色块矩形构成——标题下划线是一排比例不等的色块、章节分隔线是细长 treemap 条、hover 时色块轻微错位重排。用户看到任何一个角落都能认出"这是那个贸易游戏站"。

### 2.2 设计 Token

```css
:root {
  /* 色彩 —— 纸墨底 + treemap 六色 */
  --paper: #F7F3EA;        /* 米白纸感背景 */
  --paper-deep: #EFE9DB;   /* 第二屏交替底色 */
  --ink: #1E2A38;          /* 墨蓝：正文/标题 */
  --ink-soft: #5A6774;     /* 次级文字 */
  --tm-gold: #E3B341;      /* treemap 金 —— 主强调色/CTA */
  --tm-coral: #E2694E;     /* 珊瑚红 —— 错误/远距离 */
  --tm-teal: #3E8E7E;      /* 青绿 —— 正确/近距离 */
  --tm-blue: #4A7FB5;      /* 靛蓝 */
  --tm-plum: #8E6C9E;      /* 梅紫（仅小面积装饰） */
  --tm-moss: #7A8B5A;      /* 苔绿 */
  --line: #D8D0BF;         /* 分隔线 */

  /* 字体 */
  --font-display: 'Fraunces', Georgia, serif;      /* 标题：有衬线、有性格 */
  --font-body: 'Instrument Sans', sans-serif;       /* 正文：干净但非 Inter */
  --font-mono: 'IBM Plex Mono', monospace;          /* 游戏数据：距离/百分比 */

  /* 版式 */
  --radius: 6px;            /* 小圆角，保持图集的方正感 */
  --shadow: 0 2px 0 var(--ink);  /* 硬阴影，印刷感，拒绝弥散阴影 */
  --max-content: 720px;     /* SEO 正文栏宽 */
  --max-game: 560px;        /* 游戏区栏宽 */
}
```

字体通过 fontsource 本地托管（Cloudflare 无外链请求），仅加载所需字重：Fraunces 600/900、Instrument Sans 400/600、IBM Plex Mono 500。

### 2.3 首屏布局（游戏聚焦）

```
┌────────────────────────────────────────────────┐
│ [■■■▪ TRADLE UNLIMITED]      Daily  Answer  ☰  │ ← 顶栏：色块Logo+极简导航
├────────────────────────────────────────────────┤
│        H1（Fraunces 900，两行内）               │
│        副标题一句（ink-soft）                    │
│   Free · No signup · Real OEC data（mono 小字） │
│  ┌──────────────────────────────────┐          │
│  │  [Unlimited] [Daily]  ← Tab切换   │          │
│  │  ┌────────────────────────────┐  │          │
│  │  │      Treemap SVG 展示区     │  │ ← 游戏卡片：
│  │  └────────────────────────────┘  │   纸白底+墨蓝
│  │  Guess 1/6  [国家输入+自动补全 ▸] │   2px描边+硬阴影
│  │  ┌ 已猜列表：国名 距离 ↗ 接近% ┐  │          │
│  │  └──────────────────────────┘    │          │
│  │        [ NEW GAME ] ← gold CTA   │          │
│  └──────────────────────────────────┘          │
│              ↓ How to play（滚动提示）          │
└────────────────────────────────────────────────┘
```

要求：
- 首屏在 1366×768 桌面与 390×844 移动端**完整容纳游戏卡片**，H1 与游戏不争空间（H1 视觉上收敛，游戏卡片是主角）
- 游戏卡片描边 `2px solid var(--ink)` + 硬阴影，像图集里的一幅插页
- 猜测结果行用 mono 字体；距离颜色映射：远=coral → 中=gold → 近=teal
- 移动端 H1 缩为一行 + 游戏卡片全宽，Tab 固定在卡片顶部

### 2.4 第二屏起（SEO 内容区排版）

- 单栏 720px 居中，编辑式排版；`--paper` 与 `--paper-deep` 分屏交替制造节奏
- **H2 样式**：Fraunces 700 + 左侧一枚小色块编号（■ 01 / ■ 02…色块颜色循环六色）
- **H3**：Instrument Sans 600 + ink；**H4**：600 + ink-soft 小字号
- 段落 ≤3 句，行高 1.7；关键句用 `<strong>` 墨蓝加粗
- 对比表（H2-5）：表头 ink 底白字，斑马纹 paper-deep，圆角 6px 描边
- FAQ 用原生 `<details>` 手风琴（无 JS、利于抓取），summary 左侧 ▸ 旋转动效
- Callout 样式：💡 Pro tip = gold 左边框；📖 引用 = teal 左边框
- 章节间分隔：一条由 6 个不等宽色块组成的细 treemap 条（复用 SVG）

### 2.5 SVG 配图资产清单（共 9 件，全部内联/本地，无外链）

| # | 资产 | 用途 | 规格 |
|---|---|---|---|
| 1 | Logo 色块字标 | 顶栏/页脚/favicon | 横版 + 方形 favicon 两版 |
| 2 | Hero 背景纹理 | 首屏底层 | 极淡的世界地图点阵 + 微噪点，透明度 <6% |
| 3 | Step-1 插图：读 treemap | H2-2 | 简化 treemap 色块 + 放大镜，卡通图集风 |
| 4 | Step-2 插图：首次猜测 | H2-2 | 输入框 + 国旗气泡 |
| 5 | Step-3 插图：距离方向 | H2-2 | 两国间虚线弧 + 箭头 + km 标签 |
| 6 | Step-4 插图：胜利分享 | H2-2 | 6 行 emoji 方块 + 对勾 |
| 7 | 定义区插图：treemap 解剖图 | H2-1 | 带标注线的 treemap（色块=类别/面积=占比） |
| 8 | Tips 区插图：世界分区图 | H2-4 | 简化大洲色块地图，各洲配代表商品 icon |
| 9 | 章节分隔条 | 全站复用 | 6 色不等宽细条，装饰性 `aria-hidden` |

风格统一约束：仅使用 2.2 节的七种颜色；线条 2px 墨蓝描边；几何扁平，无渐变无 3D；每张必写 `alt`（含语义描述，3/7/8 号 alt 中自然带一次关键词变体）。

### 2.6 动效（CSS-only，克制）

- 页面载入：首屏元素 staggered fade-up（H1 → 副标题 → 游戏卡片，各延迟 80ms）
- 猜测提交：结果行从左滑入 + 距离色块脉冲一次
- 胜利：treemap 色块依次轻跳（120ms 级联）——唯一"庆祝"动效
- H2 色块编号：滚动进入视口时色块从 0 宽展开
- 全局遵守 `prefers-reduced-motion`

### 2.7 性能与可访问性红线

- 内容区零 JS（Astro SSG），游戏为唯一 Preact island（`client:load`）
- LCP < 1.5s；CLS ≈ 0（游戏卡片固定高度占位）；Lighthouse 四项 ≥ 95
- 色彩对比：正文 ink/paper 对比度 ≥ 7:1；游戏状态色不单靠颜色传达（附箭头/文字）
- 键盘可完整游玩：输入 → 回车提交 → Tab 到 New Game

---

## 第三部分：Todolist

### Phase 0 — 项目初始化
- [ ] 创建 GitHub 仓库 `tradleunlimited`，初始化 Astro 项目（pnpm + TypeScript）
- [ ] 安装依赖：`@astrojs/preact`、`@astrojs/sitemap`、fontsource 三字体包
- [ ] 连接 Cloudflare Pages 自动部署，绑定 tradleunlimited.com 域名 + HTTPS
- [ ] 建立全局设计 Token（`src/styles/tokens.css`，按 2.2 节）
- [ ] Fork `alexandersimoes/tradle`，验证两件事：treemap 数据形态（本地图片 or OEC 热链）、每日答案种子逻辑是否可推算

### Phase 1 — 设计资产
- [ ] 制作 SVG #1 Logo（横版 + favicon），确定色块排列
- [ ] 制作 SVG #2 Hero 背景纹理
- [ ] 制作 SVG #3–#6 四张 How-to-Play 步骤插图
- [ ] 制作 SVG #7 treemap 解剖图、#8 世界分区 Tips 图
- [ ] 制作 SVG #9 章节分隔条（组件化复用）
- [ ] 全部 SVG 过一遍统一约束检查（七色限定、2px 描边、alt 文案）

### Phase 2 — 游戏核心（Preact island）
- [ ] 移植/重写游戏逻辑：国家数据、坐标、距离与方向计算
- [ ] Treemap 渲染方案落地（构建期 D3 生成静态 SVG，按国家打包 JSON）
- [ ] Unlimited 模式：随机出题、6 次猜测、自动补全输入
- [ ] Daily 模式：与官方同步的日期种子出题
- [ ] localStorage 统计：连胜、场次、胜率
- [ ] Emoji 结果分享（复制到剪贴板 + 带站点链接）
- [ ] 猜测反馈动效（2.6 节）+ 键盘操作完整性
- [ ] 游戏卡片固定高度占位，确保 CLS ≈ 0

### Phase 3 — 首页内容与排版
- [ ] 按 1.3 节写入 Meta title / description / OG 标签 / canonical
- [ ] 首屏结构：顶栏 + H1 + 副标题 + 信任行 + 游戏卡片 + 滚动提示
- [ ] 撰写 H2-1 至 H2-8 全部英文正文（1,700–1,900 词，段落 ≤3 句）
- [ ] 关键词密度自查：统计 "Tradle Unlimited" 出现 20–28 次，密度落在 1–3%
- [ ] 排版实现：H2 色块编号、交替底色、对比表、`<details>` FAQ、Callout 样式
- [ ] 插入全部 SVG 配图并核对 alt 文案
- [ ] 三份 Schema JSON-LD：WebApplication + FAQPage + HowTo
- [ ] 页底署名行 + Last updated + MIT 署名与官方 Tradle 链接声明
- [ ] 内链按 1.6 节布置（目标页未建的先占位为锚点或暂缓）

### Phase 4 — 站点基础页
- [ ] `/how-to-play/`、`/what-is-tradle/` 两个支撑内容页
- [ ] About / Privacy Policy / Contact / 404 页
- [ ] robots.txt + sitemap 自动生成 + RSS 占位

### Phase 5 — 验收与上线
- [ ] Lighthouse 四项 ≥ 95（移动端 + 桌面端）
- [ ] 1366×768 与 390×844 首屏完整性检查（游戏卡片不被截断）
- [ ] 跨浏览器抽查（Chrome / Safari / Firefox / 移动端 Chrome）
- [ ] `prefers-reduced-motion` 与键盘可玩性验证
- [ ] Google Search Console + Bing Webmaster 提交 sitemap
- [ ] Rich Results Test 验证三份 Schema
- [ ] 上线后基准记录：收录状态、首批关键词排名截图

### Phase 6 — 后续（本文档范围外，见总体规划）
- [ ] `/answer/` 每日答案页 + GitHub Actions 日更管道
- [ ] `/tips/`、`/daily/` 独立页
- [ ] AdSense 申请前预检（adsense-site-auditor）

---

## 附录：风险与待验证项

1. **Treemap 数据形态**（Phase 0 最后一项）——若官方 repo 热链 OEC 图片，必须走自渲染 SVG 路线，工期 +2 天
2. **答案种子一致性**——若官方已改种子逻辑，Daily 模式改为"我们自己的每日一题"，不影响 Unlimited 主线
3. **关键词密度**——写完后实测，若超 3% 优先把 FAQ 里的完整词组替换为代词
4. **字体授权**——Fraunces / Instrument Sans / IBM Plex Mono 均为 OFL 开源授权，可自托管，无风险
