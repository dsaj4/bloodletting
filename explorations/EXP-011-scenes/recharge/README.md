---
title: EXP-011 · 回图与心血回充
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-16
page_order: 16
page_group: 战后
summary: 离开战后节点时，把本场实际回充量告诉玩家，并保持地图可操作。
recent_change: 单列回图与心血回充的设计、交互边界、实现入口与验收依据，按当前仪式桌版管理。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-16-layout.md
---

# 回图与心血回充

[打开独立样本](index.html)　·　[当前画面](proofs/recharge.png)　·　[全部页面](../README.md)

## 目标与核心假设

离开战后节点时，把本场实际回充量告诉玩家，并保持地图可操作。

### 构图与材质

沿用当前地图，在地名位置短显增量，左上角悬心同步搏动。避免额外的复盘面板。

### 操作与反馈

普通战领取后或精英馈赠结束后触发。可以立即滚动或点下一站。进入新节点时清除旧提示。

## 已知结论与未决问题

用户指定仅提示心血回充。各战的详细记录统一留在终章书册。

这是地图上的瞬时状态。提示只读取本局报告的实际回充，心血已由原型结算。直达入口通过首战领取流程复现提示。

- **编辑源件**　[app.js](../src/app.js) · [scene.css](../src/scene.css) · [voyage.js](../demo/voyage.js) · [loot.js](../loot/loot.js)
- **画面与记录**　[回图实录](proofs/recap.mp4) · [搏动](proofs/beat.png) · [消隐](proofs/clear.png) · [精英回图](proofs/elite-beat.png)
- **关联页面**　[战利品](../loot/README.md) · [精英馈赠](../bonus/README.md) · [分岔地图](../map/README.md) · [旅程记录](../ledger/README.md)

## 退出与采纳条件

核对正常、接近上限、回充为零及提前离开。固定样本顶部应显示 +33 L，余额 51.33 L。背包往返不重播。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/return-check.py`](../tools/return-check.py)　[`python tools/demo-check.py motion`](../tools/demo-check.py)
