---
id: T-050
title: 什么奖励值得让人改道
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 行程实测与离线演练完成，待审阅设计判断
summary: 对照三条主要行程，区分同价奖励、旧件与回购对改道的贡献，附 240 个局面和复跑方法。
recent_change: 完成同价、精修与换路实测，交付第八轮演练和下一轮升级反馈问题。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与第一幕原型、EXP-005、EXP-009 本地工作副本
branch: codex/first-playable
---

# T-050 什么奖励值得让人改道

## 目标与范围

用户确认继续深入[奖励与路线问题](../../../../explorations/EXP-009-content-generation/rewards.md)。在 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 内比较原型各路，判断奖励是否真的使改道有利。另维护本页与[任务总入口](../../README.md)。不改原型、正式内容和规则，不派工、不采纳、不发布。

## 输入与依赖

- [地图情报](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[原型节点和交易](../../../../prototypes/first-playable/src/run.js)、[原型地图展示](../../../../prototypes/first-playable/src/game.js)。
- [上轮实测](../../../../explorations/EXP-009-content-generation/research/offer-results.md)、[奖励对照](../../../../explorations/EXP-009-content-generation/prototypes/offer.cjs)。

## 完成条件与进度

- [x] 核对参照游戏、实际分岔与视野，分开领奖前、看见新信息后、用过或卖掉的结果。
- [x] 检查固定行程、改道、等价回收、旧物和其他退路，保留推翻直觉的例子。
- [x] 提供可复跑行程和先选后看演练，说明适用范围、否决条件和下一轮委托。
- [x] 核对路径、页面、文档地图和工作区完整检查。

## 过程记录

- 2026-12-14 检查 Git 与现有工作副本，阅读任务入口、既有委托、模板、地图与行程。保留其他未提交工作。
- 2026-12-14 按行程登记从种子 64 复查原计划，保留旧三件合炉的反例。另选种子 345、12059 复查同价奖励和精修导致的时机变化。随后对另取的 240 个低血局面、实际回购与不同 3B 历史分别核对。
- 用户确认继续深入。改道收益和下轮升级反馈是设计建议。暂不修改地图、数值和正式内容。无阻塞。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [设计判断与下轮委托](../../../../explorations/EXP-009-content-generation/paths.md) | 新增选路评价、三类收益和升级可读性问题 | 复核结论适用范围，proposal 地图收录 |
| [行程登记](../../../../explorations/EXP-009-content-generation/research/path-plan.md) | 保留预先目标和已见例子 | SHA-256 前缀 5E6069719D8020BA 未变 |
| [三款参照](../../../../explorations/EXP-009-content-generation/research/path-references.md) | 核对奖励代价和情报时点 | 核读开发者补丁、玩家讨论和原型实现，未在原作复演 |
| [行程实测](../../../../explorations/EXP-009-content-generation/research/path-results.md) | 记录同价比较、操作时刻、批量与补救 | 逐项核对事件和输出，record 地图收录 |
| [路线脚本](../../../../explorations/EXP-009-content-generation/prototypes/path.cjs) | 通过原型动作重走一幕，允许换心、换瓶、改路、熔解与回购 | 语法通过，跑过原计划、提前购物、双战和血契 |
| [批量复核](../../../../explorations/EXP-009-content-generation/prototypes/path-batch.cjs) | 按组合及圣所加成取 240 枚新种子，对比六种策略 | 36,352 次重开，每策略 15,360 个比较位置，相同行程复用 |
| [专项核对](../../../../explorations/EXP-009-content-generation/prototypes/path-study.cjs) | 复查替代、回购、操作和页面数据 | 默认、`--search`、`--probe` 均完成，筛 4,416 个配置，另查 15 份回购与 64 种早期操作 |
| [离线数据](../../../../explorations/EXP-009-content-generation/prototypes/path-data.js) | 保留结果和第 42 组出手 | 86 格与重算一致，语法通过 |
| [岔路口演练](../../../../explorations/EXP-009-content-generation/prototypes/path.html) | 先记行程，再选战利品、改道和精修 | Edge 宽 1280、390、320 各核对 72 个状态，重选、回放和页面宽度通过 |
| [探索入口](../../../../explorations/EXP-009-content-generation/README.md) | 接入第八轮 | proposal 地图与链接通过 |
| [任务总入口](../../README.md) | 新增本任务并保留此前工作区改动 | index 地图与 git diff --check 通过 |
| [本页](task.md) | 维护范围、进度和检查 | record 地图收录，npm run check 通过，29 项测试通过 |

没有开展真人试玩或三幕平衡验收，未提交、推送或合并。
