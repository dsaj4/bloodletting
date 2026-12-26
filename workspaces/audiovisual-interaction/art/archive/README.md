---
title: 美术历史归档与替代关系
kind: index
subtype: section
status: 已归档
review: 不适用
summary: 列明历史工作流、原位归档的风格卡和审图、旧 UI 与缺件，解释可查范围及替代入口。
recent_change: 建立可追溯的原位归档表并区分有效限定输入、视觉参考与过时方案。
updated: 2026-12-15
change_record: docs/development/tasks/T-060-art-baseline/records/2026-12-15-art.md
---

# 美术历史归档

## 目录职责

[返回现行基准](../baseline.md) · [原位归档清单](manifest.json) · [改稿入口](../agent-workflow.md)

早期原型和生图回执按文件路径和摘要引用旧图。清单列出的文档保留原路径与当时的审阅记录，从默认地图与 Wiki 移出。可用 `npm run map -- --archived` 追溯。原文中的“首选”“当前”按其记录日期和当轮用途理解。

| 历史材料 | 当时的用途 | 今天查哪里 |
| --- | --- | --- |
| [十张风格卡](../style-cards/README.md)及原始 runs | S01、S06、S08 是战前风格比较的三张首选 | [战中用色、画法](../baseline.md) |
| [首轮三风格](../../reviews/2026-12-10-three-style-compare.md) · [S01 设计板](../../reviews/2026-12-11-s01-core-plates.md) · [模型试画](../../reviews/2026-12-11-ai-style-studies/README.md) | 早期笔触与材质实验 | [现行整桌与器物](../combat-atlas/index.html) |
| [十风格比较](../../reviews/2026-12-11-full-style-comparison/README.md) · [三版场景](../../reviews/2026-12-11-preferred-style-full-scenes/README.md) · [纯文字版](../../reviews/2026-12-11-preferred-text-scenes/README.md) | 比较构图控制与模型偏差 | [已确认的实体与效果分工](../combat-rendering.md) |
| [首批出图简报](../../ui/core-scene-visual-breakdown.md) · [三种读图方案](../../../../explorations/EXP-006-ui-directions/README.md) | 第一版制作拆解及未采纳的药师窗、刻时机、环颚 | [信息与交互约束](../../../gameplay-content/rules/07-combat-information-and-interaction-contract.md) |
| [B03-10 所在批次](../../../../docs/development/tasks/T-032-parallel-dispatch/overview.png) · [后续二十稿](../../../../docs/development/tasks/T-034-astra63-retry/overview.png) | 只取侧视的空间启发，旧布局与材质不沿用 | [立体装配](../combat-atlas/plates/depth.png) |
| [本地生图旧流程](style-workflow.md) | 复现五种任务单 | [对象查询与改稿](../agent-workflow.md) |
| [T-013 缺件说明](t013-composition/README.md) | 原索引、两张旧图和多场景工程缺失 | 当作缺件登记，不能用现有单场景工程代替 |

## 跨区关联

[战前灰度母版](../composition/README.md)在原有比较范围内仍有效。[实机研究](../reference-cards/README.md)与[灰度还原](../../../../explorations/EXP-007-ui-wireframes/README.md)仍可按题查阅。旧版 2D 心脏、全立体特效、杯口符咒及三秒开场草案只保留在[设计沿革](../../../../explorations/EXP-008-ritual-table/README.md)中。
