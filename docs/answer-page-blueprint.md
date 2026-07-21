# 每日答案页蓝图：/tradle-answer-today/

> v1.0 ｜ 2026-07-21 ｜ 方法论：Backlinko 工具页 + Frontend Design ｜ 参考：pinpointanswer.today 实测截图
> URL 精确匹配核心词：**/tradle-answer-today/**（非 /answer/）

---

## 一、关键词与内容指标

| 项目 | 内容 |
|---|---|
| 核心关键词 | **tradle answer today**（关键词策略群集词） |
| 次级词 | today's tradle answer, tradle hints, tradle answer archive, what is the tradle answer |
| 字数要求 | **≥1,500 可见词** |
| 密度要求 | "tradle answer today" 精确短语 1–3%（1,500 词 → 15–45 次，目标 18–24 次；配合 "today's Tradle answer" 变体分担） |
| Meta title | Tradle Answer Today – Daily Hints & Answer (Updated Daily) |
| Meta desc | Stuck on today's Tradle? Get the Tradle answer today with spoiler-free hints first – continent, first letter, top export – plus a full answer archive. |
| Schema | Article + FAQPage + BreadcrumbList |

**独家资产（全 SERP 没有的）**：① 提示阶梯（大洲→首字母→主力出口，逐级揭示不剧透）；② 每张往期卡片带**迷你 treemap 缩略图**（自产 SVG，竞品没有）；③ 答案与官方排期表同源，含未来日期的可靠性。

## 二、页面结构（参考站映射 → 我们的版本）

```
[顶栏（全站通用，新增 Today's Answer 导航项）]

─── 首屏：答案功能区（对应参考站 Hero + Clues&Answer 卡） ───
H1: Tradle Answer Today — [Month DD, YYYY]
一句话副题（含关键词）
┌─ 今日答案卡（大卡，墨蓝描边+硬阴影） ─────────┐
│  日期徽章(mono) · "Today's Puzzle"           │
│  提示阶梯（三个 <details> 逐级展开）：        │
│   Hint 1 大洲 → Hint 2 首字母 → Hint 3 主力出口│
│  [▓▓▓ Click to reveal the answer ▓▓▓]        │
│   → 展开显示国名 + 迷你 treemap + Play 链接    │
└──────────────────────────────────────────────┘
倒计时条：Next Tradle puzzle unlocks in HH:MM:SS (UTC)
[▶ Play today's puzzle] [♾ Practice Unlimited]

─── 往期答案卡片网格（对应参考站 Recent Answers） ───
H2: Recent Tradle Answers（最近 9 天，3×3）
每卡：日期徽章 + 迷你 treemap 缩略图 + 国名 + 主力出口一行
（往期直接明示答案，不做遮罩——玩家找旧答案就是要直接看）

─── SEO 内容区（≥1,500 词，复用 .seo 排版体系） ───
H2-1 What Is the Tradle Answer Today?（可引用定义块 + 关键词密度主承载）
H2-2 How Our Tradle Hints Work（H3×3：大洲/首字母/出口 阶梯逻辑）
H2-3 When Does the Tradle Answer Change?（UTC 机制、时区说明表）
H2-4 How to Use Hints Without Spoiling the Fun（策略：先猜后看/连胜保护）
H2-5 How We Know the Answer Is Correct（数据来源与官方排期同源，E-E-A-T）
H2-6 More Than Answers: Learn the Patterns（导流 /how-to-play/ 与 /#tips）
H2-7 FAQ（6 问 details：几点更新/时区/答案错了怎么办/archive/是否官方/剧透协议）
H2-8 CTA 带 + 相关页卡片
```

## 三、UI 设计（Trade Atlas 语言的答案卡）

- **今日答案卡**：bg 纸白、2px 墨蓝描边、硬阴影（与游戏卡同族）；日期徽章 mono 金底；提示阶梯用 `<details>`（无 JS 可用），summary 左侧 ▸ 旋转；答案揭示也是 `<details>`——summary 是全宽金色按钮样式，展开后国名 Fraunces 900 大字 + treemap 缩略
- **倒计时**：一行三格 mono 数字（时/分/秒），内联 vanilla script（<20 行，无框架），SSR 先渲染"更新于 UTC 00:00"文本保证无 JS 可读
- **往期卡片**：网格 `repeat(auto-fill,minmax(210px,1fr))`；卡内 treemap 缩略图（SVG 原图缩放，懒加载）+ 日期 mono + 国名 600 + 出口小字；hover 抬起 2px（复用 cards 风格）
- **色彩节奏**：功能区 `--paper`，往期网格 `--paper-deep`，SEO 区延续交替
- 移动端：卡片单列，今日卡提示按钮全宽

## 四、日更机制

- 页面在**构建时**从 daily-schedule.json + countries.json + trade/*.json 计算"今天"（UTC）与最近 9 天
- **GitHub Actions cron（每日 00:05 UTC）→ POST Cloudflare Pages Deploy Hook** 触发重建，全自动日更
- 手动步骤（一次性）：Cloudflare Pages → Settings → Builds → Deploy hooks 新建 hook，把 URL 存入 GitHub 仓库 Secret `CF_DEPLOY_HOOK`
- 排期表覆盖到 2026-12-31；到期前从官方线上 CSV 刷新（脚本已有）

## 五、内链

| 位置 | 目标 | 锚文本 |
|---|---|---|
| 首屏 CTA | / | play today's Tradle puzzle |
| H2-4 | /#tips | Tradle strategy guide |
| H2-6 | /how-to-play/ | how to play Tradle |
| FAQ | /what-is-tradle/ | what is Tradle |
| 顶栏/页脚 | /tradle-answer-today/ | Today's Answer（全站新增） |
| 首页 FAQ | /tradle-answer-today/ | today's Tradle answer and hints |

## 六、验收标准

- 可见词数 ≥1,500；"tradle answer today" 密度 1–3%（实测构建产物）
- 无 JS 时页面完整可用（details 揭示、倒计时降级为静态文案）
- 答案与 daily-schedule 一致（当日与最近 9 天抽查）
- Lighthouse 不低于全站水准；构建 + astro check 通过
