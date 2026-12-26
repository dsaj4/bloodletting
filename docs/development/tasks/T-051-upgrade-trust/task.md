---
id: T-051
title: 多精修两次，为什么反而先倒下
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 原型对照、临界复查与离线演练完成，待审阅设计判断
summary: 复现高精修败局，核对操作余量、同价投资与保留旧物，交付先判断再复盘的演练及真人观察方法。
recent_change: 完成五组败局和跨局验证，接入第九轮调流工坊，登记下一轮战报问题。
change_record: explorations/EXP-009-content-generation/research/growth-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与第一幕原型、EXP-005、EXP-009 工作副本
branch: codex/first-playable
---

# T-051 多精修两次，为什么反而先倒下

## 目标与范围

用户确认继续深入[上轮的成长反馈问题](../../../../explorations/EXP-009-content-generation/paths.md)。在 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 研究同额精修、保留升级的补救、规则提示和真人观察方法。另维护本页与[任务总入口](../../README.md)。不修改原型和正式玩法，不派工、不推送。

## 输入与依赖

- [上轮证据](../../../../explorations/EXP-009-content-generation/research/path-results.md)与[路线脚本](../../../../explorations/EXP-009-content-generation/prototypes/path.cjs)。
- [战外整备](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[信息交互](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)、[原型工程](../../../../prototypes/first-playable/README.md)。

## 完成条件与进度

- [x] 核对三款参照、玩家在各阶段可见的信息和原始出手记录。
- [x] 比较同局面改投资与保留投资的操作，换历史或对手复查，记录反例和限制。
- [x] 交付先判断再复盘的离线演练，分开记录机制证据和仍需真人回答的问题。
- [x] 核对运行结果、文档地图、页面和工作区。

## 过程记录

- 2026-12-14 检查 Git 分支、提交和现有差异，阅读项目与任务入口、模板、规则及上轮委托。保留其他未提交工作。
- 2026-12-14 锁定种子 345 与第 42 组，重走首战至关底，比较保留升级、改摆、换投资、换敌人与前段受伤。追加核对不熔旧物、第二击回心、临界显示和种子 1265 的入场血量。
- 2026-12-14 完成第九轮离线演练与研究。用户确认的是继续深入。试玩提示、成长检查和下轮战报问题均为设计建议，无正式采纳。没有真人观察数据，未做三幕验收。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [成长判断与下轮委托](../../../../explorations/EXP-009-content-generation/growth.md) | 新增升级收益、能否预判和失败后能否补救的检查 | 对照实测和反例，proposal 地图收录 |
| [事前登记](../../../../explorations/EXP-009-content-generation/research/growth-plan.md) | 记录 T-050 已知结果及复查范围 | SHA-256 前缀 8938B6775D38E112 未变 |
| [三款参照与原型核对](../../../../explorations/EXP-009-content-generation/research/growth-references.md) | 核对阈值、时点与战报，梳理花钱前后的信息 | 读两份玩家讨论、一份历史补丁和本地源码，未在原作复演 |
| [实测记录](../../../../explorations/EXP-009-content-generation/research/growth-results.md) | 登记逐刻结算、投资与跨行程结果，附复跑命令 | 核对输出与适用范围，record 地图收录 |
| [原型行程](../../../../explorations/EXP-009-content-generation/prototypes/growth.cjs) | 复查操作、卖旧件与补救 | 64 组逐一对照上轮，补查四至六次精修和五档额外查看 |
| [摆位枚举](../../../../explorations/EXP-009-content-generation/prototypes/growth-layout.cjs) | 穷举三件物品的非空放置 | 第 42 组固定策略 22,770 种完成，无胜例 |
| [批量检查](../../../../explorations/EXP-009-content-generation/prototypes/growth-study.cjs) | 比较关底搭档、前段历史、保留仓内物品及入场心血 | 默认、`--transfer`、`--audit`、`--blood` 均已运行。复核 183 个时点边界、58 种可达历史、2,688 对熔解与保留及四档加固心血 |
| [离线数据](../../../../explorations/EXP-009-content-generation/prototypes/growth-data.js) | 生成两种关底搭档的结算和可按时长 | 28 种分配各 64 组，默认模式与重算一致 |
| [调流工坊](../../../../explorations/EXP-009-content-generation/prototypes/growth.html) | 新增先判断再复盘的演练与第 50 组迁移题 | Edge 离线，宽 1280、390、320 各过 98 种分配与搭档组合，无水平溢出 |
| [演练交互](../../../../explorations/EXP-009-content-generation/prototypes/growth-lab.js) | 接入原型结算、手动释放、提示切换与本地 JSON 保存 | 三档宽度各核对 435 个时刻，另测实时获胜、超时、切换、追加题及下载 |
| [探索入口](../../../../explorations/EXP-009-content-generation/README.md) | 接入第九轮 | proposal 地图和链接通过 |
| [任务总入口](../../README.md) | 新增本任务，保留其他工作区改动 | index 地图与 git diff --check 通过 |
| [本页](task.md) | 记录进度、边界与验证 | record 地图收录，npm run check 通过，29 项测试通过 |

本轮代码只在探索目录，未修改第一幕原型、正式规则或内容。未提交、推送或合并。
