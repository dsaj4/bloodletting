---
title: 三款参照 · 积累什么时候值得兑现
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-14
summary: 从三款游戏的玩家复盘提取购买时机、最低投入和持有成本三种检验，界定 Bloodletting 可见信息。
recent_change: 将玩家对省钱、过渡件和变卖时机的分歧转成可用现有原型检验的条件。
change_record: docs/development/tasks/T-055-carryover/task.md
---

# 三款参照 · 积累什么时候值得兑现

## 背景与固定输入

[上轮](../habit.md)找到了可以忽略许多报价的通关计划。在拿这点批评一整局之前，先查玩家为什么会在眼前够用时继续精打细算。以下是 2026-12-14 查阅的具体复盘。每条发言说明一种可能的决策动机，不估计玩家群体占比，也不借用攻略给数值定标。

## 执行过程与登记明细

| 参照与具体分歧 | 这次怎样去查 |
| --- | --- |
| 《杀戮尖塔》有人在[首幕最后一次篝火前的店](https://www.reddit.com/r/slaythespire/comments/1l7wtek)面对好货仍想留钱。另一组[关于首幕进店的讨论](https://www.reddit.com/r/slaythespire/comments/1jzvjir)提到为了即将遇到的精英，单买一瓶药水省下的血就可能值回一次进店。 | 把同价精修从巨坝前移到巨坝后。允许保钱方完整复制早买方，核对付款后还相差多少心血，能否活着付钱。 |
| 《小丑牌》有玩家[硬攒到 25 常在第三底注出局，早花也走不远](https://www.reddit.com/r/balatro/comments/1wounyu/i_cant_seem_to_manage_economy/)。[租用和易腐牌的取舍](https://www.reddit.com/r/balatro/comments/1gssr8l)又出现临时拿来顶几轮再卖的用法。 | 把 30 凝血拆成五笔。找出哪一笔恰好能省一次受击，哪一笔只是更快结束战斗。别把担心将来不够花算作利息。 |
| 《背包乱斗》玩家在[何时买存钱罐、宝石盒](https://www.reddit.com/r/BackpackBattles/comments/1my2t17)的讨论中，有人看重早买，有人强调挤掉眼前战力，还有人在空间紧张时一次变卖转型。 | 先核对一只杯子在仓里究竟挤掉了什么。把直接折现、先拿再熔、真正上场分开，再用免费旧盾争同一位置。 |

## 实际结果与证据

这三种经验各有一个成立条件。推迟消费要能到达下家店。提早消费要在那之前改变至少一次结算。持有备件的代价要能指出具体错过的用途。同一批内容换个顺序，就可能改变三者的关系。

[地图规则](../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)承诺入本幕可看整幕连线、节点、精英和关底标签，普通敌人前瞻两层，整备时能看关键构筑并免费换阵。尚无依据让第一幕 6C 的玩家提前看到下一幕首战或首次工坊。本轮只比较固定决定的后果，不把先看完结果再挑出来的路线记为玩家有能力做的计划。

[成长规则](../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)给了战外熔解、换心等比例换算和底座回收。暂存仓的压力取决于已经有几件东西，数值采用[原型](../../../prototypes/first-playable/src/run.js)。上述讨论没有给本项目添加利息、租金或占格惩罚。

## 局限与下一步

玩家知道自己为什么舍不得花钱，是这三类讨论可借鉴的部分。脚本只能验证那种理由在这里有没有用。对照[登记](carry-plan.md)与[实测](carry-results.md)时，尤其留意哪些决定在当时只有执行者知道答案。
