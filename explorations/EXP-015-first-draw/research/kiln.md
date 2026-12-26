---
title: 一炉两杯取材 · 谁拿走另一半
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-15
summary: 定点查阅三项系统、两份单作和两张实机图，核实五个外部参照，区分来源观察与战外玩法发明。
recent_change: 根据用户的炼金术例子重看可拆能力、空白、异形拼片和分配权，登记各自改变的一项设计。
change_record: docs/development/tasks/T-070-first-draw/task.md
---

# 谁拿走另一半

## 背景与固定输入

2026-12-15。用户希望给成熟的战斗配一套相对独立的战外玩法，举了《古神的炼金术》的例子。先在[任务](../../../docs/development/tasks/T-070-first-draw/task.md)里写下想让重复普通杯变得诱人的理由，再沿[共享库只读指南](../../../docs/research/gameplay-library-ref.md)回查。这里只记录能改变选择的材料。

## 执行过程与登记明细

共享库根目录为 `D:/yanzhou/docs/research/gameplay-library/`。查阅系统目录及对应机制、陷阱和案例，单作只取整备、操作和证据部分。下列每行后半句是我给 Bloodletting 的取舍。

- [借鉴 · SYS-diablo-loot-affix] 词条迁移要交代供体的下落，所以我让玩家同时看见两只完整的成品。
- [反用 · SYS-dice-pool-face-edit] 空白面也能参与构筑，我把白片留给下次重拼，绝不给它附加战斗收益。
- [避坑 · SYS-shop-reroll-econ] 预留与已拿到的东西容易混淆，分行李时一旦寄出，押上的旧物也得从手里消失。
- [避坑 · G-025-alchemortis §3.2、§3.4、四] 实机图 `games/evidence/G-025-alchemortis/02-alchemy-workspace.jpg` 中暂存、锅与右盘分处三处，我删掉需要来回搬运的独立碎片仓。
- [借鉴 · G-028-ribbit-rogue §四、§5.2] 实机图 `games/evidence/G-028-ribbit-rogue/05-forge-face-upgrade.jpg` 把骰面展开并标出改动，我让玩家在同一对杯上直接看出哪道接缝会封死。两骰换面来自库内文字，单张图只能看出改面界面。

## 实际结果与证据

以下按开发者、发行方或规则书原文核实。右栏都是我的推想。

| 作品与可核实的事实 | 留给本案的一处改变 |
| --- | --- |
| 《古神的炼金术》的 [Demo v0.29.0 公告](https://store.steampowered.com/news/app/3967230/view/1847920302243082)写明，Crystal Prismatica 能把一件物品的能力逐个取出，分别装进药剂。[Steam 社区原文](https://steamcommunity.com/app/3967230) | 拿走一项能力时，立刻给它找一片搭档。另一半的去向也必须当场想清楚。 |
| [《Dice Forge》发行方介绍](https://www.libellud.com/game/dice-forge/)中，玩家可以亲手换下骰面，改变之后会掷出的东西。 | 让手指挑一片实物，剩下两片当面合拢，玩家可以在脑子里先拼一遍。 |
| [《shapez 2》开发日志的 Progression Rework](https://store.steampowered.com/news/posts/?appids=1318690&enddate=1698329454&feed=steam_community_announcements)提到，交换半边的设备初期太难懂，团队把它和堆叠机的解锁顺序对调。 | 第一眼只教两杯互拼，别把连续拆杯当成入门必修。 |
| [《Patchwork Express》规则书第 2 页](https://lookout-spiele.de/wp-content/uploads/Patchwork_Express_Regeln_EN_WEB.pdf#page=2)允许转动布片，落下时不能重叠，终局空格扣分。 | 在 Bloodletting 让空格有保留价值，吹肩填进去的那一格原本可能是条水道。 |
| [《New York Slice》设计师访谈](https://beziergames.com/blogs/news/new-york-slice-designer-publisher-interview)中，Jeffrey Allers 谈到一人切分、其他人选择的设计。 | 我把选包交给换心后的自己，发现两次选择之间未必会改变主意。这个缺口让我淘汰了分行李。 |

## 局限与下一步

《古神的炼金术》的新闻直链在本次抓取中未完整展开，能力说明从 Steam 社区同标题公告正文核对，限该演示版。共享库截图只看了本地原图的缩览，未搬运。没有改写或同步外部库。

两杯同时出炉、白片留缝、同纹不能相拼、给旧杯吹肩以及向两条支路寄物，均为[本轮设想](../README.md)。这些参考只解释我为何作出取舍。玩家是否会为另一半犹豫，仍未确认。
