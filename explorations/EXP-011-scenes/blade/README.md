---
title: EXP-011 · 血契奇遇 · 试刃
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
page_order: 9
page_group: 战外节点
summary: 试刃先验看赠物的完整效果与心血代价，再决定是否立契。
recent_change: 将赠物说明移到画面左侧，让出悬心、赠物与血印的位置。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# 血契奇遇 · 试刃

[打开独立样本](index.html)　·　[当前画面](proofs/inscription.png)　·　[全部页面](../README.md)

## 目标与核心假设

试刃让玩家在未知赠物与心血代价之间决定是否立契。

### 构图与材质

圆形暗景只微亮，内部暗流遮住断续的反光，仿佛内侧有东西移动。视线最终回到托起的悬心与血印。

### 操作与反馈

托起赠物时在画面左侧显示名称与完整效果。撤手后一起收起。

点赠物开始仪式，再点血印确认。按 Esc 可撤手，门可离开。确认前只预演代价。

## 已知结论与未决问题

用户已用隐约凝视取代独立眼睛。不要再叠画具象眼球或整屏闪光。

背景轮廓来自共用暗景，动效限制在原圆内。减弱动效仍能区分待选、已托起和确认。

- **编辑源件**　[item-text.js](../src/item-text.js) · [item-text.css](../src/item-text.css) · [oath.js](../blade/oath.js) · [umbra.js](../blade/umbra.js) · [night.js](../src/night.js) · [journey.js](../src/journey.js)
- **画面与记录**　[选中原文](proofs/inscription.png) · [此前画面](proofs/heart.png) · [立契过程](proofs/oath.png) · [圆景细节](proofs/detail-disk.png) · [仪式实录](proofs/oath.mp4) · [灰度](proofs/heart-gray.png)
- **关联页面**　[分岔地图](../map/README.md) · [养血庭](../court/README.md) · [血契奇遇 · 听潮](../tide/README.md)

## 退出与采纳条件

固定 2B 样本从 51.33 L 变为 45.33 L。撤手不扣，余额不足不能提交，离开后检验赠物和地图后继。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/check.py`](../tools/check.py)
