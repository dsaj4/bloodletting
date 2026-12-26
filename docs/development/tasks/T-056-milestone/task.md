---
id: T-056
title: 还没看见下一幕，为什么会改选心脏或瓶身
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 事前选择、四种候选搭配、简易打法及离线试选完成，设计判断待审阅
summary: 在两批通关状态上预判幕间选择，复查情报、工坊、圣物与固定打法，另用 128 个新开局跑两战及交易。
recent_change: 接入幕间试选，复查旧盾和第六秒出手，区分多留心血、能买得起与提前改选。
change_record: explorations/EXP-009-content-generation/research/milestone-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与当前第一幕原型、EXP-009 工作副本
branch: codex/first-playable
---

# T-056 还没看见下一幕，为什么会改选心脏或瓶身

## 目标与范围

承接[上一轮的幕间委托](../../../../explorations/EXP-009-content-generation/carry.md)。同一套判断依据当前状态，在后续敌人和战果揭晓以前选心脏或瓶身，再核查实际得失。只写 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md)、本任务与[任务入口](../../README.md)。不修改原型、正式规则、已采纳内容，不派工、不提交或推送。

## 输入与依赖

- [地图与情报](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[战外整备](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[首幕节点](../../../../workspaces/gameplay-content/content/locations/first-playable.md)。
- [首幕原型](../../../../prototypes/first-playable/src/run.js)、[通关记录及后续代用边界](../../../../explorations/EXP-009-content-generation/research/carry-results.md)。

## 完成条件与进度

- [x] 核对三款参照的事前判断和项目的情报边界，预先写下预测、计划和反例。
- [x] 从真实结算出发，分开固定选择、根据状态选择与额外可见信息，用相同输入结算。
- [x] 检查免费换盾、进店、回充和其他现有候选，解释何时改变决定有用。
- [x] 留下可先选后看的离线演练、可复查结果和下一步委托，检查文档、脚本与页面。

## 过程记录

- 2026-12-14 已核对分支、基准、已有改动、任务入口、模板、规则与上一轮委托。保留其他方向工作副本。
- 2026-12-14 先写选择与比较标准，锁定首批判断后展开战斗。按首批反例增加保守办法，再锁定复查批。追加换装组合、圣物、工坊、临场判断与出手的检查。从 1424 的败局总结出简易做法，最后用独立的 1473–1600 复查。
- 2026-12-14 完成离线试选、设计判断与复现说明。未写入正式规则、内容库和第一幕原型。暂无真人、正式幕间和完整第二幕结果。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [milestone.md](../../../../explorations/EXP-009-content-generation/milestone.md) | 提出能在结算前说明的选择，给出下一次内容委托 | 核对 97、67、62 的区别及实测边界 |
| [research/milestone-plan.md](../../../../explorations/EXP-009-content-generation/research/milestone-plan.md) | 预先登记经验线索、可见信息与两批编号 | SHA-256 前缀 79746182AABC0198 未变 |
| [research/milestone-references.md](../../../../explorations/EXP-009-content-generation/research/milestone-references.md) | 三款参照、规则和原型情报边界 | 核对四处公开讨论、局内规则和单卡描述差异，未在三款游戏实机复演 |
| [research/milestone-results.md](../../../../explorations/EXP-009-content-generation/research/milestone-results.md) | 实测、对照与命令入口 | 核对脚本输出、成对计数、同胜比分和后续用途 |
| [prototypes/milestone.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone.cjs) | 分开预先选择与揭晓战果 | 先锁定 528、496 份判断再逐对实际结算，摘要一致 |
| [prototypes/milestone-check.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-check.cjs) | 复查收紧的经验条件 | 复查批先生成摘要，调用同一比较函数核对两批记录 |
| [prototypes/milestone-routes.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-routes.cjs) | 临场摆法、假设岔路和其他底座 | 两批各五种计划，逐条核对分路前状态 |
| [prototypes/milestone-supply.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-supply.cjs) | 工坊先后和 75% 总回充 | 两批同奖记录已跑，战前、战间和高回充分列 |
| [prototypes/milestone-pairs.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-pairs.cjs) | 四种心瓶组合与固定慢心 | 两批、两档回充，按同一开局的 12 种顺序汇总 |
| [prototypes/milestone-relic.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-relic.cjs) | 真实购入圣物再换装 | 核查 339 份真实通关状态，逐次检查是否丢失加成 |
| [prototypes/milestone-trace.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-trace.cjs) | 改选归因、时点互换和节奏压力 | 核对两批成对状态，在三份记录上分别换 256 套时点 |
| [prototypes/milestone-timing.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-timing.cjs) | 只挪一锤及第 6 秒等待 | 705 与 706 步断言通过，逐批检查有没有把胜局改输 |
| [prototypes/milestone-repeat.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-repeat.cjs) | 独立复查固定计划和胜后血价交易 | 新 128 个开局、1,536 个顺序，校对控制战报、货架和真实扣血 |
| [prototypes/milestone-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/milestone-cases.cjs) | 离线案例生成与独立校对 | 重新运行并逐字比较一致 |
| [prototypes/milestone-data.js](../../../../explorations/EXP-009-content-generation/prototypes/milestone-data.js) | 预生成 6 组、1,512 条后续记录和时点示例 | 核对关键胜负与对应候选 |
| [prototypes/milestone-ui.js](../../../../explorations/EXP-009-content-generation/prototypes/milestone-ui.js) | 先选、改选、对照与本地导出 | Edge 验证选择与原决定保留、导出内容、切换顺序、四次出手与重置 |
| [prototypes/milestone.html](../../../../explorations/EXP-009-content-generation/prototypes/milestone.html) | 幕间试选页面，引用原型本地图 | Edge 在 1280、390、320 像素宽各遍历 144 组展示，无页面脚本错误和横向溢出 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 加入第十四轮演练与研究入口 | proposal 地图和链接核对通过 |
| [任务入口](../../README.md) | 登记 T-056 | index 地图和 Git 空白检查通过 |
| [本页](task.md) | 记录范围、过程与检查 | 核对编号唯一，record 地图收录 |

`npm run map` 按性质查到七份文档，`node --check` 检查本轮 12 个脚本与数据文件，`npm run check` 通过全部 29 项。工作区检查不执行独立演练，实跑范围见上表。未派工、提交或推送。后续见[宽瓶用途委托](../../../../explorations/EXP-009-content-generation/milestone.md)。
