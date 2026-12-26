---
title: 给出足够判断下一步的信息
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-15
summary: 从三款游戏的开发者回顾、玩家讨论和战报功能提取首击试玩约束，核实原型的金框、刻度与预览条件。
recent_change: 将即时后果、整场结果和事后可解释性分到不同的试玩环节。
change_record: docs/development/tasks/T-058-first-hit/task.md
---

# 给出足够判断下一步的信息

## 背景与固定输入

[上一轮](../width.md)知道分炉能做到什么。现在检验玩家能否在出手前读到必要的信息。以下引述均为转述，开发者回忆、玩家意见和已发布功能的证据强度不同。

## 执行过程与登记明细

| 参照 | 这次照着做什么 | 有意留下的判断 |
| --- | --- | --- |
| 《杀戮尖塔》的两位开发者在 [Ars Technica 访谈](https://arstechnica.com/video/watch/war-stories-slay-the-spire-war-stories/?c=series)中回顾，早期逐个点击敌人查看长段下一招，在多敌人下不利于一眼判断该攻还是该防 | 首击前不要求额外点选，不用悬浮说明覆盖可点器物。预计水线就在瓶子上 | 玩家仍需看自己准备释放的炉和另一座炉的位置 |
| 《小丑牌》的[出牌前算分讨论](https://steamcommunity.com/app/2379780/discussions/0/4201363889251039947/)里，有人想省去心算，有人乐于亲自估计。[Aftermath 的实玩评论](https://aftermath.site/balatro-the-long-dark/)也讨论了计算与未知结果的取舍 | 只显示这一下造成的平均水位变化，不预报完整连锁、推荐按键或宣布胜负 | 即便知道能淹过底排，还要决定是否等、来不来得及点、要不要换合炉 |
| 《背包乱斗》[0.9.11 更新](https://store.steampowered.com/news/posts/?enddate=1717750347&feed=steam_community_announcements)加入按角色与文字筛战斗记录，另有[玩家希望保留关键战斗供回看](https://steamcommunity.com/app/2427700/discussions/3/4035854410588005160/) | 先让两场自然打完，再比较首次出手、双炉启动、后续点击和双爪。操作者可自行保留整场输入 | 玩家回顾的解释单独记，不能倒填成第一次出手前的意图 |

## 实际结果与证据

[战斗信息规则](../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)与[实时对抗](../../../workspaces/gameplay-content/rules/06-realtime-combat-and-cross-bottle-interference.md)要求左右双瓶、战中无暂停和按住右键查看。核对三个具体位置。

- [game.js](../../../prototypes/first-playable/src/game.js) 中的整备说明会显示每行容量，器物详情显示合炉容量和进血情况。战中计时和底水只显示一位小数。鼠标左键按下先推进战斗，再尝试释放。右键查阅不会暂停。
- [art.js](../../../prototypes/first-playable/src/art.js) 的 layout 给己方宽瓶每格 67 个画布像素。刻度按整行画，frame 的上边描边中心向内收 3 像素，底水还带波纹。判断是否浸没需要对照瓶壁。
- [engine.js](../../../prototypes/first-playable/src/engine.js) 以每秒 120 步推进，比较真实底池和最高格对应的整行容量，保留数值误差容限。战前的满溢路径预演与战中这次释放的后果是两种问题。

## 局限与下一步

离线试验复用原绘图和战斗脚本，重做了整备、战中状态栏和复盘。阵型预先摆好，无整幕操作。B 组比 A 组多一条预计水线及其图例，可能使人更早注意到底水。不能把组间差异全归给线条样式。见[事前登记](first-hit-plan.md)和[复现](first-hit-results.md)。
