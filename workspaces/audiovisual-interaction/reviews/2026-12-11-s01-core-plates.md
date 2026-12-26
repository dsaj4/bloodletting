---
title: S01 审图 · 心瓶、器物与战斗反馈
kind: record
subtype: review-board
status: 待审阅
review: 待审阅
updated: 2026-12-11
summary: 汇集银白铜版蚀刻首批五张设计板及同风格细节对照，包含战前与战中读图样张。
recent_change: 交付独立心脏、宽口瓶、器物 PNG，以及战前水路和战中预警两张样张。
change_record: docs/development/tasks/T-018-s01-core-art-plates/task.md
---

# S01 核心美术设计板

## 背景与固定输入

以 S01 银白铜版蚀刻作为本轮试做风格。沿用银白刻线、深色留空与朱红液体。主体和相同组件的尺度、开口位置固定，细节对照集中在血管、箍件、瓶壁和器物状态。战前参考巨心宽口瓶灰度基准，战中按同一对峙机位单独绘制示意。 [出图简报](../ui/core-scene-visual-breakdown.md) · [S01 卡](../art/style-cards/s01-silver-copperplate/README.md) · [灰度基准](../art/composition/README.md)

## 执行过程与登记明细

| 设计板 | 可评审的问题 |
| --- | --- |
| [01A · 心脏](../art/style-cards/s01-silver-copperplate/runs/t018-core-sheets-s01/01a-heart-studies.png) | A 开放血管、B 双束银箍、C 尖端护环。对比哪种血管和心尖能在小尺寸读出，并使主注水口最清楚。 |
| [01B · 宽口瓶](../art/style-cards/s01-silver-copperplate/runs/t018-core-sheets-s01/01b-bottle-studies.png) | A 圆肩标准壁、B 折面加固、C 双箍加重。固定 5×5 网格、瓶高和宽口中心。 |
| [02 · 器物与圣物](../art/style-cards/s01-silver-copperplate/runs/t018-core-sheets-s01/02-vessel-studies.png) | 六件，含分流杯两种细节、导流皿左右嘴、骨锤横竖占格，以及圣徽、骨爪与护盾杯的状态变化。 |
| [03 · 战前拖放与水路](../art/style-cards/s01-silver-copperplate/runs/t018-core-sheets-s01/03-prep-flow.png) | 用 A 款心瓶。双格悬停、左侧接续和右侧泄底，同页另有融框与一格空隙、圣徽安全与淋血对照。 |
| [05 · 战中预警与回应](../art/style-cards/s01-silver-copperplate/runs/t018-core-sheets-s01/05-combat-telegraph.png) | 用 A 款心瓶。敌炉起手、点击护盾杯、攻心命中三帧，同页附强灌下轨和合并炉逐格回亮。 |

## 实际结果与证据

5 张 PNG 已解码，宽均为 1600 px，版高随内容变化。检查了全尺寸、战前主画面 480 × 270 缩略和战中三帧的缩小排布。修整了竖放骨锤的朝上开口、瓶内网格边界和护盾杯触发后的入底路径。

使用本地 SVG 路径绘制，PNG 由本地 Edge 栅格化，页面资源请求已禁用。路径、颜色、网格、标签和状态可从同一源件修改后再出图。 [绘制源文件](../art/style-cards/s01-silver-copperplate/runs/t018-core-sheets-s01/draw_plates.py) · [执行回执与校验值](../art/style-cards/s01-silver-copperplate/runs/t018-core-sheets-s01/result.json)

## 局限与下一步

风格及 A/B/C 细节按审阅稿登记。战中为静态分镜，预警计时、左键热区与实际快节奏读图待原型验证。水位生态完整连续稿沿用原出图简报中的第 04 组。
