---
title: 内容设计库 · 分区入口
kind: index
subtype: section
status: 生效
review: 待审阅
updated: 2026-12-20
summary: 首批内容与退潮时分的入口，含器物说明、两字词条、逐件判读和试玩查验。
recent_change: 器物说明入口改为第二版，直达 56 件读稿、26 个词条、写法与显示检查。
change_record: docs/development/tasks/T-075-item-wording/records/2026-12-20-plain-language.md
---

# 内容设计库（`workspaces/gameplay-content/content/`）

## 退潮时分 · 当前工作稿

| 入口 | 内容 |
| --- | --- |
| [56 件效果连读 · 第二版](../../../docs/development/tasks/T-075-item-wording/records/2026-12-20-plain-language.md) | [撰写规范](wiki/04-item-wording.md)、[26 个两字词条](lexicon/03-ebb-tide.md)、[试摆查词条](../../../docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html)、[按编号查验](../../../docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/index.html)与[有声版](../../audiovisual-interaction/ui/audio/ebb-tide.html)。第 04 卷与本批卡面均待审阅 |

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
