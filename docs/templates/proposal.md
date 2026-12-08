---
title: 模板 · 规则与方案变更提案
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 尚未采纳的机制变更、替代选项比较与拍板方案的统一结构模板（kind: proposal）。
recent_change: 初始化 Bloodletting 变更提案统一结构模板，固化问题、方案对比、影响与拍板清单。
---

# 模板 · 规则与方案变更提案（`kind: proposal`）

用于 `docs/proposals/<主题>/`。未采纳方案写提案区，通过后落实到权威工作区并更新提案状态。

```markdown
---
title: 提案 · <主题>
kind: proposal
subtype: rule-proposal
status: 待拍板
review: 待审阅
updated: YYYY-MM-DD
summary: 一句话概括拟解决的问题与核心推荐方案。
recent_change: 100字以内概括本次新建或修订。
change_record: docs/development/tasks/T-XXX-主题/records/YYYY-MM-DD-记录.md
---

# 提案 · <主题>

## 问题与现状

说明现行规则或设计中的具体缺口、矛盾及触发场景。

## 候选方案与取舍

给出 2–3 套可比较方案，明确推荐项、收益与代价。

## 影响范围

列出采纳后需要同步更新的权威规则、内容、UI 或工程文件。

## 待用户拍板清单

用简洁可逐项勾决的表格列出等待用户决定的具体条款。
```
