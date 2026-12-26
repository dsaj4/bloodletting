---
title: 敌人提出的问题，玩家能提前准备多少
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-15
summary: 从三组玩家讨论和原型情报时点提取对精英、反制与可用替代方案的评审办法。
recent_change: 将战利品、分路、重摆与实时反应分开取证，避免拿未来结果支持提前选择。
change_record: docs/development/tasks/T-061-four-clicks/task.md
---

# 敌人提出的问题，玩家能提前准备多少

## 背景与固定输入

[巨坝与工坊的旧行程](path-references.md)已经核对了哪些情报属于地图，哪些要进站才看见。本轮专查 5B 快攻后的决定。以下是三个玩家讨论中的分歧，不代表开发者意图、真实匹配规则或玩家占比。

## 执行过程与登记明细

- [《杀戮尖塔》玩家讨论第一幕精英](https://www.reddit.com/r/slaythespire/comments/kpbuqo)。有人为哨卫准备群攻，为乐加维林留成长，也有人更看重对几个敌人都管用的快速输出。拿来检验巨坝时，让所有玩家先试手头最稳的通用解。只有临时换装真的解决某种额外压力，才记为专门应对。
- [《小丑牌》玩家争论植物盲注](https://www.reddit.com/r/balatro/comments/1d4gq1p/the_plant_fair_or_not/)。一些人认可它让人考虑人头牌以外的出路，另一些人担心看到了威胁也找不到补救。要分别核对提前知道、拿得到针对物、是否有别的办法。对巨坝，事前能否拿到穿盾与战中能否等盾退是两个问题。
- [《背包乱斗》玩家讨论连续遭遇克制自己的对手](https://steamcommunity.com/app/2427700/discussions/0/836124807123821087/)。发帖者描述受挫，回帖中有人提出记忆偏差。只拿这个争论提醒我们，不能从几次高记忆度的失败推断匹配有问题。这里固定敌人逐局比较，同时报告能绕开和能通过的分母。

## 实际结果与证据

| 当时 | 能做的决定 | 不能拿来提前判断的证据 |
| --- | --- | --- |
| 5B 结算 | 看这次三选一，知道后面是工坊或高防巨坝，能查看首领威胁 | 6B 的战利品、未进店的货架、未来输入 |
| 6B 战前 | 检查实际摆位，允许重摆或留仓 | 不得因为现在才看见具体坐标，回头改 5B 奖励 |
| 6B 战中 | 当前护盾可见，主动查看器物可读蓄水。模拟用一位小数读数 | 下一次危险的准确秒数只用于复盘 |
| 7A 和 8A | 查看当前心血、强化和器物，决定休整、重摆 | 这一局下一次实际按到的时间，不能提前拿来推荐强化 |

参照[地图规则](../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[信息契约](../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)及原型的[情报与物品显示](../../../prototypes/first-playable/src/game.js)、[护盾与水量绘制](../../../prototypes/first-playable/src/art.js)、[奖励与站点实现](../../../prototypes/first-playable/src/run.js)。实测见[逐段核对](four-results.md)。

## 局限与下一步

[离线页](../prototypes/four.html)在第一段常驻展示大炉水量且允许暂停，第二段开始前让人挑选真实奖励。两段目的不同。不能把演练页的操作成功率当作原战斗的初见理解率。
