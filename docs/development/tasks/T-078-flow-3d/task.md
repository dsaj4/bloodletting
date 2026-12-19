---
id: T-078
title: 血流 3D 效果打磨
kind: record
subtype: task
status: 待开始
review: 不适用
owner: 血流 3D 专项对话
updated: 2026-12-19
stage: 已登记首轮方向，进度由专项工作树维护
summary: 以固定试玩为参照，在独立样机打磨血流立体感、落点和遮挡。
recent_change: 用户选定现有双瓶构图，优先看血流的立体感、入瓶冲击和前后遮挡。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-19-visual-studies.md
baseline: 8caa61a 与 T-076 固定试玩 7bea36b97d487c83
branch: codex/flow-3d
---

# T-078 血流 3D 效果打磨

## 目标与范围

用户选定现有双瓶构图，优先看血流的立体感、入瓶冲击和前后遮挡。打磨运动中的血液，从离开出口到落入容器。器物外形、流路规则和结算时序沿用输入，瓶口几何只作遮挡参考。

在 `codex/flow-3d` 的独立工作树内，只写本任务目录和 [EXP-016](../../../../explorations/EXP-016-flow-3d/README.md)。样机和脚本输出放在该探索的 `prototypes/`，验证材料放 `records/`。总控负责公共索引，不改共享 Demo 或另一专项的文件。

## 输入与依赖

- [共同输入与分工](../T-076-demo-coordination/records/2026-12-19-visual-studies.md)。从固定源件的 `2026-12-18-pack/flow.js`、`liquid.js` 和 `EXP-008-ritual-table/battle-study.js` 核对已有流路。
- 主工作区只读图册 `D:/bloodletting/docs/development/tasks/T-066-scene-art/records/2026-12-18-baseline/README.md`。

## 完成条件与进度

- [ ] 提供可重播的血流样机与同构图原版对照，标明 3D 实现方式。
- [ ] 实看出流、入瓶、停流，核对落点、前后遮挡与流畅度，记录测试环境。
- [ ] 整理源件、验证证据和后续待决定项，仅提交本任务差异并复核本地提交。

## 过程记录

- 2026-12-19 总控直接登记范围。专项接手时在本分支记录通知时间、送达情况、实际输入提交和工作目录。后续结果以专项分支为准。
