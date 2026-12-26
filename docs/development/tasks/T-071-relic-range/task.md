---
id: T-071
title: 首批圣物四向照射
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 核心玩法规则架构师
updated: 2026-12-15
stage: 规则与首幕已同步，修订文稿待审阅
summary: 落实首批圣物四向照射并核验水路、原位敌阵、整备与回放。并行工具分发仍受文稿审阅状态约束。
recent_change: 首幕 25 项和新旧 15 场重放通过。全仓 6 项受待审阅输入阻挡，原有已审输入隔离复测通过。
change_record: docs/development/tasks/T-071-relic-range/records/2026-12-15-relic-range.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与 2026-12-15 本地工作副本
branch: codex/first-playable
---

# T-071 首批圣物四向照射

## 目标与范围

用户采纳[五条修订中的②](../../../../explorations/EXP-014-rule-tuning/decision.md)。仅调整洁净圣徽、干涸戒律盘、沉底血祭碑照到的炉及整备预览。用户认为①会增加判断水流的难度，明确不考虑。③④⑤仍未决定。保持导流方式、触发条件、数值上限、经济与敌阵坐标。

本任务负责玩法规则 02、04、05、07、受影响的卡面与联用算例、首幕原型对应行为与检查、T-069 与 EXP-014 决议状态和旧样本兼容，以及本目录。保留原有复摆及旧版战报作为历史证据。

## 输入与依赖

- [T-069](../T-069-rule-tuning/task.md) 的候选与本轮用户决定。规则归 [04](../../../../workspaces/gameplay-content/rules/04-vessel-merging-and-synergy.md)，水位归 [05](../../../../workspaces/gameplay-content/rules/05-water-level-and-submersion-ecology.md)，预览归 [07](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)。
- [内容库](../../../../workspaces/gameplay-content/content/README.md) 含未跟踪的源卡。改前与 [首幕输入清单](../../../../prototypes/first-playable/qa/inputs.json) 逐一核对，原有差异限于内容库入口。

## 完成条件与进度

- [x] 区分用户决定与候选，落实一处范围定义并同步三件圣物。
- [x] 核对原位巨坝、巨潮兽及相关联用算例。
- [x] 整备与交锋使用一致的范围，实测遮挡、去重、明灭和预览。
- [x] 登记逐文件变化、检查结果和未验证项。

## 过程记录

2026-12-15 按批准范围单独立项。详见[逐文件登记和复测](records/2026-12-15-relic-range.md)、[整备局部截图](../../../../prototypes/first-playable/evidence/relic-range.png)和[新战报](../../../../prototypes/first-playable/evidence/relic-range.json)。首幕原型已实现，未改正式游戏工程。

- `npm.cmd run --silent map -- --kind rule` 及 record、proposal 查询可定位新条款、任务与决定。文档、链接、脚本语法、美术工作区和 `git diff --check` 通过。
- `npm.cmd run check` 在当前工作树的 33 项测试中通过 27 项。6 项并行工具测试直接复制现行输入，要求公共来源为“已通过”，首先遇到待审阅的规则 02 即中止。用示例清单中 16 份原输入经 SHA-256 匹配后隔离运行，同一组 6 项全部通过。未修改并行工具、测试门槛或审阅状态来放行。
- 待审阅范围为修订正文。四向照射的采纳决定已记录。琥珀杯旧栏位的基础盾冲突独立保留，不影响按原型口径核对此次范围。新覆盖下的整战平衡和真人可读性尚未验收。
