---
title: T-083 血液凝物与战利品交接登记
kind: record
subtype: ticket
status: 已登记
review: 不适用
updated: 2026-12-22
summary: 登记战斗演出专项补报，核对 r1 至 r3 的倾覆、末击和战利品交接差异。
recent_change: 保留物理倾覆与残骸，独立试做血液凝物和少量仪式桌纹，标明后续合版复测点。
change_record: docs/development/tasks/T-076-demo-coordination/task.md
---

# T-083 血液凝物与战利品交接登记

## 背景与固定输入

2026-12-22 10:00，T-076 收到 T-083 范围补报。按专项转述，用户选定血液凝物与少量仪式桌纹，保留物理倾覆、残骸和战利品首尾交接。沿用[原分工](2026-12-21-three-studies.md)。本次仅登记，不变更[线上 r3](2026-12-21-act1-r3.md)或[快速审阅版](../../T-085-review-switch/task.md)。

## 执行过程与登记明细

专项从独立工作树 7fdf 的 `codex/battle-motion` 提交 `7d7546c` 开始，仅写 T-083 与 EXP-020，重建专项 play.html，临时输出限本树 .tmp。总控从 `e39d02e` 直接承接登记，只写本记录与总控任务页。无共享文件交叉写入。

## 实际结果与证据

总控只读核对本机三份有声单页，各自与构建摘要一致。r1 为 `1d76ce4dde04af8f`，r2 为 `def20e25cea007e5`，r3 为 `c04309234be316fc`。三版外层 finished、Fall 至 Loot 之前的代码与 cross 函数一致。合版需保留两处后续改动。

- [r2 末击与碎瓶](../../../../../prototypes/first-act/release-20261221-r2/build.py)共用绘制时序，保留末击、初裂声与首帧衔接。
- [r3 战利品](../../../../../prototypes/first-act/release-20261221-r3/build.py)按旧器物的新轮廓计算水线，工坊也调用 Loot.pad。保留字体和 73 件器物接入，按差异集成，避免用 r1 整页覆盖。

## 局限与下一步

专项计划复测回放、原版事件与工作区检查。本次未验收新演出。后续在组合版对照普通战和精英战的末击、倾覆、凝物、残骸与首个可点击画面，检查跳过、减弱动效、选取和领取仅一次。核对首领胜利与失败仍进入结局。若采纳，复测审阅入口 `#break`、`#loot`、`#eliteLoot` 和 `#bonus`。
