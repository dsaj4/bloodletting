---
title: EXP-011 · 分岔地图
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-18
page_order: 4
page_group: 起航
summary: 竖向地图保留地点图标，以脚下红色法阵标出当前位置，沿亮线查看可达分岔。
recent_change: 移除定位渡船和尾水，起点用菱形，落脚点保留原图标，过渡时光点沿路移动。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-18-scene-controls/README.md
---

# 分岔地图

[打开独立样本](index.html)　·　[当前画面](proofs/sigil.png)　·　[全部页面](../README.md)

## 目标与核心假设

让玩家看清当前分岔、可达路线和向上延伸的旅程。

### 构图与材质

纵向地图保留暗水、断拱、棘根和湿岸。航标、线与背景沿用同一档粗像素。冷色倒影随波纹横断。当前位置的图标下浮现一圈带尖角的红色法阵，位置与图标相对固定。其余航标的暖光收在可达处的水线。

### 操作与反馈

向上滚动、拖水面或拖铜坠查看后路。仅相邻亮起的节点可进，远处节点只预览。指向一条能走的路，路上的短箭头随之变亮。前往工坊等战外节点时，光点沿原路移动。回到地图后，法阵落在刚访问的图标下。

## 已知结论与未决问题

用户已明确保留当前地图。关底以外的淡痕只表示延伸，不生成额外节点。

审阅样本从 1A 后的 2A、2B 分岔开始。完整 Demo 有 18 个地点。开局尚未访问地点，法阵上方先用菱形。景物、法阵、路线与点击区随同一滚动位置变化。

- **编辑源件**　[estuary.js](../map/estuary.js) · [harbor.js](../map/harbor.js) · [marks.js](../map/marks.js) · [pixels.js](../src/pixels.js) · [marks.html](../src/marks.html) · [app.js](../src/app.js)
- **画面与记录**　[早期灯船](proofs/wake.png) · [原景物分层](proofs/layers.png) · [航标](proofs/marks.png) · [早期纵向滚动](proofs/pan.mp4) · [早期灰度](proofs/map-gray.png)
- **关联页面**　[战前整备](../prepare/README.md) · [调流工坊](../workshop/README.md) · [血契奇遇 · 试刃](../blade/README.md) · [回图与心血回充](../recharge/README.md)

## 退出与采纳条件

在底、中、顶三个位置检查粗像素航标、分岔与命中区域。滚动后能进亮点，点远端不扣资源。回充时依然可以选路。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/check.py --book`](../tools/check.py)
