---
title: 三选一，先查玩家何时能知道什么
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-14
summary: 从杀戮尖塔的取牌统计、小丑牌的先开包争议与背包乱斗的分轮供给，确定奖励对照的时点和对象。
recent_change: 核对领奖与熔解界面，区分熟手记忆、看得见的条件和揭晓后才有的替代。
change_record: docs/development/tasks/T-049-reward-offers/task.md
---

# 三选一，先查玩家何时能知道什么

## 背景与固定输入

上轮的[过渡件](../retirement.md)会在工坊变成现金。同一份奖励若有三件物品，既可能值得研究哪件适用，也可能只值得数钱。选三个能改变本轮实验做法的外部例子，来源各有不同用途。

## 执行过程与登记明细

| 参照 | 能从来源中确认的内容 | 这次怎样用 |
| --- | --- | --- |
| [《杀戮尖塔》开发者谈平衡数据，Game Developer](https://www.gamedeveloper.com/design/how-i-slay-the-spire-i-s-devs-use-data-to-balance-their-roguelike-deck-builder) | Giovannetti 分别关注给出选择时玩家会不会拿、获胜牌组里多常见。两项统计的分母不同。 | 增加第三项核对。拿完即卖、放仓、带上但没触发、有触发且撤掉会改变战局，逐步分开。通关时仍在场的器物也可能没有贡献。 |
| [《小丑牌》玩家比较 Photograph 与 Ride the Bus](https://www.reddit.com/r/balatro/comments/1xm81wt/is_this_the_ultimate_decision_for_balala_players/) | 有人按早期成长选公交，有人提出先看小丑包里有什么，出现 Hanging Chad 会改变对照片的判断。这是一段玩家争论。 | 先核实有没有“再看一眼”的机会。能先查到的线索可用于当场选择。拿完才能看见的东西只能据实改计划。不能用这段讨论推断普遍偏好。 |
| [《背包乱斗》0.9.20 技能更新，2024-09-20](https://store.steampowered.com/news/posts/?enddate=1726823662&feed=steam_community_announcements) | 该版在第 4 和第 10 轮各有技能三选一，有分别限定于两轮的技能，也有重复进入两个池的技能，信息面板可查。 | 同一件东西可以改变出现时机和同场对手。先保持总出现次数与各手卖价结构不变，试换同场对手，看“至少给到一件能用的”和“值得按局面重选”是否一起改善。 |

前两种观察分别帮助建立记录和解释决策，第三种证明阶段性供给有实际先例。三款游戏都没有为 Bloodletting 给出合适的阈值、概率或权重。

## 实际结果与证据

核对 [游戏界面](../../../prototypes/first-playable/src/game.js)的 `loot`、`card`、`forge` 和[流程实现](../../../prototypes/first-playable/src/run.js)的 `reward`、`arrange`、`recycle`、`stock`。器物信息来自[本地清单](../../../prototypes/first-playable/src/cards.js)。

- **3B 领奖时**能见战后余血和回充、已发的凝血、三件的容量或圣物标记与说明、放弃给 5。常规领奖卡没有熔价。把最贵一件拿走是熟手记价的对照，演练页提供可选提示。两次的血量来自实际打法差异。
- **钱什么时候到手**要分开。放弃直接到账。拿走先进暂存仓，精英祝福后可从地图进整备熔解，或带到工坊再决定。熔解按原价一半。临时超仓要在确认整备、开战前处理。这两个实例不需靠超仓套利。
- **前路和未来掉落**要分开。按[地图情报范围](../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)，精英与关底威胁、前两层常规敌情可提前看。抵达 3B 能规划走 5A 工坊或经 5B 快攻，不能把 6A 的具体常规敌情、5A 货架或 6A 奖品算作已经看见。指定经 6A 是复核行程。到 4A 再看路线、在 6A 战后再决定换件是合法的后续动作。
- **知道交易惯例**也不等于知道货架。放血位按当前实现从 8 至 11 号抽一件，花 7 L 买下，四件均能熔得 6。实验让熟手据此筹款，无须预知是哪一件。若货架规则变动必须重跑。

## 局限与下一步

材料选择服从[事前问题](offer-plan.md)，没有抽样估算玩家意见。后续真人观察先保留现有文案，让玩家自行说明看见了什么，再对一部分人给出熔价提示。如果提示只提高按价拿的比例，仍须检查多赚的钱有没有替他们多买到一次精修。见[路线与供给实测](offer-results.md)。
