---
id: T-055
title: 第一幕打完，先前的投入什么时候还能用
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 通关记录、代用后续和备选复查完成，幕间建议待审阅
summary: 从同开局四种通关记录复查钱、心血、器物与额外上限的价值，对照换心换瓶、进店时点和免费替代。
recent_change: 完成第一幕结算及两战试算，复查获奖机会、选择条件与旧盾替代，接入过关以后。
change_record: explorations/EXP-009-content-generation/research/carry-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与原型、EXP-009 工作副本
branch: codex/first-playable
---

# T-055 第一幕打完，先前的投入什么时候还能用

## 目标与范围

用户确认继续[上轮的跨幕问题](../../../../explorations/EXP-009-content-generation/habit.md)。只在 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 做隔离探索，另维护本页与[任务入口](../../README.md)。不把代用行程、回充比例或换装办法写入正式规则，不改原型，不派工、不推送。

## 输入与依赖

- [地图与回充](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[成长与换装](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[内容目录](../../../../workspaces/gameplay-content/content/README.md)。
- [首幕范围](../../../../workspaces/demo-planning/01-first-playable.md)、[原型结算](../../../../prototypes/first-playable/src/run.js)与[固定计划复查](../../../../explorations/EXP-009-content-generation/research/habit-results.md)。

## 完成条件与进度

- [x] 查三款游戏的相关取舍，列清规则、原型和代理试算的边界。
- [x] 从相同开局按原型结算至少三种通关状态，核对账目与可复现性。
- [x] 给各组相同后续条件，检查钱、器物和额外上限第一次有用及失去作用的时机，复查简单替代。
- [x] 留下交互演练、设计建议与下一步委托，验证脚本、页面和工作区。

## 过程记录

- 2026-12-14 已核对分支、工作副本、项目入口、模板、规则、内容库、首幕边界与 T-054 的后续委托。保留其余任务修改。
- 2026-12-14 查阅三款参照游戏的玩家讨论，区分正式规则、可执行的第一幕和借用节点的试算。先登记 64 组和 128 组，再在新 256 个开局中按真实报价检查同一对底座选择。追加复查同批其他两件奖励。未加入新敌人和机制。
- 2026-12-14 完成演练与设计建议，逐项检查见下。脚本运行结果不代表玩家选择，不构成设计采纳或原型验收。未提交、推送、派工或修改其他方向。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [carry.md](../../../../explorations/EXP-009-content-generation/carry.md) | 抽取判断办法，给出一次幕间候选委托 | 核对四份记录、两种目标和已知信息边界 |
| [research/carry-references.md](../../../../explorations/EXP-009-content-generation/research/carry-references.md) | 借三款参照检查时机、投资与持有 | 核读五处玩家讨论及对应规则，未在参照游戏实机复演 |
| [research/carry-plan.md](../../../../explorations/EXP-009-content-generation/research/carry-plan.md) | 登记正式范围、代用品和复查编号 | SHA-256 前缀 4533E9EB3E1C0027 未变 |
| [research/carry-results.md](../../../../explorations/EXP-009-content-generation/research/carry-results.md) | 记录结算、假设、样本、追加实验和复查命令 | 核对首幕与后续的分别计数、选择及反例 |
| [prototypes/carry.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry.cjs) | 从同开局重打第一幕，复制通关状态做代用试算 | 64 和 128 组实际结算、同路账本和回充断言通过 |
| [prototypes/carry-grid.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry-grid.cjs) | 逐种底座、回充和固定打法跑 12 种两战顺序 | 两批全量完成，每条件 768 和 1,536 次 |
| [prototypes/carry-market.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry-market.cjs) | 同价补精修，比较支付前后的状态 | 逐份核对货架和账户，回满时进店补齐均相同 |
| [prototypes/carry-choice.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry-choice.cjs) | 复查消费次数、关底换盾和等待 | 两批均完成，分开七种常用打法与留杯替换 |
| [prototypes/carry-stash.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry-stash.cjs) | 留杯、卖杯、熔盾和早付的真实账本 | 两批共 47 组逐份核对，检查战前变卖和进店支付 |
| [prototypes/carry-fallback.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry-fallback.cjs) | 开放其他底座与退路 | 两批 12 种顺序，另复查 10 和 12 个困难样本 |
| [prototypes/carry-pick.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry-pick.cjs) | 固定目标比宽瓶、双瓣，追加独立编号 | 192 与 256 个编号筛得 47 和 63 组，复查关底旧盾 |
| [prototypes/carry-offers.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry-offers.cjs) | 用原报价逐件替代獠牙 | 47、63 组各重打三选一，保留同一摆位限制 |
| [prototypes/carry-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/carry-cases.cjs) | 从四个演示编号生成离线记录 | 生成后重新计算 10,080 条并逐字比较通过 |
| [prototypes/carry-data.js](../../../../explorations/EXP-009-content-generation/prototypes/carry-data.js) | 保存页面试算，离线可读 | 核对 720 种设置，去重后 4,909 条结果 |
| [prototypes/carry-ui.js](../../../../explorations/EXP-009-content-generation/prototypes/carry-ui.js) | 切换目标、打法与历史对照 | Edge 遍历 2,880 个设置与目标、用杯组合，无异常 |
| [prototypes/carry.html](../../../../explorations/EXP-009-content-generation/prototypes/carry.html) | 过关以后可交互演练 | Edge 检查 1280、390、320 像素宽，五种预设及替换行程无横向溢出 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 接入 EXP-009 第十三轮 | 核对演练和四份文档入口 |
| [任务入口](../../README.md) | 登记 T-055 | 核对前后任务链接 |
| [任务页](task.md) | 记录目标、边界和检查 | 逐文件核对，保留未验证项 |

`npm run map` 按性质检查七份文档均已收录，T-055 编号唯一。`node --check` 检查本轮 11 份脚本及数据文件。`npm run check` 通过全部 29 项。任务入口的 Git 空白检查与本轮文件末尾空白检查通过。正式第二幕、真人选择和完整三幕平衡未验证。下一步见[幕间选择委托](../../../../explorations/EXP-009-content-generation/carry.md)。
