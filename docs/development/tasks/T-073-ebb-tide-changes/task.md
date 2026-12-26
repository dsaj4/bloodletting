---
id: T-073
title: 退潮时分 · 游戏修改需求
kind: record
subtype: task
status: 待开始
review: 不适用
owner: 内容设计总管（登记）／实施未分派
updated: 2026-12-17
stage: 已登记，等待逐项取舍，未启动开发
summary: 独立保存红绳换货等战外交易与战内结算需求，区分待定规则、配置和验收情形。
recent_change: 按两份交件登记七项战外问题与五项战内问题。每项都可单独决定。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与 T-072 首次入库稿
branch: codex/first-playable
change_record: docs/development/tasks/T-072-ebb-tide-library/records/2026-12-17-import.md
---

# T-073 退潮时分 · 游戏修改需求

## 目标与范围

工坊引入**红绳换货**。 这是本次用户举出的游戏修改需求，编号为 **局 01**。用户要求保留这类需求。交易细节来自全局作者，仍待决定。当前没有一项因登记而获准实施。

这里跟踪每个决定的状态和验收问题。方案细节分别维护在[战外提案](../../../proposals/ebb-tide/run.md)与[战内提案](../../../proposals/ebb-tide/combat.md)。单件效果、售价或签数变动回到[内容库](../../../../workspaces/gameplay-content/content/locations/ebb-tide.md)，不在本页另设数值表。

## 输入与依赖

- [T-072 入库范围](../T-072-ebb-tide-library/task.md)与[六份来源及差异](../T-072-ebb-tide-library/records/2026-12-17-import.md)。旧稿里提到的交易、条件和局面均属设计材料。
- [单局与节点](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[整备与强化](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[流量守恒](../../../../workspaces/gameplay-content/rules/03-hydraulic-flow-and-conservation.md)、[合炉](../../../../workspaces/gameplay-content/rules/04-vessel-merging-and-synergy.md)、[浸没](../../../../workspaces/gameplay-content/rules/05-water-level-and-submersion-ecology.md)、[结算](../../../../workspaces/gameplay-content/rules/06-realtime-combat-and-cross-bottle-interference.md)、[信息可见性](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)。各卷审阅状态独立。
- [T-069](../T-069-rule-tuning/task.md)中的落点导流已否决，四向照射转入 [T-071](../T-071-relic-range/task.md)。折现、双取、圣所明牌以及 [T-070](../T-070-first-draw/task.md) 的换物设想没有随本批合并。

## 完成条件与进度

### 战外 · [查看交易流程、分支和原案](../../../proposals/ebb-tide/run.md)

| 编号 | 请求或分歧 | 判断时要能回答 | 决定 |
| --- | --- | --- | --- |
| 局 01 | 精修旧件换两件新货 | 有旧精修弩时能否试摆两件再一次换走？当店新印、已拆绳、取消、余额不足各怎样处理？ | 待决定 |
| 局 02 | 首排按用途淘件与刷新 | 报防炮能否保证点名？刷新后能否重复买第一排的同名货？ | 待决定 |
| 局 03 | 精修印、升级范围与熔解 | 精修能否重复？当店新印何时可用？同一旧件能否又交又卖？此项决定局 01 的资格 | 待决定 |
| 局 04 | 开局、掉落、重复与弃奖 | 同奖不重、跨站同名、弃精英奖与强化底座能否同时成立？ | 待决定 |
| 局 05 | 血契「摸船底」 | 付血前看见多少？血不够、拒绝或选另一侧时会泄露什么？ | 待决定 |
| 局 06 | 圣所、养血亭、里程碑和换装 | 哪些升级留下？放血重抽与换心顺序、越界退仓和仓满退出是否一致？ | 待决定 |
| 局 07 | 新瓶每格容量与升阶瓶沿 | 两只同宽瓶的水线是否仍应相同？瓶顶何时进入漫顶？ | 冲突待定 |

### 战内 · [查看结算边界与反例](../../../proposals/ebb-tide/combat.md)

| 编号 | 请求或分歧 | 判断时要能回答 | 决定 |
| --- | --- | --- | --- |
| 战 01 | 传灯、断流、择食及出口优先级 | 火能否绕镜，水能否分开，谁能拿第二份？斜嘴遇母鹈鹕怎么办？ | 待决定 |
| 战 02 | 悬钟与敲钟次序 | 敌人先举盾、震荡打空、同手致死各响几声？ | 待决定 |
| 战 03 | 接舷、晒盐、实抽和预警 | 12 L 在两瓶间是否守恒？抽水前后哪个时点看花和预警？ | 待决定 |
| 战 04 | 剥壳、己心、绝唱 | 一份盾付几次？临时得盾、回心或变速是否反过来改本次条件？ | 待决定 |
| 战 05 | 同手结算、取整和战中提示 | 排水致死能否再回心？临界值与多圣物效果如何预告？ | 冲突待定 |

- [x] 登记来源、相关对象、方案与验收情形。这里只记录，未派工。
- [ ] 按编号记录用户决定与依据。部分采纳写清范围，未定项保持原状。
- [ ] 有明确实施安排后，再分别记录规则落点、工程任务和实际验证。拒绝的条目记录原因和受影响卡面。

## 过程记录

- 2026-12-17　首次登记。建议先定局 03 的旧件资格和局 01 的交换价值，再决定要不要保留这笔交易。局 07 与战 05 影响水位与生死，在用整批稿做对局验证前应解开。设计、实现、验证独立记录。
