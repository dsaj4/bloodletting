---
title: EXP-011 · 锻造与精修
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
page_order: 8
page_group: 战外节点
summary: 先选器物读完整效果，再比较精修数值和价格，双击同一效果开炉。
recent_change: 区分当前效果和精修后的数值，补固定样本与整局内页的对看。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# 锻造与精修

[打开独立样本](index.html)　·　[当前画面](proofs/inscription.png)　·　[全部页面](../README.md)

## 目标与核心假设

让玩家通过吞入、激活和吐还，读懂选中器物发生了改造。

### 构图与材质

炉口与怪物共享黑形。嘴只在吞吐时露出，密集铭文受躯干和卷须轮廓裁切。火光从前后两层包住剪影。卷须的亮部顺着受力方向延伸，弯折处露出背光面，避免一排等距亮鳞盖住货物。

### 操作与反馈

整局上方显示选中器物的名称与完整效果，下方显示本次预览的数值变化和费用。

整局点锻台后，先选上排器物，单击下排精修图标查看效果与余额变化。双击同一效果直接开炉。切换器物会清除已选效果。缺额时留在内页，Esc 收起。卷须随后把器物送入口中，铭文亮起，吐出后送回台前。

## 已知结论与未决问题

用户提出怪物与熔炉伴生、口部吞吐和密集铭文。不得让符文悬成独立屏幕面板。

此前报价图取自整局的锻造内页。分景固定一件旧器，进入时已选中，双击锻台可看演出。多件选择与暂存件精修请在整局中检查。确认时沿用原器物身份与已有强化。

- **编辑源件**　[item-text.js](../src/item-text.js) · [item-text.css](../src/item-text.css) · [kiln.js](../forge/kiln.js) · [keeper.js](../forge/keeper.js) · [maw.js](../forge/maw.js) · [inscriptions.js](../forge/inscriptions.js) · [market.js](../workshop/market.js) · [atelier.js](../workshop/atelier.js)
- **画面与记录**　[选中原文](proofs/inscription.png) · [此前画面](proofs/quote.png) · [吞入](proofs/swallow.png) · [亮起](proofs/glow.png) · [吐还](proofs/return.png) · [原版多件选择](proofs/forge.png)
- **关联页面**　[调流工坊](../workshop/README.md) · [背包与瓶内整备](../pack/README.md)

## 退出与采纳条件

单击任何效果都应留在内页，余额不变。双击后检查吞入、满身点亮、吐还各帧。核对余额与改造效果只变一次，缺额无法提交。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/check.py`](../tools/check.py)　[`python tools/demo-check.py elite`](../tools/demo-check.py)
