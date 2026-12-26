---
id: T-059
title: 学会等一行之后，什么时候值得立即出手
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-15
stage: 对照和离线复盘完成，设计建议待审阅，尚无真人记录
summary: 用第一幕实图同库存测试提前开盾、连续行动、营地收益及免费换阵，交付双战对照和 Agent 委托。
recent_change: 完成两批配对与同步输入反例，核查强化、重摆和不同操作成本，交付六局复盘。
change_record: explorations/EXP-009-content-generation/research/timing-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与当前第一幕原型及 EXP-009 工作副本
branch: codex/first-playable
---

# T-059 学会等一行之后，什么时候值得立即出手

## 目标与范围

承接[首击委托](../../../../explorations/EXP-009-content-generation/first-hit.md)。检查已经学会的动作是否随可见局势而变。只写 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md)、本页和[任务入口](../../README.md)。不改规则、正式物品或原型，不派工、提交或推送。

## 输入与依赖

[水位](../../../../workspaces/gameplay-content/rules/05-water-level-and-submersion-ecology.md)、[战斗](../../../../workspaces/gameplay-content/rules/06-realtime-combat-and-cross-bottle-interference.md)、[信息边界](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)、[原型关卡](../../../../prototypes/first-playable/src/run.js)、[原型战斗](../../../../prototypes/first-playable/src/engine.js)、[上轮记录](../../../../explorations/EXP-009-content-generation/research/first-hit-results.md)。

## 完成条件与进度

- [x] 事前固定比较目标、出手前信息、样本和反例。
- [x] 用真实路线核对同一装备和摆法，分开首击、后续操作与重摆的影响。
- [x] 用新开局及提前声明的简单策略复查，追到回充和下一次选择。
- [x] 交付可复现案例、设计判断及给 Agent 的下一步委托，完成检查。

## 过程记录

- 2026-12-15 核对已有工作树、任务编号、项目入口、模板、已通过的规则与当前第一幕战斗实现。既有工作副本未作采纳依据。
- 2026-12-15 [事前登记](../../../../explorations/EXP-009-content-generation/research/timing-plan.md)后先跑双炉。巨坝的避盾反例促成[追加](../../../../explorations/EXP-009-content-generation/research/timing-followup.md)。从初查批筛出刃盾主炉，按原先的编号范围复查，另列后验诊断。
- 2026-12-15 [逐击与整幕结果](../../../../explorations/EXP-009-content-generation/research/timing-results.md)及[设计委托](../../../../explorations/EXP-009-content-generation/timing.md)完成。进入[同一面盾](../../../../explorations/EXP-009-content-generation/prototypes/timing.html)可比较两个首击、后续动作和营地选择。本轮研究与页面已可复查。真人取舍和后续设计均待验证，未作采纳。

### 逐文件范围与实际检查

| 文件 | 修改与影响范围 | 实际检查 |
| --- | --- | --- |
| [research/timing-plan.md](../../../../explorations/EXP-009-content-generation/research/timing-plan.md) | 登记目标、路线和推翻条件 | 核对事前 SHA-256 未变 |
| [research/timing-followup.md](../../../../explorations/EXP-009-content-generation/research/timing-followup.md) | 记录最初双炉结果及追加范围 | 核对初查 61 局与动态避盾 |
| [research/timing-references.md](../../../../explorations/EXP-009-content-generation/research/timing-references.md) | 三款同类游戏的玩家分歧及检查办法 | 核对三处原讨论，限制适用范围 |
| [research/timing-results.md](../../../../explorations/EXP-009-content-generation/research/timing-results.md) | 两批逐击、营地、重摆和复现条件 | 核对脚本输出、案例与例外编号 |
| [timing.md](../../../../explorations/EXP-009-content-generation/timing.md) | 归纳两次行动的设计判断与下一轮委托 | 核对同秒同炉、营地与同库存反例 |
| [prototypes/timing.cjs](../../../../explorations/EXP-009-content-generation/prototypes/timing.cjs) | 首奖双炉分支、配对与统计 | 两批分别 61、128 局可拿到第二锤 |
| [prototypes/timing-floor.cjs](../../../../explorations/EXP-009-content-generation/prototypes/timing-floor.cjs) | 贴底分组与避盾控制 | 初查枚举 168 种摆法、20 组代表 |
| [prototypes/timing-play.js](../../../../explorations/EXP-009-content-generation/prototypes/timing-play.js) | 页面和命令行共用出手逻辑 | 核对两战预设时点与原引擎输入 |
| [prototypes/timing-pair.cjs](../../../../explorations/EXP-009-content-generation/prototypes/timing-pair.cjs) | 原有三件实图入场与换序 | 256 和 512 局断言位置、心脏、行容量一致 |
| [prototypes/timing-audit.cjs](../../../../explorations/EXP-009-content-generation/prototypes/timing-audit.cjs) | 复核巨坝、后续操作与营地 | 两批均运行，记录未满炉与整段胜败 |
| [prototypes/timing-sync.cjs](../../../../explorations/EXP-009-content-generation/prototypes/timing-sync.cjs) | 只点两边同时允许的炉 | 逐局断言首击后输入相同，保留双败 |
| [prototypes/timing-road.cjs](../../../../explorations/EXP-009-content-generation/prototypes/timing-road.cjs) | 三种营地安排与同库存替代 | 两批实图核对强化、余金、总点击和 8A 结果 |
| [prototypes/timing-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/timing-cases.cjs) | 生成和只读检查六局 | 264 次单场对照、144 条路线及 3160 平移 |
| [prototypes/timing-data.js](../../../../explorations/EXP-009-content-generation/prototypes/timing-data.js) | 离线页入场、同步对照与路线记录 | 重算比对完整文件 |
| [prototypes/timing.html](../../../../explorations/EXP-009-content-generation/prototypes/timing.html) | 两次选择、实图与独立复盘入口 | Edge 三种宽度本地加载无横向溢出 |
| [prototypes/timing-ui.js](../../../../explorations/EXP-009-content-generation/prototypes/timing-ui.js) | 交互、逐击、优先顺序与营地对比 | Edge 双选、拖动、六局三种安排和重选通过 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | EXP-009 第十七轮入口 | 核对跳转与元数据 |
| [任务总入口](../../README.md) | 增加 T-059 链接与摘要，保留 T-060 和已有改动 | 核对入口与任务位置 |
| [本页](task.md) | 完成范围、进度和核对记录 | 对照交付清单、任务模板及相对路径 |

`npm run map` 依次按 record、proposal 和 index 查到本轮 8 份文档。`node --check` 覆盖 10 个脚本与数据文件。19 个路径的空白、冲突标记与共享入口的 `git diff --check` 已核对。独立 `npm test` 的 29 项均通过。首次 `npm run check` 在并行工作中的美术命令缺少 `art.mjs` 时中断，文件就位后重跑完整检查通过，含 29 项测试。本轮未修改美术工具或 package.json。未派工、提交、合并或推送。
