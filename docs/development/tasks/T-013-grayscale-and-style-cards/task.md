---
id: T-013
title: 战前灰阶构图与美术风格卡归档
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 构图和风格候选交付
summary: 交付三张可比较的战前灰阶稿，将 16 张探索成图和 1 张本地探针归入 10 张可独立选择的主风格卡。
recent_change: 迁入美术工作区的新目录并同步历史路径，保留原任务、图片及其来源关系。
baseline: ff032bd
branch: main
change_record: docs/development/tasks/T-014-art-workspace-and-agent-workflow/task.md
---

# T-013 战前灰阶构图与美术风格卡归档

## 目标与范围

按本地路线制作三张战前整备构图稿。盘点仓库既有探索成图，按绘制语言合并同风格变体，形成一图一主卡的审阅入口。产物归视听与交互工作区，用户下一轮从卡中选方向进入同构图比较。

## 输入与依赖

- [规则 07](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)、[T-007 整备稿](../T-007-bottle-inventory-ui/task.md)和 [T-012 本地风格方案](../T-012-pixel-art-pipeline-evaluation/task.md)。
- 美术资产覆盖 [T-004](../T-004-four-art-directions/task.md)、[T-006](../T-006-pixel-reference-studies/task.md)、[T-007](../T-007-bottle-inventory-ui/task.md)、[T-008](../T-008-pinterest-pixel-concepts/task.md)、[T-010](../T-010-single-vessel-style-trial/task.md)，以及一张仓库中的铜版探针。

## 完成条件与进度

- [x] 三张同状态灰阶构图在本地 Blender 渲染，交付三张 16:9 PNG 和一个可编辑工程。
- [x] 逐图读取历次效果图，核对 16 张成图和 1 张探针的唯一主归属。
- [x] 每张风格卡有代表图、可描述的造型与材质、变体及下一轮待验点。
- [x] 外部 Pinterest 参考保留来源，仅作为相关风格卡的参考输入，方便与项目成图区分。

## 过程记录

- [灰阶构图与 Blender 工程](../../../../workspaces/audiovisual-interaction/art/archive/t013-composition/README.md)。统一使用 Blender 4.5.5 本地渲染，三稿均为 1600 × 900 的单色 RGB。
- [风格卡目录和总览](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)。同一绘制方法的表现归在同一卡，初次归类以链接引用原件，后经 T-014 迁入各卡目录。铜版探针的归类依据为画面本身，来源状态仍标在卡上。
- 逐图目检确认 5×5 己方网格、横向双格落位、未被器物遮挡的侧向流路和预留中轴。Blender 工程回读确认三场景及各自五个编辑分组。自动计数确认 17 张主归属图与 11 张外部参考各引用一次，图像均可解码。`npm run check` 的 23 项测试通过。
