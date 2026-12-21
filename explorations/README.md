---
title: 探索方向入口
kind: index
subtype: section
status: 生效
review: 待审阅
updated: 2026-12-21
summary: 独立探索及关联任务入口，含游戏核心设计研究与第一幕视觉对照。
recent_change: 登记 T-084 与 EXP-021，先由独立对话讨论研究目标和判断依据。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-21-core-design.md
---

# 探索方向入口（`explorations/`）

## 目录职责

本目录用于隔离存放未承诺采纳的独立探索与核心玩法打磨方向；新探索须复制[独立探索模板](../docs/templates/exploration.md)建立 `explorations/EXP-编号-主题/README.md`。探索结论须经用户明确确认并由正式任务落实后，方可进入主工作区。

## 现存探索目录

| 方向 | 状态与定位 | 关联生产落点 |
| --- | --- | --- |
| [EXP-021 · 游戏核心设计长期探索](EXP-021-core-design/README.md) | 以 T-080 研究为起点，先讨论目标 | [T-084](../docs/development/tasks/T-084-core-design/task.md) |
| [EXP-018 · 游戏字体统一](EXP-018-game-type/README.md) | 第一幕 r1 独立对照 | [T-081](../docs/development/tasks/T-081-game-type/task.md) |
| [EXP-019 · 战外场景调整](EXP-019-outside-scenes/README.md) | 第一幕 r1 独立对照 | [T-082](../docs/development/tasks/T-082-outside-scenes/task.md) |
| [EXP-020 · 战斗演出和动画调整](EXP-020-battle-motion/README.md) | 第一幕 r1 独立对照 | [T-083](../docs/development/tasks/T-083-battle-motion/task.md) |
| [EXP-016 · 血流 3D](EXP-016-flow-3d/README.md) | 现有双瓶构图中的立体感、入瓶冲击和遮挡 | [T-078](../docs/development/tasks/T-078-flow-3d/task.md) |
| [EXP-017 · 器物像素与 2D](EXP-017-item-pixels/README.md) | 骨白木刻器物的轮廓与像素密度 | [T-079](../docs/development/tasks/T-079-item-pixels/task.md) |
| [EXP-001 · 核心玩法概念深度打磨（分层透镜底座）](EXP-001-core-gameplay-refinement/README.md) | 探索中：面向 Bloodletting 已有核心玩法概念的系统化打磨框架（固定概念底座 × `R1–R6` 打磨透镜 × 演进防回退台账） | 概念定型并经用户拍板后，经首个正式任务落入 [玩法与内容工作区](../workspaces/gameplay-content/README.md) |

## 跨区关联

- 共享玩法调研参考库（只读引用）：[玩法调研参考库只读引用指南](../docs/research/gameplay-library-ref.md)
- 隔离与采纳边界见[文档职责合同](../docs/governance/document-contract.md)与[工作区日常流程](../docs/governance/workspace-workflow.md)。
- 服务明确验证任务的短期原型见[短期原型总览](../prototypes/README.md)。
