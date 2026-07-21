# 每日答案详情页蓝图：/tradle-answer/[date]/

> v1.0 ｜ 2026-07-21 ｜ 参考 pinpointanswer.today 详情页实测 ｜ 方案已与用户确认

## 核心决策
- URL：`/tradle-answer/2026-07-21/`（日期制）；H1 展示谜题编号 #N（排期升序索引）
- Title 不含国名（SERP 防剧透）：`Tradle #N Answer & Hints – [Month DD, YYYY]`
- 生成范围：仅 date ≤ 今天(UTC)，约 1,500 页；日更重建自动新增
- 单页 500–700 词，内容以**独有数据**为主（防薄内容），不套 1500 词要求

## 页面结构
1. Hero：H1（#N + 日期）+ 引导语（不含答案）
2. 答案卡：提示阶梯（大洲/首字母/主力出口）+ 遮罩揭示（国名 + treemap 大图 + Play）
3. 前后日导航（← prev · Archive · next →）
4. Full Analysis（数据驱动，每页独有）：
   - H2 Why [Country]? — Top 5 出口表（金额/占比）+ 指纹解读（分支模板：主导占比 ≥50% 资源型 / 25–50% 主导型 / <25% 多元化）
   - H2 How to Solve It — 大洲 + 主导出口的求解路径（分支模板 × 数据填充）
   - H2 [Country] in Tradle History — 第 N 次出现 + 全部历史日期互链（内链网）
   - H2 FAQ（3 问 → FAQPage schema；答案可出现在 FAQ 正文，但不进 title/meta）
5. 底部 CTA：Today's Answer / Archive / Play

## 内链网
- archive 卡片 → 对应详情页（整卡可点）
- today 页揭示区 → 当日详情页（Read full analysis →）
- 详情页 prev/next 互链 + 同国历史互链 + 回 today/archive

## Schema
Article + FAQPage + BreadcrumbList（Home ▸ Archive ▸ 当页）

## 风险预案
GSC 反馈收录质量差时，可对 2024 前年份加 noindex；先全量索引观察。
