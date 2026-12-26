---
id: T-014
title: 美术工作区标准化与本地生图协作
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 整理与规范交付
summary: 建立单张灰度底稿和独立风格卡目录，迁移已有图像，为五种本地生图模式定义协作与预检。
recent_change: 完成灰度稿与 10 张卡重组、迁移与获准清理，并提供生图协作规格和本地任务单预检。
baseline: ff032bd
branch: main
change_record: docs/development/tasks/T-014-art-workspace-and-agent-workflow/records/2026-12-09-migration.md
---

# T-014 美术工作区标准化与本地生图协作

## 目标与范围

把视听与交互工作区的美术探索整理成一份灰度基准与多张可独立维护的风格卡。将相关成图、历史探针和参考图迁入对应卡，保留来源和唯一主归属。定义风格探索 Agent 与生图 Agent 的本地交接，后续由用户挑选同构图比较的风格候选。

## 输入与依赖

- [T-012 本地风格方案](../T-012-pixel-art-pipeline-evaluation/task.md)和 [T-013 灰阶构图与归类](../T-013-grayscale-and-style-cards/task.md)。
- [规则 07 战斗信息与交互契约](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)与既有 T-004、T-006、T-007、T-008、T-010 的概念探索素材。

## 完成条件与进度

- [x] [美术入口](../../../../workspaces/audiovisual-interaction/art/README.md)链接唯一的[当前灰度基准](../../../../workspaces/audiovisual-interaction/art/composition/README.md)及历史构图。
- [x] [10 张风格卡](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)各有可审阅卡面、可调用提示词、素材角色与来源清单。
- [x] 16 张成图、11 张外部参考和 2 张历史探针归入对应卡。仅删除用户确认的 1 张探针。
- [x] [协作规格](../../../../workspaces/audiovisual-interaction/art/agent-workflow.md)覆盖文本起稿、同构图比较、定向探索、同风格变体和遮罩编辑，配套本地预检。

## 过程记录

- [迁移映射、删除与检查记录](records/2026-12-09-migration.md)。
- 候选卡待用户审阅。选定后，再进入下一轮同构图比较。
