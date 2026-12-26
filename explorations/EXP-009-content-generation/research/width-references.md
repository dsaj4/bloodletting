---
title: 多给两列，玩家现在能用来做什么
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-14
summary: 用三款游戏的玩家讨论提取检查办法，区分占用空间、实际触发、兑现时机和提前投资。
recent_change: 把摆位、等待和当前战力转成宽瓶的三条实测要求。
change_record: docs/development/tasks/T-057-wide-bottle/task.md
---

# 多给两列，玩家现在能用来做什么

## 背景与固定输入

承接[幕间试选](../milestone.md)。上次能解释换心的理由，宽瓶仍缺一件值得提前准备的事。本轮选取三段针对具体决策的玩家讨论。帖子只用来提出问题，不能代表玩家总体，也不能替代本作的验证。

## 执行过程与登记明细

| 玩家在讨论什么 | 转成 Bloodletting 能做的检验 | 能推翻直觉的结果 |
| --- | --- | --- |
| [《背包乱斗》新手请人看第三局摆法](https://www.reddit.com/r/BackpackBattles/comments/1t5s6lg/3rd_run_in_how_bad_is_this_layout_what_items/)中，有人指出空置的加成位置，也有人解释为何特意让出某些位置 | 把宽瓶的空列从中间挪到一侧。数清进了几升、哪一件先满、伙伴何时也能动 | 摆得对称却接不到血，或塞满后合成一炉，反而失去第二次独立行动 |
| [《小丑牌》玩家追问空白券后续](https://www.reddit.com/r/balatro/comments/1rcvqo1/blank_voucher/)和[花钱后迟迟等不到额外槽位的经历](https://www.reddit.com/r/balatro/comments/1j9acj4/)，把取得资格、真的出现和来得及用区分开 | 用实际首奖约束库存，计入圣所到关底之间的快攻战。保留不拿副锤、拆掉副锤花钱精修两条路线 | 打赢关底省的时间可能早就花掉，或花钱能更早结束 |
| [《杀戮尖塔》玩家讨论何时拿壁垒等牌](https://www.reddit.com/r/slaythespire/comments/1xb11eh/when_should_you_draft_fnp_second_wind_andor/)时，提问者顾虑现有牌组能否及时发挥强牌的作用 | 在圣所列出手上已有的东西。允许旧瓶立即强化、换成单炉或收起一只杯，比较谁先挡住下一次威胁 | 玩家只凭旧瓶、少按一次，就能在相同威胁前完成任务 |

## 实际结果与证据

三条检验对应[底排与计时](width-results.md)、[离线演练](../prototypes/width.html)和[给内容设计者的要求](../width.md)。本作约束来自[瓶身条目](../../../workspaces/gameplay-content/content/items/bottles/BTL-0002-sanctum-belly-jar.md)、[流动与守恒](../../../workspaces/gameplay-content/rules/03-hydraulic-flow-and-conservation.md)、[合炉](../../../workspaces/gameplay-content/rules/04-vessel-merging-and-synergy.md)、[水位与浸没](../../../workspaces/gameplay-content/rules/05-water-level-and-submersion-ecology.md)。比较采用当前[关卡流程](../../../prototypes/first-playable/src/run.js)与[战斗实现](../../../prototypes/first-playable/src/engine.js)。本轮增加的计时与印记互换只在探索工具中有效。

## 局限与下一步

玩家愿意花时间摆阵，不等于他会喜欢连续点击。保留一个分炉赢和一个合炉赢的对照，先看玩家是否会根据局面改变自己的打法，再讨论操作负担。
