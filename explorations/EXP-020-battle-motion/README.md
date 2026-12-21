---
title: 战斗演出和动画调整 · 第一幕对照
kind: proposal
subtype: exploration
status: 探索中
review: 待审阅
updated: 2026-12-21
summary: 围绕战斗演出和动画调整，在第一幕 r1 独立副本比较修改前后的实际体验。
recent_change: 划定探索范围与对照方式，具体方案尚待验证。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-21-three-studies.md
---

# EXP-020 战斗演出和动画调整

## 目标与核心假设

[T-083 任务范围](../../docs/development/tasks/T-083-battle-motion/task.md)。建议先从这一组画面判断改动效果。先用首战同一组点击对齐出手、命中与受击，比较单次出手和连续触发，再看交接帧。

## 已知结论与未决问题

已确定以第一幕 r1 为底稿，未选定具体实现。只消费既有事件，保持战斗时钟、点击窗口、血流轨迹和音频触发不变。转镜从当局终态接到战利品输入恢复，和 T-082 共享首尾帧。

## 退出与采纳条件

给出可重播的原速和减弱动效对照，标注事件时点、遮挡和帧耗。原版战报 4 战 153 条事件一致，满炉点击、出血口与预警保持可见。提交同条件对照与局限，经用户确认后由总控协调接入。
