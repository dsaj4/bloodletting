---
title: 三款参照 · 做决定的那一刻知道什么
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-14
summary: 提炼三款游戏的公开取舍，并核对地图信息、换心预览与后续未知内容。
recent_change: 把事前判断、兑现时间和能否一直固定选择分开，明确幕间的最小试算条件。
change_record: docs/development/tasks/T-056-milestone/task.md
---

# 三款参照 · 做决定的那一刻知道什么

## 背景与固定输入

[此前的对照](carry-results.md)已知部分战果随通关库存而变。这次查玩家在开奖前会根据什么改主意。下列公开玩家复盘于 2026-12-14 查阅。仅借用各自讨论的具体局面，不统计群体偏好，也不把发帖时的游戏版本视为现行规格。

## 执行过程与登记明细

| 游戏与局面 | 对 Bloodletting 的问题 |
| --- | --- |
| 《杀戮尖塔》一位玩家纠结于[咖啡滤杯与处理初始牌](https://www.reddit.com/r/slaythespire/comments/1o4tnys)，事后即使拿滤杯打得顺，仍认为当时可能更应该改造旧牌，因为他不能预知后续补救。[何时拿异蛇之眼](https://www.reddit.com/r/slaythespire/comments/1ihv8sp)的讨论又给出牌组厚度、抽牌需求和大牌等现有线索。 | 两个人最后都活下来，谁的理由在当时成立？记录当时的心血、手里已有的器物和正在放弃的东西。 |
| 《小丑牌》一位玩家已有高分对子组合，[担心在隐形小丑兑现前就输，或卖错该保留的牌](https://www.reddit.com/r/balatro/comments/1vmmc56/should_i_buy_invisible_and_if_so_how_to_cull/)。 | 如果要等下一间店才能解决，把店放到第二战以后再试一次。玩家现在有钱和玩家现在能补强分开记录。 |
| 《背包乱斗》[职业分支选择讨论](https://www.reddit.com/r/BackpackBattles/comments/1biq7zq)里，有人会预定方向，也有人看手里已经有什么。甚至同一个人会因不同职业的前期玩法相似程度改变策略。 | 让习惯一辈子选同一件的玩家也有好打法，再看读仓库能多解决哪类局面。只统计分支点选比例会漏掉取舍理由。 |

## 实际结果与证据

- [地图规则](../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)承诺进入本幕后看本幕连线、节点、精英和关底标签，普通遭遇前瞻两层，进入战斗时才展示详细特征。规定非终幕关底胜利后大幅回充并选择高阶心脏或瓶身。未发现选择前已经可查下一幕两战的承诺。
- [首幕范围](../../../workspaces/demo-planning/01-first-playable.md)停在第一幕。[试配节点](../../../workspaces/gameplay-content/content/locations/first-playable.md)和[运行实现](../../../prototypes/first-playable/src/run.js)能提供换装结果、圣所标记和工坊。借用它们构造两件候选。预览数字属于本次测试给决策者看的材料，尚未定为幕间界面。
- [常搏凡心单卡](../../../workspaces/gameplay-content/content/items/hearts/HRT-0001-steady-heart.md)页尾仍把换心按比例或绝对值列作未决。[现行整备规则](../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)明确等比例换算，原型也有实现。本次遵循系统规则和原型，保留原文件差异。计算先用实际未舍入的心血，再显示小数，避免临界处差 1。
- 遇敌后依然可以免费换阵。这次先固定进场前承诺的打法，再另查有权临场换阵或取另一条路时损失是否仍然存在。未知的工坊、标签和后续操作不进入基础选择函数。

## 局限与下一步

参照说明怎样问一个清楚的问题。[事前登记](milestone-plan.md)与[复查记录](milestone-results.md)检查在本作中能得到怎样的答案。脚本没有看到真人决定，也没有验证高阶候选已经成型。
