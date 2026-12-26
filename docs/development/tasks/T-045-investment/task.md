---
id: T-045
title: 让构筑改变后续选择
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-13
stage: 已交付经营方法、路线证据、四个可操作场景和下一轮委托，尚无真人体验结论
summary: 从三款参照与第一幕的消费、精英和血契对照研究构筑经营，检查旧物替代、兑现与转向时机。
recent_change: 核对 117 种安排与 64 组节拍，补充初始三件、两次购买和听潮拆件的反例。
change_record: explorations/EXP-009-content-generation/research/invest-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与本地第一幕原型、EXP-005 和 EXP-009
branch: codex/first-playable
---

# T-045 让构筑改变后续选择

## 目标与范围

用户确认继续研究为什么愿意经营一套构筑。以第一份奖励是否能改变后续走路、花费、放血和储备为例，形成可操作的设计委托。只写本页、[任务总入口](../../README.md)和 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 本轮内容。正式规则、实体、原型和其他探索只读。没有派工、采纳或发布授权。

## 输入与依赖

- [地图](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[整备](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[内容库](../../../../workspaces/gameplay-content/content/README.md)。
- [第一幕](../../../../prototypes/first-playable/README.md)、[上一轮构筑研究](../../../../explorations/EXP-009-content-generation/builds.md)、[前期经济与取舍](../../../../explorations/EXP-005-quality-calibration/research/tradeoff-results.md)。本轮验证的是工作副本中的选择及后果。

## 完成条件与进度

- [x] 从三款参照游戏找出值得检验的投入机制及相反意见。
- [x] 正面比较提前投资与保留资源、走精英与走工坊、血契与拒绝，追到关底。
- [x] 交代第一份奖励什么时候真正改变后续决策，检验强组合并给出设计判断。
- [x] 输出独立可审阅的方法、反例和复跑入口，核对工作区。

## 过程记录

- 2026-12-13 核查入口、工作树和此前试验，保留其他任务已有修改。
- 先固定两条路线，再按反例补充允许初始盾杯换位、拆开血契两件、只用初始三件、改变消费时点和打乱节拍等对照。只在本地探索目录调用现有原型。
- 首件确实会改变某些摆法与交易的结果。只上碑或免费换初始盾也能解决巨坝，尚不足以说玩家会为此专门改道。建议下一次对照熟悉起手打法前后，玩家是否愿意主动争取另一种成长。

| 文件 | 修改与影响 | 实际核查 |
| --- | --- | --- |
| [构筑经营](../../../../explorations/EXP-009-content-generation/investment.md) | 新增设计建议、审查表、可推翻条件与 Agent 委托 | 对照实际路线与界面可见信息，proposal 地图收录 |
| [同类取材](../../../../explorations/EXP-009-content-generation/research/invest-references.md) | 记录三款游戏的机制、不同看法与本作推论 | 查阅规则资料和原帖，未在原作内复演 |
| [运行前记录](../../../../explorations/EXP-009-content-generation/research/invest-plan.md) | 固定首轮输入、预期和事后追加边界 | SHA-256 前 16 位保持 7623C8ACBDE2ACDA |
| [实测与复跑](../../../../explorations/EXP-009-content-generation/research/invest-results.md) | 区分过关、余量、时机与旧物替代 | 复核矩阵、计时事件、两条零消费路线和追加扰动 |
| [行程脚本](../../../../explorations/EXP-009-content-generation/prototypes/invest.cjs) | 独立执行原型两侧行程 | node --check 与 left right 两组比较通过 |
| [对照脚本](../../../../explorations/EXP-009-content-generation/prototypes/invest-study.cjs) | 生成离线数据、断言触发顺序与关键结果 | node --check、--checks 与 117 × 64 组页面数据核对通过 |
| [四个路口](../../../../explorations/EXP-009-content-generation/prototypes/invest.html) | 可选血契、支付、精英和末间工坊，逐项交换战报 | Edge 在 1366、390、320 像素宽度各遍历 117 种状态，核对分数、换位、回退、重置及横向溢出 |
| [探索入口](../../../../explorations/EXP-009-content-generation/README.md) | 第三轮入口，保留前两轮文字 | proposal 地图与链接检查通过 |
| [任务入口](../../README.md) | 加入本任务，保留已有任务 | index 地图与 git diff --check 通过 |
| [本页](task.md) | 目标、进度和实际检查登记 | record 地图收录，npm run check 通过，工作台测试 29 项通过 |

本轮未改正式规则、内容库、游戏原型或框架。未做真人试玩与完整三幕验证。没有采纳、提交或推送。
