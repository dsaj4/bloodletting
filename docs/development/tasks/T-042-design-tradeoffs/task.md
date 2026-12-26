---
id: T-042
title: 游戏设计目标冲突时的取舍
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-13
stage: 取舍方法、反例和原型对照已交付，未经真人验证和采纳
summary: 对照三款游戏，检验熔解、供给预览、预警时长与同价强化的取舍，提供可复用的判断记录和时间线。
recent_change: 完成四组复测，追查打断增加却失利和重排补救的原因，保留预测失准与改判条件。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与本地未提交的 EXP-005
branch: codex/first-playable
---

# T-042 游戏设计目标冲突时的取舍

## 目标与范围

用户确认深入研究设计取舍。希望同一位 Agent 在不同情境里有据可查地作出保留、调整候选、排除与暂缓判断。只改本页、[任务入口](../../README.md)和 EXP-005 内的研究。正式规则、内容、原型和其他探索只读，不派工。

## 输入与依赖

- [体验总纲](../../../../workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md)、[战外整备](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[实时战斗](../../../../workspaces/gameplay-content/rules/06-realtime-combat-and-cross-bottle-interference.md)和[信息契约](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)。
- [六问](../../../../explorations/EXP-005-quality-calibration/README.md)、[玩家模型](../../../../explorations/EXP-005-quality-calibration/player-model.md)与[上一轮实测](../../../../explorations/EXP-005-quality-calibration/research/player-results.md)，[第一幕原型](../../../../prototypes/first-playable/README.md)。
- 《杀戮尖塔》《小丑牌》《背包乱斗》的改版、开发者访谈与玩家讨论。区分明确规则、原型事实、研究推断和采纳。

## 完成条件与进度

- [x] 给出有反例的同类取舍，指明迁移到本作的适用边界。
- [x] 写清比较基准、会保护的玩家选择和推翻预期的条件。
- [x] 用原型比较不同局面，报告改善、倒退、无变化与不可判部分。
- [x] 留下可复用的方法、案例、验证与待决记录，不代替用户采纳。

## 过程记录

- 2026-12-13 启动。版本基准页尚未同步任务入口与已审阅 GDD 的状态。本次仅依照各页实际标注和本地工作副本研究，不更新正式基准。
- 2026-12-13 检索开发者与玩家资料，固定四项计划后运行。追加同一摆位时间线、64 组节拍和免费重排比较。未将追加发现回填成原始预测。

| 文件 | 变化和影响 | 实际检查 |
| --- | --- | --- |
| [取舍方法](../../../../explorations/EXP-005-quality-calibration/tradeoffs.md) | 规定本次试用的优先顺序、行动范围、改判条件与交付样例。 | proposal 地图和内部链接检查通过，未列为正式标准。 |
| [同类案例](../../../../explorations/EXP-005-quality-calibration/research/tradeoff-references.md) | 区分开发者意图、改动和玩家个案，记录不适用之处。 | 逐项查阅访谈、开发者问答、版本正文与反面经验。 |
| [运行前记录](../../../../explorations/EXP-005-quality-calibration/research/tradeoff-plan.md) | 保留对照设计、先验和失败条件。 | 运行前后 SHA-256 一致。 |
| [实测结果](../../../../explorations/EXP-005-quality-calibration/research/tradeoff-results.md) | 给出四组覆盖、失准和追加实验的证据边界。 | 与脚本对照，record 地图可查。 |
| [经济脚本](../../../../explorations/EXP-005-quality-calibration/prototypes/trade-economy.cjs) | 比较现金上限、延后处理、同价消费与改阵。 | 340 个无序组合、192 对兑现、11 条路线及两战各 506 阵复跑通过。 |
| [战斗脚本](../../../../explorations/EXP-005-quality-calibration/prototypes/trade-combat.cjs) | 将供给、响应、敌方节拍作为独立因素，只在内存中改变大坝预警。 | 三件奖励各 462 阵，碎铃扩展至 29,568 对。原值复现前轮数据。 |
| [复核脚本](../../../../explorations/EXP-005-quality-calibration/prototypes/trade-verify.cjs) | 校验两组脚本、界面取数和 4 条失利轨迹。 | Node.js 24.13.1 运行 `--all` 通过。无起盾时按空值核对。 |
| [预警对照](../../../../explorations/EXP-005-quality-calibration/prototypes/trade-window.html) | 展示时机与胜负翻转，独立离线打开。 | 12 组读数与重演相符。Edge 在 1366、390、320 像素宽测试全部切换，核对桌面和手机截图。 |
| [探索入口](../../../../explorations/EXP-005-quality-calibration/README.md) | 接入研究和对照。 | proposal 地图可查。 |
| [任务入口](../../README.md) | 增列 T-042，保留其他任务入口。 | index 地图可查，`git diff --check` 通过。 |
| 本页 | 记录任务、输入、交付和边界。 | record 地图可查，任务编号唯一。 |

`npm run check` 通过，29 项自动测试通过。未招募真人或对外发布。原型文件、正式规则、实体卡及验收标准均未改动。未提交。优先验证固定战斗时钟时，玩家如何看懂供水依赖与敌盾消失时机。
