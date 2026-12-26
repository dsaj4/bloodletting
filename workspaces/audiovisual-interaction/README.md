---
title: 视听与交互 · 工作区入口
kind: index
subtype: workspace
status: 生效
review: 待审阅
updated: 2026-12-15
summary: 视听与交互入口，先查美术基准和可编辑资产，再按用途查看界面规则、战前构图、参考与归档。
recent_change: 战中设计改从一页基准和按对象查询进入，分离战前同构图与历史出图研究。
change_record: docs/development/tasks/T-060-art-baseline/records/2026-12-15-art.md
---

# 视听与交互（`workspaces/audiovisual-interaction/`）

## 目录职责

本工作区维护 **Bloodletting** 的全部视觉语言、美术生产基准、界面视觉标准、页面交互规格与审稿台账（挂载 `wiki_line: audiovisual`）。原始图像、音频、工程与模型源件保留在 `art/` 与 `ui/` 对应子目录下，与规范文档同区管理。

| 子目录 | 文档性质 | 实际责任 |
| --- | --- | --- |
| `art/` | `wiki` / `spec` (`art`) | 美术风格总纲、资产制作管线与美术源件 |
| `ui/` | `standard` / `spec` (`ui`) | 通用 UI 视觉标准与分页面交互规格（使用[技术规格模板](../../docs/templates/spec.md)） |
| `reviews/` | `record` (`review-board`) | 视觉与界面审稿台账（使用[过程与台账模板](../../docs/templates/record.md)） |

## 导航入口

先读[美术基准](art/baseline.md)，再按对象查源件、约束和验收画面。历史稿只在复查对应阶段时读取。

- [美术工作区](art/README.md) · [改稿方法](art/agent-workflow.md) · [战中与开场图录](art/combat-atlas/index.html)。
- [信息与交互契约](../gameplay-content/rules/07-combat-information-and-interaction-contract.md) · [战前灰度比较](art/composition/README.md)。
- [旧设计归档](art/archive/README.md) · [实机画面参考](art/reference-cards/README.md)。

## 跨区关联

- 调研参考与 Demo 统筹：[调研与参考](../../docs/research/README.md) ｜ [Demo 策划与统筹](../demo-planning/README.md)
- 规范契约：[文档职责合同](../../docs/governance/document-contract.md)
