---
title: EXP-011 · 仪式手册
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-18
page_order: 3
page_group: 起航
summary: 用三页插画讲解心、瓶、器物和路线，末页标明红色法阵与交易手势。
recent_change: 统一皮面书封、铜包角与内页装订，避开页码，更新地图及工坊示意。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-18-scene-controls/README.md
---

# 仪式手册

[打开独立样本](index.html)　·　[当前画面](proofs/leaf-1.png)　·　[全部页面](../README.md)

## 目标与核心假设

在标题中解释心、瓶、器物和路线。战中图鉴补充单件细节。

### 构图与材质

标题手册以纸页和实物插图为主体。铜包角与缝线沿用书封的磨损，页底饰线在页码两侧断开。末页的双刃下画出与地图相同的红色法阵。战中图鉴沿用仪式桌器物的轮廓。

### 操作与反馈

在标题翻页、回翻、合上。第三页说明选路、单击看报价和双击确认。原版整备的图鉴可以逐件查阅，战斗中按住右键查阅当局器物。

## 已知结论与未决问题

标题手册和战中图鉴服务于不同场合。说明文字留在阅读层，避免回流到地图和商店。

本页直达标题手册。实战整备的手册与图鉴由只读原型提供数据，图像通过战斗模型接入。

- **编辑源件**　[folio.js](../manual/folio.js) · [front.js](../title/front.js) · [front.css](../title/front.css) · [table-models.js](../combat/table-models.js) · [ritual-build.cjs](../tools/ritual-build.cjs)
- **画面与记录**　[第二页](proofs/leaf-2.png) · [第三页](proofs/leaf-3.png) · [战中图鉴](proofs/catalog.png)
- **关联页面**　[标题主界面](../title/README.md) · [战前整备](../prepare/README.md)

## 退出与采纳条件

三页顺序完整，无缺图。合上回到原画面，战前图鉴的 26 项画布均有内容。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/title-check.py`](../tools/title-check.py)　[`python tools/demo-check.py table`](../tools/demo-check.py)
