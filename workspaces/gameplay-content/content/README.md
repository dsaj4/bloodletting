---
title: 内容设计库 · 分区入口
kind: index
subtype: section
status: 生效
review: 待审阅
updated: 2026-12-21
summary: 首批内容与退潮时分的器物、投放和正式说明基准。第 04 卷、29 个两字词条和 56 件效果说明已采纳。
recent_change: 登记 T-075 第三版文案正式采纳，关联写作规范、批次词条、逐件读稿及确认版本。
change_record: docs/development/tasks/T-075-item-wording/records/2026-12-21-adoption.md
---

# 内容设计库（`workspaces/gameplay-content/content/`）

## 退潮时分 · 器物说明与内容设计

| 入口 | 内容 |
| --- | --- |
| [56 件效果连读 · 第三版](../../../docs/development/tasks/T-075-item-wording/records/2026-12-21-mechanics.md) | [撰写规范](wiki/04-item-wording.md)、[29 个两字词条](lexicon/03-ebb-tide.md)、[试摆查词条](../../../docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html)、[按编号查验](../../../docs/development/tasks/T-066-scene-art/records/2026-12-18-ebb-tide-items/index.html)与[有声版](../../audiovisual-interaction/ui/audio/ebb-tide.html)。[第三版文案已采纳](../../../docs/development/tasks/T-075-item-wording/records/2026-12-21-adoption.md)，第 04 卷用于后续器物说明。玩法、平衡与投放另审 |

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
