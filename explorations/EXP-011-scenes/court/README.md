---
title: EXP-011 · 养血庭
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
page_order: 10
page_group: 战外节点
summary: 在回充、扩容和淬炼中做取舍，选中淬炼对象时看完整效果与数值变化。
recent_change: 淬炼选择页补卡片原文，保留原有图标与精修数值对照。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# 养血庭

[打开独立样本](index.html)　·　[当前画面](proofs/inscription.png)　·　[全部页面](../README.md)

## 目标与核心假设

在回充、扩容和淬炼中做一次取舍，让选择与环境自然对应。

### 构图与材质

暗水庭院中的瓶、树上悬心和石台旧器各占一处。局部水纹、蛾与花瓣托住仪式动作，不盖住数值变化。

### 操作与反馈

点选旧器后，画面上方显示器名和原文，下方保留淬炼前后的数值变化。

选池中瓶回充，选树心扩容，选石台旧器淬炼。淬炼还要选目标。点勾印结算，重复点选或 Esc 取消，可直接离开。

## 已知结论与未决问题

用户认可养血庭效果。保持三件实物的位置与回图时的资源一致。

页面承接不同余血与仓中器物。满血样本可由画册底部进入。整局由当前 Run 判定可执行选项。

- **编辑源件**　[item-text.js](../src/item-text.js) · [item-text.css](../src/item-text.css) · [garden.js](../court/garden.js) · [court.js](../court/court.js) · [studies.html](../court/studies.html) · [rest-sample.js](../src/rest-sample.js) · [court-snapshot.cjs](../tools/court-snapshot.cjs)
- **画面与记录**　[选中原文](proofs/inscription.png) · [此前画面](proofs/court.png) · [三种选择](proofs/options.png) · [动作](proofs/care.png) · [实录](proofs/court.mp4) · [灰度](proofs/court-gray.png)
- **关联页面**　[血契奇遇 · 试刃](../blade/README.md) · [分岔地图](../map/README.md) · [器脏圣所](../temple/README.md)

## 退出与采纳条件

分别试满血和受损。确认一种后不能再次领取。点仓中旧器时可识别淬炼对象，离开后检查实际属性变化。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`node tools/court-snapshot.cjs`](../tools/court-snapshot.cjs)　[`python tools/check.py`](../tools/check.py)
