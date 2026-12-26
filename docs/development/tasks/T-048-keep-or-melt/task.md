---
id: T-048
title: 用过的破甲骨锥还值得留下吗
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 已交付器物去留研究、离线演练、交易搜索和下一轮委托，未变更正式玩法
summary: 接续消费取舍，检查骨锥在同一工坊的去留理由、提前领奖和同款重购。区分购买选择与临场换摆。
recent_change: 完成 288 种离线安排、两份限定交易搜索、384 对同款复核和两条原版路线对照。
change_record: explorations/EXP-009-content-generation/research/retire-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与第一幕原型、EXP-005、EXP-009 本地工作副本
branch: codex/first-playable
---

# T-048 用过的破甲骨锥还值得留下吗

## 目标与范围

用户确认继续深入[上一轮的委托](../../../../explorations/EXP-009-content-generation/choices.md)。以同一目标比较卖、留、临时使用与替代。优先研究真实路线，允许在 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 内单列设计试验。维护本页和[任务总入口](../../README.md)。正式规则、内容、原型与其他任务只读，不组织派工、不采纳、不发布。

## 输入与依赖

- [明牌情报与地图](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[整备与熔解](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[第一幕工作副本](../../../../prototypes/first-playable/README.md)。
- [前次记录](../../../../explorations/EXP-009-content-generation/research/choice-results.md)和[前次换位对照](../../../../explorations/EXP-009-content-generation/prototypes/choice-rival.cjs)。

## 完成条件与进度

- [x] 查证同类游戏中的过渡、放弃和保留理由，写清选择发生时可见的线索。
- [x] 对齐前半局，检查成对行程、实际付出、重新获得和固定替代，追到关底。
- [x] 提交可复跑记录与可先选后看的局面，整理适用范围、反例与下一轮委托。
- [x] 检查文档入口、工作区和演练。

## 过程记录

- 2026-12-14 核对根入口、任务入口、模板、Git 状态和 T-047 结论，保留已有修改。
- 同日先跑原约定和 6C 旧路，再用盾接锤起手检验放血余量。仅在独立试排里对调 6B 两件器物，另给连续补盾提示。原版两路能靠同一买法达标。加入试排后，可见提前多回收一点的做法把选择推迟到战前。
- 已区分曾经上场、持有原件和仍能使用同一能力。用户确认的是继续研究。器物采纳、规则修改和后续奖励方案均未确认。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [判断与委托](../../../../explorations/EXP-009-content-generation/retirement.md) | 新增过渡器物评价与奖励选择委托 | 核对原型、试排与真人证据边界，proposal 收录 |
| [事前登记](../../../../explorations/EXP-009-content-generation/research/retire-plan.md) | 固定目标、真实路线、已知事实和替代范围 | SHA-256 前缀 268429989EA508AD 未变 |
| [三款参照](../../../../explorations/EXP-009-content-generation/research/retire-references.md) | 提炼删牌、等待与刷新前留货的检查问题 | 阅读玩家讨论，未在原作重演 |
| [逐程记录](../../../../explorations/EXP-009-content-generation/research/retire-results.md) | 公开初始对照、事后筛选、替代办法与限制 | 对照脚本输出及原型事件，record 收录 |
| [行程](../../../../explorations/EXP-009-content-generation/prototypes/retire.cjs) | 复用 Run，记录每笔售卖和精修 | Node 24 检查及 16 种安排在三种敌情各 64 组通过 |
| [交易搜索](../../../../explorations/EXP-009-content-generation/prototypes/retire-scan.cjs) | 限定购买种类，搜索达标账单与可替代摆法 | 307 与 371 张账单，合计 7,265 次行程核账通过 |
| [复核](../../../../explorations/EXP-009-content-generation/prototypes/retire-audit.cjs) | 比较时刻、前史、试排、重购与重新获得 | 默认、--controls、--identity 均通过。384 对同款实战及入场账一致 |
| [演练计算](../../../../explorations/EXP-009-content-generation/prototypes/retire-lab.cjs) | 从首战跑完各局，逐格核对心血与消费 | 18,432 次生成后独立重跑，相同输出 |
| [演练数据](../../../../explorations/EXP-009-content-generation/prototypes/retire-table.js) | 离线使用的 288 组汇总，含代表节拍的出手 | 与重算结果逐字相同，语法通过 |
| [骨锥的下一战](../../../../explorations/EXP-009-content-generation/prototypes/retire.html) | 三个目的地、三种去留、领奖和交易对照 | Edge 宽 1300、390、320 各检查 288 种选择，核对重置、换路、结果和横向溢出 |
| [探索入口](../../../../explorations/EXP-009-content-generation/README.md) | 接入第六轮，保留前五轮 | proposal 地图和链接通过 |
| [任务总入口](../../README.md) | 新增本任务入口，保留此前工作区更改 | index 地图与 git diff --check 通过 |
| [本页](task.md) | 记录范围、进展及验证结果 | record 地图收录，npm run check 通过，29 项测试通过 |

未进行真人试验、正式三幕验收、本地提交或推送。
