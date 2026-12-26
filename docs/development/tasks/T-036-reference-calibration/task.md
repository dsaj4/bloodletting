---
id: T-036
title: 用同类游戏反查设计评价办法
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-13
stage: 同类校准和原型复测完成，未做真人验证，未采纳
summary: 三款游戏校准六问，报告未达标的发言预测，用本作的摆放、重排与工坊消费检验设计判断。
recent_change: 完成六组参照和独立发言检查，核对 20 格配对、两种战前补救及熔解收益，更新 Agent 评价方法。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 和未提交的 EXP-005 研究
branch: codex/first-playable
---

# T-036 用同类游戏反查设计评价办法

## 目标与范围

用户确认继续深入研究如何用同类游戏校准评价方法。优先检验它能否预见具体分歧、识别错误归因和改变实际决策。只写本任务、任务总入口与 EXP-005 内的隔离研究。不改正式标准、原型或玩法，不派工。

## 输入与依赖

- [评价六问](../../../../explorations/EXP-005-quality-calibration/README.md)、[执行办法](../../../../explorations/EXP-005-quality-calibration/evaluation.md)、[前轮评论](../../../../explorations/EXP-005-quality-calibration/research/cases.md)及[本作原型对照](../../../../explorations/EXP-005-quality-calibration/research/decision-tests.md)。
- 《杀戮尖塔》《小丑牌》《背包乱斗》的公开机制资料、开发记录和玩家讨论。前轮见过的案例不再当作新验证。

## 完成条件与进度

- [x] 在检索本轮玩家结果前固定预测，写清失败条件。
- [x] 分开记录事实、支持和相反证据、缺口，检查是否比简单判断多解释了什么。
- [x] 回到本作复测至少一条可能误导设计的结论。
- [x] 留下可供下一位 Agent 试用的办法、可追踪来源与检查结果。

## 过程记录

- 2026-12-13 启动。输入以工作副本为准，未将当前分支视作设计采纳证明。
- 2026-12-13 先记初始判断，再查同类个案。另记检验计划，方尖碑未定位到指定日评，保持未知。另开的咖啡滤杯检查三项均未达标。脚本回查本作后，又增加了同格比较与免费重排的对照。报告将这些追加发现与事先预测分开。

| 文件 | 变化和影响 | 实际检查 |
| --- | --- | --- |
| [初始预测](../../../../explorations/EXP-005-quality-calibration/research/predictions.md) | 固定三款游戏六组十二条方向判断与反例。 | SHA-256 与检索前一致，前缀 `C0E93C7D1647`。 |
| [留出计划](../../../../explorations/EXP-005-quality-calibration/research/transfer-predictions.md) | 另列方尖碑指定材料和本作的未测项。 | SHA-256 与查询前一致，前缀 `CE00E46F9D4D`。 |
| [咖啡滤杯计划](../../../../explorations/EXP-005-quality-calibration/research/coffee-plan.md) | 单独固定采样顺序、分母、三项下限。 | SHA-256 与查询前一致，前缀 `1C283306D51E`。 |
| [同类研究](../../../../explorations/EXP-005-quality-calibration/research/reference-check.md) | 对照开发记录和玩家陈述，限制用发言预测偏好。 | 来源分段列出，按原窗口记录 12 条发言与边界项。 |
| [原型回查](../../../../explorations/EXP-005-quality-calibration/research/reward-check.md) | 订正领取、使用、变现的比较范围，区分摆放差异和独立路线。 | 核对脚本输出，在本机 Edge 离线重现 17 和 19 凝血两条分支，界面验证到工坊。 |
| [原有脚本](../../../../explorations/EXP-005-quality-calibration/prototypes/matrix.cjs) | 导出五项既有控制与时序，供新对照复用。 | Node.js 24.13.1 复跑，原断言通过。 |
| [新增脚本](../../../../explorations/EXP-005-quality-calibration/prototypes/opportunity.cjs) | 比较 42 种加件位置、20 个共用格、两种补救及工坊消费。 | Node.js 24.13.1 复跑，节拍、战斗、经济和重排断言通过。 |
| [评价方法](../../../../explorations/EXP-005-quality-calibration/evaluation.md) | 增加四个反问和一次可检查经验迁移的情境。 | proposal 地图可查。迁移检查仅为方案，真人未运行。 |
| [探索入口](../../../../explorations/EXP-005-quality-calibration/README.md) | 在六问下关联同类与本作研究。 | proposal 地图及链接检查通过。 |
| [任务总入口](../../README.md) | 登记 T-036。 | index 地图可查，`git diff --check` 通过。 |
| 本页 | 登记任务、边界、检查与交付。 | 与另五份记录均可从 record 地图查询。 |

`npm run check` 通过，29 项自动测试通过。仅更新本地探索及索引，未提交，未改动原型与正式玩法。下一轮优先区分知道售价后的主动取舍、未发现熔解入口和为了收益反复执行不喜欢的操作。
