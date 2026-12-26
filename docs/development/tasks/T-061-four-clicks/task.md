---
id: T-061
title: 三件合炉只按四次，什么时候值得换阵
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-15
stage: 实图比较、单格试算和两段离线演练完成，待审阅
summary: 检验宽瓶三件合炉在工坊与巨坝分路的实际代价，追到战前重摆、后续加固和首领战。
recent_change: 复查巨坝停手、过关消耗和营地决策，交付真实时间双击与可复算的对照。
change_record: explorations/EXP-009-content-generation/research/four-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与当前第一幕原型、EXP-009 工作副本
branch: codex/first-playable
---

# T-061 三件合炉只按四次，什么时候值得换阵

## 目标与范围

承接[同一面盾](../../../../explorations/EXP-009-content-generation/timing.md)。给同一套初始器物两条路，检验玩家能否用可见信息预测改阵的收益、能否用少一次操作或换时机替代。仅写 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md)、本页与[任务总入口](../../README.md)。不改原型、正式规则或内容，不派工、提交或推送。

## 输入与依赖

[地图与奖励](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[战前信息](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)、[路线实现](../../../../prototypes/first-playable/src/run.js)、[敌方配置](../../../../prototypes/first-playable/src/cards.js)、[战斗实现](../../../../prototypes/first-playable/src/engine.js)、[上轮结果](../../../../explorations/EXP-009-content-generation/research/timing-results.md)与[已知的简便摆法](../../../../explorations/EXP-009-content-generation/habit.md)。

## 完成条件与进度

- [x] 固定分岔前能看见的信息、目标、初查与复查编号。
- [x] 在实图逐局比较两路选择、重摆、停手和战后代价。保留途中失败。
- [x] 复查关键结论与廉价替代，分开尝试、采纳与验证。
- [x] 交付可复查案例、下一轮委托，核对页面、记录和仓库检查。

## 过程记录

- 2026-12-15 检查基准、既有工作树、两处入口及文档模板，确认 5B 后可选 6B 或 6C，接 7A 再进 8A。原型及既有探索均按工作副本试验。
- 2026-12-15 [事前登记](../../../../explorations/EXP-009-content-generation/research/four-plan.md)与[追加条件](../../../../explorations/EXP-009-content-generation/research/four-followup.md)分别保留。初查 128、复查 384、保留 256。后两批只运行各自指定对照，详见[实图结果](../../../../explorations/EXP-009-content-generation/research/four-results.md)。
- 2026-12-15 完成[第二击演练](../../../../explorations/EXP-009-content-generation/prototypes/four.html)和[给 Agent 的任务](../../../../explorations/EXP-009-content-generation/four.md)。无执行阻塞。单格移动只作用于试算，建议保留原巨坝。无真人数据或正式采纳。

### 逐文件范围与实际检查

| 文件 | 修改内容与影响 | 实际检查 |
| --- | --- | --- |
| [research/four-plan.md](../../../../explorations/EXP-009-content-generation/research/four-plan.md) | 固定比较目标、时点、编号和反例 | 核对事前 SHA-256 |
| [research/four-followup.md](../../../../explorations/EXP-009-content-generation/research/four-followup.md) | 记录筛选后要复查的条件 | 区分 128 局初查与后两批 |
| [research/four-references.md](../../../../explorations/EXP-009-content-generation/research/four-references.md) | 同类游戏讨论与地图信息 | 核对三处玩家讨论和界面源码 |
| [research/four-results.md](../../../../explorations/EXP-009-content-generation/research/four-results.md) | 逐局、收益、阵型试算与复现步骤 | 核对三批输出、实际报价和相邻模拟步 |
| [four.md](../../../../explorations/EXP-009-content-generation/four.md) | 建议、退出条件与下一项委托 | 核对三项目标及结论的适用范围 |
| [prototypes/four.cjs](../../../../explorations/EXP-009-content-generation/prototypes/four.cjs) | 共用实图路线与统计 | 初查 128 和复查 384 局分别比较 15 种打法和两种营地安排 |
| [prototypes/four-turn.cjs](../../../../explorations/EXP-009-content-generation/prototypes/four-turn.cjs) | 停手、重摆与蓄水时点 | 两批 8 L 对照核对结束时刻与余血变化 |
| [prototypes/four-prize.cjs](../../../../explorations/EXP-009-content-generation/prototypes/four-prize.cjs) | 实际战利品与不同插法 | 初查按真实报价筛查 12 件物品 |
| [prototypes/four-step.cjs](../../../../explorations/EXP-009-content-generation/prototypes/four-step.cjs) | 隔离试算巨坝单格移动 | 18 个位置合法，13 个保留联动并完成初查 |
| [prototypes/four-check.cjs](../../../../explorations/EXP-009-content-generation/prototypes/four-check.cjs) | 营地、重摆、奖励与变体检查 | 复查批 compare、items、check 三种模式均跑完 |
| [prototypes/four-camp.cjs](../../../../explorations/EXP-009-content-generation/prototypes/four-camp.cjs) | 营地动作与第二击时点 | 复查 384 局、保留 256 局，另列同份报价与低血改阵 |
| [prototypes/four-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/four-cases.cjs) | 复算页面数据与临界步 | 两局 29 个时点，第三局六份首领入口和两相邻步 |
| [prototypes/four-data.js](../../../../explorations/EXP-009-content-generation/prototypes/four-data.js) | 离线战报与局面 | 与生成器重算内容一致 |
| [prototypes/four.html](../../../../explorations/EXP-009-content-generation/prototypes/four.html) | 离线页与界面布局 | Edge 三种宽度加载和切换检查 |
| [prototypes/four-ui.js](../../../../explorations/EXP-009-content-generation/prototypes/four-ui.js) | 单击时点、营地与真实时间战斗 | Edge 两次出手、交叉回放、重选和时间滑杆通过 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 第十八轮入口与摘要 | 核对跳转和文档元数据 |
| [任务总入口](../../README.md) | 增加 T-061 入口，保留并行改动 | 核对顺序、跳转与共享文件差异 |
| [本页](task.md) | 维护范围和复查记录 | 核对编号唯一及任务模板 |

### 总体核对

`npm run map` 按 record、proposal、index 查到 8 份相关文档。`node --check` 覆盖本轮 9 个脚本与数据文件。18 个路径未见行尾空白与冲突标记，共享入口通过 `git diff --check`。`npm run check` 文档、链接、美术及 33 项测试通过。Edge 在 1280、390、320 像素三种宽度通过。自动输入只验演练功能，没有真人反应记录。

事前登记 SHA-256 为 `6DAEE9E0E875F0CF9D68945F80B902C12EF77E59C3EDC8BECB54E3685F2B1001`。巨坝单格试算未找到迫使换阵的有效例子，部分移位推迟了第一面敌盾，故不建议替换原配置。本轮未改第一幕原型或正式规则，未提交、合并、推送。
