---
id: T-047
title: 同一笔凝血能否买到两种值得考虑的东西
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 已交付一次真实取舍、两种提前化解的办法、压力对照和下一轮委托，未改正式玩法
summary: 从第一笔精修追到营地、巨炮和回充，检查同一笔资源的机会成本、额外补款与敌阵替代。
recent_change: 完成 11 条路线、四种营地局面、交易与巨坝换位对照，附可调整出手时间的离线演练。
change_record: explorations/EXP-009-content-generation/research/choice-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与本地第一幕原型、EXP-005、EXP-009 工作副本
branch: codex/first-playable
---

# T-047 同一笔凝血能否买到两种值得考虑的东西

## 目标与范围

用户确认继续研究策略之间真正的竞争。检查早期 6 凝血的用处、敌情如何改变投入、强解与免费替代。允许在 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 内做独立设计实验，另维护本页和[任务入口](../../README.md)。原型、规则、正式内容和其他任务只读，不派工、不采纳、不发布。

## 输入与依赖

- [路线与情报](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[整备与经济](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[第一幕工作副本](../../../../prototypes/first-playable/README.md)。
- [精修与熔解旧对照](../../../../explorations/EXP-005-quality-calibration/research/tradeoff-results.md)、[熟手复玩](../../../../explorations/EXP-009-content-generation/replay.md)和[前轮证据](../../../../explorations/EXP-009-content-generation/research/replay-results.md)。

## 完成条件与进度

- [x] 用现有选择辨认什么时候付出了真实代价，核对三款参照。
- [x] 允许等盾、变阵、绕路、延后购买和资源转换，跟踪至关底。
- [x] 找到至少一个能解释因果的取舍例子，说明何时无法推出长期价值。
- [x] 形成下一轮 Agent 委托与可复跑证据，检查文档和工作区。

## 过程记录

- 2026-12-14 核对工作区状态、任务入口、原型经济与前轮证据，保留已有修改。
- 同日先登记 2A 消费与替代，再找可以把营地静养与精修反过来选的局面。追到敌方开炮、低血补刀和胜后回充。回到工坊复查，已找到能在相同路线补款并保留静养的办法。
- 事后试排的巨坝仅用于反证。新压力能淘汰多种旧阵，仍可用同一套交易覆盖两种敌情。建议下一轮试验一件用过的器物在什么情况下值得留下。用户确认的是继续研究，未作玩法采纳。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [研究提案](../../../../explorations/EXP-009-content-generation/choices.md) | 梳理如何判断局部取舍与长期分歧，附下一轮委托 | 对照实测及正式规则，proposal 地图收录 |
| [事前记录](../../../../explorations/EXP-009-content-generation/research/choice-plan.md) | 限定先验问题与后续筛选边界 | 复核 SHA-256 前缀 60B32C4006CAA090 未变 |
| [同类游戏取材](../../../../explorations/EXP-009-content-generation/research/choice-references.md) | 解释三种消费争议及可检验推论 | 核对玩家讨论与商店机制资料，未在原作重演 |
| [逐笔结果](../../../../explorations/EXP-009-content-generation/research/choice-results.md) | 记录原型结果、试排、反例与复跑方法 | 对照路径、节拍、交易、实际事件和回充，record 地图收录 |
| [消费对照](../../../../explorations/EXP-009-content-generation/prototypes/choice.cjs) | 重用实际行程，五种支出与两种后续消费方式 | Node 24 语法及 11 × 64 × 5 × 2 次行程运行通过 |
| [营地与补款](../../../../explorations/EXP-009-content-generation/prototypes/choice-study.cjs) | 用两份报价和交错节拍查验营地选择 | Node 24 语法、重跑、页面输入一致性通过，包含 9.508 秒败局 |
| [敌阵与替代](../../../../explorations/EXP-009-content-generation/prototypes/choice-rival.cjs) | 对调两件敌方器物，检查卖旧件、过渡件和起始件排布 | Node 24 语法、常规运行及 --layout 共 22,770 个单场布置通过 |
| [最后一次静养](../../../../explorations/EXP-009-content-generation/prototypes/choice.html) | 四个原有营地局面，选择后可拖动第二锤对比 | Edge 宽 1280、375、320 各核对 4 × 2 × 21 个结果与完整行程一致，交互和横向溢出检查通过 |
| [探索入口](../../../../explorations/EXP-009-content-generation/README.md) | 加第五轮入口，保留前四轮 | proposal 地图与链接通过 |
| [任务入口](../../README.md) | 登记 T-047，保留其他工作区修改 | index 地图、链接和 git diff --check 通过 |
| [本页](task.md) | 记录范围、进度及检查结果 | record 地图收录，npm run check 通过，29 项测试通过 |

没有真人试验、跨幕演练、正式数值调整、提交或推送。
