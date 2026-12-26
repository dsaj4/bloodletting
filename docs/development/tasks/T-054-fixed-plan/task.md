---
id: T-054
title: 第一幕学会以后，哪些决定还值得重做
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 第一幕固定打法、压力和消费复查完成，跨幕建议待审阅
summary: 复查底排合炉在 35 条路线中的表现，核验出手压力、工坊支付、临时换阵与主动停手的收益。
recent_change: 完成第一幕固定计划和主动停手对照，接入瓶底的一格。尚无真人和后续幕实测。
change_record: explorations/EXP-009-content-generation/research/habit-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与第一幕原型、EXP-005、EXP-009 工作副本
branch: codex/first-playable
---

# T-054 第一幕学会以后，哪些决定还值得重做

## 目标与范围

用户确认继续[上轮委托](../../../../explorations/EXP-009-content-generation/return.md)。本轮只在 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 做设计探索，另维护本任务和[任务入口](../../README.md)。不改正式规则、内容或第一幕原型，不派工、不推送。

## 输入与依赖

- [复玩路线](../../../../explorations/EXP-009-content-generation/replay.md)、[固定关底对照](../../../../explorations/EXP-009-content-generation/research/return-results.md)、[原型与实现范围](../../../../prototypes/first-playable/README.md)。
- [路线与情报](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[成长](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[原型交易和路径](../../../../prototypes/first-playable/src/run.js)。

## 完成条件与进度

- [x] 对照三款参照游戏，固定评价问题和未用于筛选的复查输入。
- [x] 从首战走完整幕，核对无须读报价或重摆的计划，分开路线覆盖和玩家自由选路。
- [x] 按同一目标一次开放一项，寻找值得破例的时点，复查反例、操作代价和结论边界。
- [x] 交付可操作材料、设计判断和下一轮委托，检查页面、脚本与仓库。

## 过程记录

- 2026-12-14 核对分支、基准、已有工作副本、项目与任务入口、模板、原型、规则与前轮证据。保留其他修改。
- 2026-12-14 登记已知结果和待查范围，核读三款参照。重跑八种完整起手，对照上移一格与逐战变速。按首次结果另查操作延迟、是否仍须观察敌人、奖励和精修的替代关系。
- 2026-12-14 核实时发现原计划能主动停手。补测后修订少放一锤的解释，同步离线演练。用户确认的是继续研究，保留底排、考察后续资源用途等为建议。没有已采纳的玩法改动。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [habit.md](../../../../explorations/EXP-009-content-generation/habit.md) | 从首战比较稳定打法，提出跨幕复查委托 | 核对固定做法、额外目标与适用边界，proposal 地图收录 |
| [research/habit-plan.md](../../../../explorations/EXP-009-content-generation/research/habit-plan.md) | 登记行程、对照限制和留出输入 | SHA-256 前缀 0CD7BB177F0A8D79 未变 |
| [research/habit-references.md](../../../../explorations/EXP-009-content-generation/research/habit-references.md) | 对照三款参照的玩家分歧与原型交易 | 核读公开讨论、规则与实现。未在参照游戏复演 |
| [research/habit-results.md](../../../../explorations/EXP-009-content-generation/research/habit-results.md) | 分开记录全图、选路、操作、消费、奖励与停手 | 核对运行结果、特别筛选的例子和复查范围，record 地图收录 |
| [prototypes/habit.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit.cjs) | 按原地图进站，处理真实付费、休整、奖励及摆阵 | 八种起手在第 17 条各跑 64 次，核对无中途换阵 |
| [prototypes/habit-atlas.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit-atlas.cjs) | 逐条检查固定阵型的覆盖 | 八种起手各 35 × 64，核实一次拖动和合炉属性 |
| [prototypes/habit-height.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit-height.cjs) | 单独改变摆放高度、休整和精修 | 默认与 `--map` 完成，核查 6、9、12 秒及各战实际释放 |
| [prototypes/habit-check.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit-check.cjs) | 逐战变速、种子独立性与只加上限的复查 | 默认、`--verify`、`--cap` 完成。两种底排方案优先静养时各过 4,480 次 |
| [prototypes/habit-delay.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit-delay.cjs) | 蓄满后固定延迟再出手 | 九档延迟各跑六种做法、35 条路线，核对半秒前后第二击 |
| [prototypes/habit-stress.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit-stress.cjs) | 按每次蓄满生成不同延迟 | 两批各 1,120 个计划比较四种做法，核实救回和原胜损失 |
| [prototypes/habit-money.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit-money.cjs) | 核对付费、换盾、獠牙、琥珀与熔解的影响 | 默认和 `--extra` 运行通过，先 64 后 128，核对同一首奖和熔解账目 |
| [prototypes/habit-stop.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit-stop.cjs) | 增加主动停手对照 | 三批共 320 例，关底只放两锤均赢，只放一锤均败 |
| [prototypes/habit-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/habit-cases.cjs) | 重算演练案例，按输入复演事件 | `--write` 后再无参数比对通过。核对四个首战、560 段行程、14 个消费案例 |
| [prototypes/habit-data.js](../../../../explorations/EXP-009-content-generation/prototypes/habit-data.js) | 保存引擎重算结果供演练离线读取 | 与生成器逐字比对通过 |
| [prototypes/habit-lab.js](../../../../explorations/EXP-009-content-generation/prototypes/habit-lab.js) | 绘制双瓶回看，操作路线、工坊和本地导出 | Edge 中验证前进、倒回、切换搭档、四档等待、四种做法和全部路线，重选与 JSON 回读通过 |
| [prototypes/habit.html](../../../../explorations/EXP-009-content-generation/prototypes/habit.html) | 第一次出手、整幕行程与两次工坊选择的观察页 | 检查 1280、390、320 像素宽度，无横向溢出或页面脚本异常 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 接入第十二轮探索 | 检查链接和 proposal 地图 |
| [任务总入口](../../README.md) | 登记任务 | 核实任务链接、index 地图与 Git 空白检查 |
| [task.md](task.md) | 记录目标、范围、结果与下一步 | T-054 编号唯一，record 地图收录 |

`npm run map` 分类型检查七份文档。`node --check` 检查本轮十一个脚本文件。`npm run check` 通过 29 项。未改原型、正式规则和内容库，未提交或推送。下一步见[跨幕委托](../../../../explorations/EXP-009-content-generation/habit.md)。
