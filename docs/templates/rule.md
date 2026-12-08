---
title: 模板 · 玩法系统规则
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 单个游戏系统权威底层硬规则的统一结构模板（kind: rule），兼顾 Agent 单点直读与人类主线连读。
recent_change: 初始化 Bloodletting 玩法系统规则三段统一结构模板，供 check-workspace.mjs 自动核验。
---

# 模板 · 玩法系统规则（`kind: rule`）

用于 `workspaces/gameplay-content/rules/NN-*.md`，按游戏流程顺序编号命名，单处维护常规核心规则。

```markdown
---
title: 核心规则 · NN · <系统名>
kind: rule
subtype: exploration | economy | combat | meta
wiki_line: rules
wiki_order: 10
status: 生效 | 草案
review: 待审阅
updated: YYYY-MM-DD
summary: 一句话概括本系统核心规则与覆盖边界。
recent_change: 100字以内概括本次实质改动。
change_record: docs/development/tasks/T-XXX-主题/records/YYYY-MM-DD-记录.md
---

# 核心规则 · <系统名>

> **规则主线导航**：[规则总纲 GDD](<相对路径>) ｜ ← [上一系统](<相对路径>) ｜ **【本页】** ｜ [下一系统](<相对路径>) →

## 核心职责与边界

- **规则职责**：说明本系统管什么。
- **权威边界**：说明本系统不管什么、具体内容数值引向何处。

## 核心规则正文

### 1. 核心对象与常规操作
### 2. 核心时序与结算结果

## 关联系统与未决项

- 列出确有接口关系的相邻系统规则链接，以及明确待定的边界项。
```
