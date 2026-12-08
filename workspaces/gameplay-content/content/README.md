---
title: 内容设计库 · 分区入口
kind: index
subtype: section
status: 生效
review: 待审阅
updated: 2026-12-08
summary: Bloodletting 内容设计 Wiki 与具体游戏实体（词典、物品、配方、关卡与推演记录）的分区目录入口。
recent_change: 初始化内容设计库分区入口与标准子目录规划约定。
---

# 内容设计库（`workspaces/gameplay-content/content/`）

## 目录职责

本目录存放 Bloodletting 的全部具体游戏内容设计与内容方法论 Wiki。需要时按实体类型建立标准子目录，避免把方法论、实体条目与验证推演混写在同一文件：

| 建议子目录 | 文档性质（`kind` / `subtype`） | 对应模板 |
| --- | --- | --- |
| `wiki/` | `wiki` / `handbook` | [设计 Wiki 模板](../../../docs/templates/wiki.md) |
| `lexicon/` | `content` / `lexicon` | 项目核心词典与概念原典 |
| `items/` | `content` / `item` | [统一物品模板](../../../docs/templates/content-item.md) |
| `recipes/` | `content` / `recipe` | 配方、构筑或组合定义 |
| `locations/` | `content` / `location` | [关卡与场所模板](../../../docs/templates/content-location.md) |
| `rehearsals/` | `record` / `rehearsal` | [过程与验证记录模板](../../../docs/templates/record.md) |

## 当前内容清单

- （暂无具体内容设计文档；后续新增后同步登记于此，并在 YAML 中维护 `wiki_line: content` 与 `wiki_order`）

## 跨区关联

- 上级入口：[玩法与内容工作区](../README.md) ｜ [文档职责合同](../../../docs/governance/document-contract.md)
