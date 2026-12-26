---
id: T-064
title: 第一笔精修，买到了哪次行动
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-15
stage: 早晚付款、单击时段、同价替代及离线演练完成，待审阅
summary: 追踪两家工坊之间的精修收益，检验同价晚买、营地替代、少操作一次及出手时段的实际价值。
recent_change: 完成早晚付款、精修分配与快攻时机复查，交付两秒实时出手、逐步复算及三局账本。
change_record: explorations/EXP-009-content-generation/research/early-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与当前第一幕原型和 EXP-009 工作副本
branch: codex/first-playable
---

# T-064 第一笔精修，买到了哪次行动

## 目标与范围

承接[上一轮委托](../../../../explorations/EXP-009-content-generation/amber.md)。用真实工坊、战斗与入账检查第一次精修改变了什么，交付可重复的设计判断。只写本任务、[任务索引](../../README.md)、[EXP-009 入口](../../../../explorations/EXP-009-content-generation/README.md)和其中 early 开头的试验。未获采纳，保留现有工作树，不派工、提交或推送。

## 输入与依赖

[三维成长及经济](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[战斗信息](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)、[真实地图与工坊](../../../../prototypes/first-playable/src/run.js)、[战斗实现](../../../../prototypes/first-playable/src/engine.js)、[早期竞争方案](../../../../explorations/EXP-009-content-generation/choices.md)与[上轮逐档记录](../../../../explorations/EXP-009-content-generation/research/amber-results.md)。

## 完成条件与进度

- [x] 登记早买、晚买、零投入和搭档，划分试验与复查。
- [x] 逐局追查回充后的下一次动作，保留失败和免费补救。
- [x] 用新编号、输入和可见状态挑战初判，核对参照与产品边界。
- [x] 交付可复盘局面、实用判断和验证记录。

## 过程记录

- 2026-12-15 读项目及任务入口、模板、现有原型、T-063 委托。已核实 2A 工坊可选 3A 或 3B，经 4A 均能走 5A 再次进店。
- 2026-12-15 初查 64 局后追加对照。真实开局 384 局同价付款，额外 256 局支付选择、256 局单击时机，各自单列。详见[过程与数据](../../../../explorations/EXP-009-content-generation/research/early-results.md)和[设计判断](../../../../explorations/EXP-009-content-generation/early.md)。
- 2026-12-15 [只敲一次](../../../../explorations/EXP-009-content-generation/prototypes/early.html)用真实引擎重算，Edge 无头检查 1280、390、320 像素宽，未见页面横向溢出和脚本错误。无真人样本。未修改正式规则、内容或游戏原型，未提交或推送。
- 2026-12-15 `npm run check` 通过，33 项测试全过。12 个 JS 或 CJS 文件语法、22 个文件空白及冲突标记、任务总入口 `git diff --check` 均通过。`npm run map` 的记录、提案、索引中找齐 9 份文档。

### 文件、影响与实际检查

新增脚本都在 EXP-009 中运行，原型文件只读，生成器仅在显式传入写入参数时更新同目录数据。两个索引仅改本轮入口和元数据。

| 文件 | 作用与影响 | 实际检查 |
|---|---|---|
| [early.md](../../../../explorations/EXP-009-content-generation/early.md) | 设计判断、复盘说明与后续委托 | 对照账本和反例，区分体验推测与程序结果 |
| [research/early-references.md](../../../../explorations/EXP-009-content-generation/research/early-references.md) | 三款参照及应用边界 | 查阅玩家讨论，将升级、手数与转卖的说法分开 |
| [research/early-plan.md](../../../../explorations/EXP-009-content-generation/research/early-plan.md) | 第一批试验及后两组编号 | 核对原计划文件哈希未变 |
| [research/early-followup.md](../../../../explorations/EXP-009-content-generation/research/early-followup.md) | 追加同价早买与晚买 | 确认付款前提与营地对照的分母 |
| [research/early-price-plan.md](../../../../explorations/EXP-009-content-generation/research/early-price-plan.md) | 追加实际投入和廉价替代 | 核对新增编号、触发条件与比较目标 |
| [research/early-results.md](../../../../explorations/EXP-009-content-generation/research/early-results.md) | 从原账本到可用时段与复算命令 | 比对各批控制条件、实际失败、额外时机与回充 |
| [prototypes/early.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early.cjs) | 工坊、路线、摆放和结算 | 实跑 64 局，两条路线各六项投入 |
| [prototypes/early-search.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early-search.cjs) | 免费布局与出手时点 | 初查两敌人各十五种方案 |
| [prototypes/early-trade.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early-trade.cjs) | 按实际放血位尝试临时搭档 | 初查货架四组，保留未通过与未上阵的结果 |
| [prototypes/early-path.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early-path.cjs) | 追到营地和首领的两种分路 | 初查两条分路、两种敌人和不同起手 |
| [prototypes/early-compare.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early-compare.cjs) | 同价早晚买与营地选择 | 两批 384 局，核对 5A 除心血外的持有状态 |
| [prototypes/early-price.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early-price.cjs) | 交易时点与投入档位 | 两批 256 局，补入未到店的真实失败后复算两组 |
| [prototypes/early-window.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early-window.cjs) | 逐步出手、时钟提示和盾的替代 | 扫描 8 档时段，再取两批 256 局复查 |
| [prototypes/early-audit.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early-audit.cjs) | 绕行、操作时机和回充 | 复核两批分路、同局换输入、盾的逐局差值 |
| [prototypes/early-play.js](../../../../explorations/EXP-009-content-generation/prototypes/early-play.js) | 页面内用原型重算战斗和营地 | 抽取 82 组核对两种营地选择及余血 |
| [prototypes/early-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/early-cases.cjs) | 生成账本、战前状态和时段 | 跑 2892 个输入步，检查时段连续性和边界 |
| [prototypes/early-data.js](../../../../explorations/EXP-009-content-generation/prototypes/early-data.js) | 离线页面的实际入口和账本 | 18 条早期记录、12 个入口，重算逐字比对 |
| [prototypes/early.html](../../../../explorations/EXP-009-content-generation/prototypes/early.html) | 两秒挑战及两站账本 | Edge 三种宽度实测加载、布局和切页 |
| [prototypes/early-ui.js](../../../../explorations/EXP-009-content-generation/prototypes/early-ui.js) | 计时、滑杆、隐藏答案和逐击记录 | Edge 三宽度试选六档、精修盾、营地、隐藏、出手、账本和重置，桌面另测超时 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 第二十轮入口及摘要 | 核对元数据和跳转 |
| [任务总入口](../../README.md) | 任务总入口增加 T-064 | 核对增量，保留其他任务 |
| [本页](task.md) | 任务范围、证据与交接 | 核对模板及编号唯一 |
