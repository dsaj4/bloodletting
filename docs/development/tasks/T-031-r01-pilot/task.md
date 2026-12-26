---
id: T-031
title: R01 原生代码实时渲染首期与用量实测
kind: record
subtype: task
status: 已完成
review: 不适用
owner: Codex
updated: 2026-12-12
stage: 单路线交付与预算实测完成
summary: R01 两批四件已交付复验，路线耗时约 91 分钟，记录分项 token 及追加五条同规模路线的预算情景。
recent_change: 完成四份归档、两份总控交接、统一试玩入口和用量分析，未扩大到其他路线。
change_record: docs/development/tasks/T-031-r01-pilot/records/budget.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与本地冻结清单
branch: codex/first-playable
---

# T-031 单路线预算试跑

## 目标与范围

用户通过多路线方案，首期仅一条路线估计预算与 token。统筹选择排首位的 R01。新建一个独立总控对话，按[并行规格](../../../../workspaces/engineering-tools/parallel/README.md)派发四个独立创作者。暂停 R02 至 R06。不采纳或集成。

## 输入与依赖

[受控组 B01](B01.json) 与 [自由组 B02](B02.json)。两组均为独立实机作品，硬件为本机 RTX 5060 Laptop 8 GB。每件上限 75 分钟，交付 512 MB。第一波三席，第二波一席。GPU 重负载串行，超时收现状，不另开重试。冲突由本对话统一回复。示例敌阵、预警和同帧口径只适用于试验。

## 完成条件与进度

- [x] 冻结并核对来源，独立路线对话派单。
- [x] 四件分别结案，复验与归档，保留缺陷与失败。
- [x] 记录各层用量、工时、磁盘和局限，按实测估算后续预算。

## 过程记录

- [首期预算与实测](records/budget.md) · [分项快照](records/usage.json) · [四件实机预览](records/R01.png)。统筹按文件清单恢复到 D:/BloodlettingRuns/R01-Play。四件的素材、验证与说明随源件交付，未自动采纳。

- [E03 时间勘误与交接说明](records/2026-12-12-E03.md)适用于两批，新的预警应在第 11.5 秒开始。

- 2026-12-12 14:07 上海时间开始。取本次确认消息前最后一笔用量作统筹起点，只统计对应会话的 token_count 数值，不复制对话。账户额度仅作观察，不能证明单件计费。
- 14:09 冻结 B01 与 B02，独立总控接手。14:10–14:11 首波三名创作者分开启动。核验任务包每份只含所需输入，未复制游戏资产。[计量脚本](meter.mjs)只输出按角色汇总的数字与时间。
