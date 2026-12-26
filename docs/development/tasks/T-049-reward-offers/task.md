---
id: T-049
title: 一份三选一，什么时候值得认真看
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 领奖实测和试排已完成，待审阅设计判断
summary: 复查真实三选一、按血量改选与换路退路，检验两种同价奖励排法，附离线演练和后续委托。
recent_change: 完成 4,096 对操作对照与 120 种组合试排，登记演练、地图和项目检查结果。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与第一幕原型、EXP-005、EXP-009 本地工作副本
branch: codex/first-playable
---

# T-049 一份三选一，什么时候值得认真看

## 目标与范围

用户确认继续深入[上轮提出的奖励问题](../../../../explorations/EXP-009-content-generation/retirement.md)。检验同一组三件奖励有没有需要重看器物效果的理由，在哪个条件下改变决策，以及是否值得改动供给。只在 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 内研究，另维护本页与[任务总入口](../../README.md)。不改原型、正式内容与规则，不派工、不采纳、不发布。

## 输入与依赖

- [地图情报](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[战外整备](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[第一幕工作副本](../../../../prototypes/first-playable/README.md)。
- [前轮证据](../../../../explorations/EXP-009-content-generation/research/retire-results.md)与[工坊交易](../../../../explorations/EXP-009-content-generation/prototypes/retire.cjs)。

## 完成条件与进度

- [x] 查阅同类游戏的奖励分歧，核对原型实际可见和可执行的决定。
- [x] 比较同一份报价的实际用途、便宜替代、直接回收和过渡，查到最后一次兑现。
- [x] 核对一批报价，分开报告自然分布、选例、固定答案与设计试验的局限。
- [x] 提供可先选后看的练习、复跑工具与下一轮委托，检查文档与工作区。

## 过程记录

- 2026-12-14 核对工作区和本地差异、阅读项目与任务入口、T-048 委托、当前玩法和模板，保留未提交的其他工作。
- 2026-12-14 从种子 4 复跑领奖、使用、熔解与撤件。另筛出种子 64 的两种回充心血。核对不故意等待的打法，交叉 64 种领奖前和 64 种后续操作，查明既定行程内和允许换路后的差异。
- 核对普通与精英奖励池，为 120 份精英三选一各取实种复查。等价交换仅为纸面试排。用户确认继续探索，未确认规则采纳。暂不调池、不改价格、不削弱旧件。没有阻塞。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [判断与委托](../../../../explorations/EXP-009-content-generation/rewards.md) | 新增奖励评价办法与下一轮选路问题 | 对照三类证据和撤回条件，proposal 收录 |
| [事前登记](../../../../explorations/EXP-009-content-generation/research/offer-plan.md) | 保留种子 4、预期、主要目标与补救范围 | SHA-256 前缀 9A32769FEBD282B2 未变 |
| [参照与可见信息](../../../../explorations/EXP-009-content-generation/research/offer-references.md) | 区分开发者经验、玩家讨论、官方补丁和原型信息 | 核读三款参照及本地界面、交易流程，未在原作复演 |
| [实测记录](../../../../explorations/EXP-009-content-generation/research/offer-results.md) | 报告两种开局、交叉操作与奖励组合试排 | 核对脚本与战斗事件，record 收录 |
| [行程](../../../../explorations/EXP-009-content-generation/prototypes/offer.cjs) | 原型打完整幕，分别配置奖励、交易和摆放 | 语法、原种子及两种回充路径均通过 |
| [复跑检查](../../../../explorations/EXP-009-content-generation/prototypes/offer-check.cjs) | 比较早晚操作、撤件、替代、组合试排与页面数据 | 默认复查和 `--ordinary` 通过，实际跑过 720 次组合代表局，另核 4,096 对操作 |
| [演练数据](../../../../explorations/EXP-009-content-generation/prototypes/offer-data.js) | 离线保存五种后续打法和两种交换的逐步结果 | 40 格各 64 组、40 条代表轨迹及 18 份排法与重算一致 |
| [巨坝之后](../../../../explorations/EXP-009-content-generation/prototypes/offer.html) | 先选两次，再改路线和交易，可逐步交换奖励 | Edge 宽 1280、390、320 各核对 80 个结果页状态、9 档交换、重选与横向溢出 |
| [探索入口](../../../../explorations/EXP-009-content-generation/README.md) | 接入第七轮，保留其余探索 | proposal 地图和链接通过 |
| [任务总入口](../../README.md) | 新增 T-049 入口，保留已有修改 | index 地图与 git diff --check 通过 |
| [本页](task.md) | 维护本轮范围、进度和验证记录 | record 地图收录，npm run check 通过，29 项测试通过 |

未做真人试玩、三幕平衡验收、本地提交、合并或推送。
