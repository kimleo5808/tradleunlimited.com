# 答案档案页蓝图：/tradle-answer-archive/

> v1.0 ｜ 2026-07-21 ｜ 流程同 answer-page-blueprint.md（Backlinko + Frontend Design）

## 一、关键词与指标

| 项目 | 内容 |
|---|---|
| 核心关键词 | **tradle answers**（承接 all/past/previous tradle answers 词群） |
| 次级词 | tradle answer archive, past tradle answers, previous tradle answers, tradle answer history |
| 字数 | ≥1,500 可见词（档案条目文本天然贡献大量词数，SEO 区仍写满结构） |
| 密度 | "tradle answers" 精确短语 1–3%（目标 18–24 次） |
| Meta title | Tradle Answers Archive – Every Daily Answer Since 2022 |
| Meta desc | Browse every Tradle answer ever – the complete archive since June 2022, with export charts, monthly lists, and stats on the most frequent countries. |
| Schema | Article + FAQPage + BreadcrumbList |

**独家资产**：① 2022-06-14 至今约 1,500 天完整档案（竞品最多几个月）；② 近两月条目带自产 treemap 缩略图；③ 构建期计算的答案统计（最常出现国家 Top 榜、去重国家数）——全网没有的数据内容。

**防剧透红线**：排期表含未来日期，档案严格过滤 `date <= 今天(UTC)`，未来答案绝不输出到 HTML。

## 二、页面结构（功能区在上，SEO 在下）

```
H1: Tradle Answer Archive — Every Answer Since June 2022
副题 + 统计徽章行：N puzzles · M unique countries · since Jun 14, 2022

─── 功能区 ───
[近两个月]：月标题 + 卡片网格（日期徽章 + treemap 缩略 + 国名 + 主力出口）
  ↑ 与答案页 Recent 卡片同款设计语言
[更早年份]：按年 <details> 折叠（2025/2024/2023/2022），展开后按月分组的紧凑行
  每行：日期(mono) + 国名 —— 纯文本，控制页面重量，也回避老年份贸易图差异
CTA 带 → /tradle-answer-today/ 与 /

─── SEO 内容区（.seo 体系） ───
H2-1 What Is This Tradle Answers Archive?（定义块）
H2-2 The Most Frequent Tradle Answers（构建期统计表 Top 10 —— 独家数据）
H2-3 How to Use the Archive to Get Better（模式学习法）
H2-4 Do Tradle Answers Repeat?（重复机制分析，用真实统计说话）
H2-5 Where the Data Comes From（排期同源 + BACI，E-E-A-T）
H2-6 FAQ（6 问）
CTA 带 + 相关页
```

## 三、UI 要点

- 卡片复用答案页 .ans-card-past 设计；紧凑行用两列 mono 日期 + 国名，行高紧凑，月份小标题 mono
- 年份 <details> summary 样式与 FAQ 同族（▸ 旋转），默认折叠；当前年直接展开显示
- 统计徽章行：三枚色块徽章（mono 数字 + 小标签），呼应 Trade Atlas
- 缩略图全部 lazy；老年份纯文本保证 HTML < 500KB
- 内链：答案页 Recent 区补 "View the full archive →"；档案页链回答案页与首页；顶栏不加（避免拥挤），页脚可后续考虑

## 四、日更

与答案页同一构建管道：每日重建自动把昨天条目并入档案，无新增机制。
