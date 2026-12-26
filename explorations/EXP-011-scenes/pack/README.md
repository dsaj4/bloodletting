---
title: EXP-011 · 背包与瓶内整备
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
page_order: 12
page_group: 战外节点
summary: 整理瓶内与暂存器物，按选中实例查看完整效果、移动手感与合炉预演。
recent_change: 拿起后原位留影，手势决定轻摆，合法放置短促回弹。选中即读原文，S 或小钟切换动作声。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# 背包与瓶内整备

[打开独立样本](index.html)　·　[当前画面](proofs/inscription.png)　·　[全部页面](../README.md)

## 目标与核心假设

围绕主背包摆放、旋转、验器和熔解，同时预览合炉与水路。

### 构图与材质

主背包为主体，右侧集中暂存袋与详情。同一件器物在两处保持接近的大小。让格架、共边和来流比装饰更醒目。

### 操作与反馈

选中后，图标下方直接显示完整效果。实战已精修的数值另列。拖动时原位留暗印，器物轻摆，格子只表示将要占用的位置。松手后落定，碰到冲突或取消则归位。右上小钟与 S 键共用声音开关。

战外按 B 开合。点选后点空格或直接拖放，R 或 Q 旋转，U 撤回，Shift+U 重做，I 查详情。熔解单独确认。

## 已知结论与未决问题

用户认可主背包与右栏的布局。原版的战前桌沿整备单独管理，战前撤回键为 Z。现行整局在地图整理后直接进战。

入口为购入两件后的固定样本。换窄瓶后的强制整备另有样本。当局重复器物按实例识别，旋转和退仓保留精修。

- **编辑源件**　[handling.js](handling.js) · [foley.js](../src/foley.js) · [item-text.js](../src/item-text.js) · [item-text.css](../src/item-text.css) · [refit.js](../pack/refit.js) · [trunk.js](../pack/trunk.js) · [studies.html](../pack/studies.html) · [bloodlines.js](../src/bloodlines.js) · [objects.js](../src/objects.js) · [pack-sample.js](../src/pack-sample.js)
- **画面与记录**　[选中原文](proofs/inscription.png) · [此前画面](proofs/pack.png) · [物件比例](proofs/size.png) · [布局](proofs/bench.png) · [灰度](proofs/tones.png) · [实录](proofs/pack.mp4)
- **关联页面**　[分岔地图](../map/README.md) · [器脏圣所](../temple/README.md) · [战前整备](../prepare/README.md)

## 退出与采纳条件

检查窄瓶、宽瓶、合炉和圣物射线。溢出时禁止带超额暂存退出。确认撤回能还原位置、方向和资源。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/pack-check.py`](../tools/pack-check.py)　[`node tools/pack-snapshot.cjs`](../tools/pack-snapshot.cjs)
