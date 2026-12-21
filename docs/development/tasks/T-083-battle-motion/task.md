---
id: T-083
title: 战斗演出和动画调整
kind: record
subtype: task
status: 待开始
review: 不适用
owner: 战斗演出和动画调整专项对话
updated: 2026-12-21
stage: 总控已登记，待专项接手
summary: 以第一幕集中试玩 r1 为对照，专项处理战斗演出和动画调整。
recent_change: 固定首轮输入与交接范围，保留现行玩法和已部署版本。
baseline: act1-20261221-r1 · 87cae61 · 有声 1d76ce4dde04af8f
branch: codex/battle-motion
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-21-three-studies.md
---

# T-083 战斗演出和动画调整

## 目标与范围

负责从进入战桌到交回战外界面的动画，包括入场、出手、命中、受击、胜负及碎瓶转镜。只消费既有事件，保持战斗时钟、点击窗口、血流轨迹和音频触发不变。转镜从当局终态接到战利品输入恢复，和 T-082 共享首尾帧。

仅写本工作树 `docs/development/tasks/T-083-battle-motion/` 与[独立探索 EXP-020](../../../../explorations/EXP-020-battle-motion/README.md)，样机与复测证据留在探索目录，临时输出用本树 `.tmp/`。公共索引、共享构建与上线交给总控。

## 输入与依赖

[共同底版、还原步骤和分工](../T-076-demo-coordination/records/2026-12-21-three-studies.md)。以下是压缩包内的定位线索。检查 `2026-12-18-ebb-tide-items/effects/score.js`、`flight.js`、`impact.js`、`2026-12-18-pack/elite.js` 与 `EXP-011-scenes/loot/fracture.js`。

## 完成条件与进度

- [ ] 接手前核对本树提交、已有修改与暂存区，通知 T-076，记录时间、范围和实际输入。
- [ ] 建议先做一组对照。先用首战同一组点击对齐出手、命中与受击，比较单次出手和连续触发，再看交接帧。
- [ ] 给出可重播的原速和减弱动效对照，标注事件时点、遮挡和帧耗。原版战报 4 战 153 条事件一致，满炉点击、出血口与预警保持可见。
- [ ] 整理源件、可复测入口和待决定项，检查差异并仅本地提交本任务。

## 过程记录

2026-12-21 总控直接登记。后续进度在本专项独立分支维护。
