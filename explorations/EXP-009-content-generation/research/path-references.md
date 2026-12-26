---
title: 多拿一份奖励，值得走哪条路
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-14
summary: 对照杀戮尖塔黑星、小丑牌跳过盲注与背包乱斗历史生存模式，核对改道的收益、机会成本和知情时点。
recent_change: 分开追查谁想冒险、哪一站先付钱和真正能选择的时点。
change_record: docs/development/tasks/T-050-reward-paths/task.md
---

# 多拿一份奖励，值得走哪条路

## 背景与固定输入

[上轮实验](offer-results.md)已经有一条能放弃战利品照样通关的行程。这次先查熟手为什么还会绕道，特别留意选择的时点。以下两段玩家讨论只提供可供验证的理由，第三例引用的是历史版本。

## 执行过程与登记明细

| 参照 | 有用的分歧 | 在 Bloodletting 里如何查 |
| --- | --- | --- |
| 《杀戮尖塔》的[黑星讨论](https://www.reddit.com/r/slaythespire/comments/vo33xi/daily_slay_the_spire_discussion_50696_black_star/)和[玩家对风险的争论](https://www.reddit.com/r/slaythespire/comments/1djpra0) | 打赢精英可以多得遗物。有人愿意多找精英，有人担心在获得收益前缺少战力，地图又不一定支持。 | 分开查本来就能打、拿了才敢打、打完才多拿的东西。6B 胜后才给的加固和掉落，不能帮已经死在 6B 的人。 |
| 《小丑牌》[何时愿意跳过盲注](https://www.reddit.com/r/balatro/comments/1q9o4c2/how_often_are_yall_skipping_blinds/) | 有人手里有 Throwback 且得分已有保证时会跳。另一些玩家更重视少打一轮带来的经济和进店损失。 | 先做出一条熟手愿意保留的路线，再检查新件能补上哪一笔收入、哪一次购物或哪个战斗缺口。 |
| 《背包乱斗》[0.3.5 官方补丁](https://store.steampowered.com/news/posts/?enddate=1690117415&feed=steam_community_announcements) | 这个历史版本在十胜时可以结算，也可以进入生存模式继续尝试更高奖励。 | 分别统计保住原目标与愿意继续挑战。玩家对额外战利品的兴趣留给观察，不能直接指定每局都要多打精英。 |

## 实际结果与证据

对照[地图规则](../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[节点与交易](../../../prototypes/first-playable/src/run.js)、[界面情报](../../../prototypes/first-playable/src/game.js)与[敌方配置](../../../prototypes/first-playable/src/cards.js)。

- **3B** 能看到 5B 是快攻割裂、6B 是高防圣坝、8A 是重炮浸潮。6A 只显示常规遭遇。精英胜后先领战利品，再取一次加固。尚不知道 4A 圣所哪颗心有额外加成。
- **4A** 才揭开 6A 的快攻标签，也能看到圣所加成。换心会按比例向下取整保留当前心血，并得 8 凝血。保留原心选加固则增加上限。这里已经要为下一战做准备。
- **5A** 进店才见货。离开后可选 6A 或 6B，再无工坊。**5B** 先打快攻，胜后可去 6B 或 6C。选了 5A，不能因为买不到想要的东西又去 6C。选了 5B，不能先花 6C 的钱打 5B。
- **6B** 过关后可再加固，本轮取上限加 6 L。当前一幕只有 7A 和 8A，后得的凝血没有购物机会。本轮将 6B 三选一放弃，避免知道未来会掉什么。上限增长也不直接回 6 L。
- **战前** 可以看敌阵再调整摆法。快攻有一把刃会等到自身心血低于 20 才动，详情见[战斗实现](../../../prototypes/first-playable/src/engine.js)。这一内部数值只用于复盘，领奖时不假设玩家已经知道。

## 局限与下一步

这两种示例局的 6A 情报相同。对照能排除两局敌人不同，不能据此测出玩家第一次看见情报时会怎样改变想法。真人演练须先记下原意，分别在看到战利品、看到圣所和进店时再记一次。参见[逐路记录](path-results.md)。
