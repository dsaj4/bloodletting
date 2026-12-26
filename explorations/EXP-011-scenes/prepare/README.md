---
title: EXP-011 · 战前整备
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-16
page_order: 5
page_group: 战斗
summary: 开闸前读懂敌我、瓶内格架、合炉和接血路径。
recent_change: 单列战前整备的设计、交互边界、实现入口与验收依据，按当前仪式桌版管理。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-16-layout.md
---

# 战前整备

[打开首层实战入口](index.html)　·　[当前画面](proofs/prep.png)　·　[全部页面](../README.md)

## 目标与核心假设

开闸前读懂敌我、瓶内格架、合炉和接血路径。

### 构图与材质

手从两边入画，放下瓶身、翻掌托心、挂稳后退出。心尖只轻搏。格架内显示虚线预演，控制与暂存槽贴桌沿。

### 操作与反馈

本入口以种子 24 打开完整试玩，开始后选第一层双刃。空格可跳过入场。拖动摆放，右键旋转，Z 撤回。点开闸进入实战。

## 已知结论与未决问题

开场采用样稿的 6.4 秒，属于本版节奏选择。减弱动效直接进入整备。

拿起、悬停和绘制共用 rack 与 layout。窄瓶和宽腹瓶的横向、纵向格距不同。物件越界或相撞时应返回，超出暂存限制时先收回。

- **编辑源件**　[ritual-controls.js](../prepare/ritual-controls.js) · [table-models.js](../combat/table-models.js) · [table-flow.js](../combat/table-flow.js) · [table-live.js](../combat/table-live.js) · [ritual.css](../combat/ritual.css)
- **画面与记录**　[托心](proofs/hands.png) · [合炉](proofs/join.png) · [旋转](proofs/turn.png) · [宽窄瓶同桌](proofs/tall.png)
- **关联页面**　[分岔地图](../map/README.md) · [双瓶实战](../combat/README.md) · [背包与瓶内整备](../pack/README.md) · [仪式手册](../manual/README.md)

## 退出与采纳条件

将上方血刃杯移至左下角，再把护盾杯上移与骨锤共边。检查预览同步、旋转后双格拾取、撤回和开闸前无活血。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/demo-check.py table`](../tools/demo-check.py)
