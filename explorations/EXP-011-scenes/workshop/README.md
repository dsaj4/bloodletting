---
title: EXP-011 · 调流工坊
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
page_order: 7
page_group: 战外节点
summary: 单击吊盘看器物原文和报价，双击同件购买，卷须将货送到台前。
recent_change: 商品选中后在报价下方显示完整效果，保留图标、价格和付款后余额。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# 调流工坊

[打开独立样本](index.html)　·　[当前画面](proofs/inscription.png)　·　[全部页面](../README.md)

## 目标与核心假设

看货、比较代价、换货和购买。把交易动作落在实物上。

### 构图与材质

吊盘陈列器物，台前留给验货和付款。怪物剪影隐入炉火，靠卷须显露轮廓。暗砖与台面木缝只在靠近炉口的地方反光。卷须沿弯曲方向留断续亮纹，抓取位置跟随货物轮廓。价格用凝血、心血图标和数字，减少常驻文字。

### 操作与反馈

检查台留下器物图标、价格和余额预览。下方同时显示名称与卡片原文，改选时一起更换。

单击货物选中并查看报价，也可拖到台前验货。双击同一件成交，无须再点付款图标。卷须把货送到台前，空盘升起。入仓反馈只在成交后出现，背包可以核对实物。慢点第二次仍停留在报价，Esc 收起。触屏双点同件。键盘聚焦货物后按一次回车或空格查看，再按一次确认。

## 已知结论与未决问题

用户要求保留交货顺序和炉火共生关系。分景只复现固定分岔，随机换货与可精修对象以 Demo 为准。

分景从 2A 固定货架开始。整局按当次货架和原始余额支付，右上悬环换货。锻台进入独立精修选择。

- **编辑源件**　[item-text.js](../src/item-text.js) · [item-text.css](../src/item-text.css) · [atelier.js](../workshop/atelier.js) · [market.js](../workshop/market.js) · [keeper.js](../forge/keeper.js) · [night.js](../src/night.js) · [voyage.js](../demo/voyage.js)
- **画面与记录**　[选中原文](proofs/inscription.png) · [此前画面](proofs/price.png) · [卷送途中](proofs/reach.png) · [原交货](proofs/delivery.png) · [早期卷送与锻造](proofs/workshop.mp4) · [早期灰度](proofs/shop-gray.png)
- **关联页面**　[分岔地图](../map/README.md) · [锻造与精修](../forge/README.md) · [背包与瓶内整备](../pack/README.md)

## 退出与采纳条件

2A 固定样本单击第三件仍有 12 凝血，双击后剩 4。切换目标、取消和缺额都不扣款。交货期间的连点与已售吊盘不得重复成交。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/check.py`](../tools/check.py)　[`python tools/demo-check.py elite`](../tools/demo-check.py)
