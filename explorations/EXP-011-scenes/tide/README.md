---
title: EXP-011 · 血契奇遇 · 听潮
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-19
page_order: 13
page_group: 战外节点
summary: 听潮以隔舟递灯表现第二次血契，分别展示两件赠物的原文及共同代价。
recent_change: 选中成对赠物会同时显示两件原文，保留一次立契与共同支付。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-19-handling/README.md
---

# 血契奇遇 · 听潮

[打开独立样本](index.html)　·　[当前画面](proofs/inscription.png)　·　[全部页面](../README.md)

## 目标与核心假设

听潮以隔舟递灯表现第二次血契，向玩家展示成对赠物与代价。

### 构图与材质

水面与船体隔开玩家和来物。以灯、手与沉入水面的暗影组织纵深，与试刃的正面祭台区分。

### 操作与反馈

两件赠物各自显示名称和完整效果。下方心血变化只结算一次。

选一组赠物，待托起后点印确认，也可放弃。结算后清点背包。仓满时完成整备再走。

## 已知结论与未决问题

保留隔舟递灯构图与选中后再确认的操作。分景与整局的候选组合可能不同。

固定入口承接圣所之后。两件物品与一次支付属于同一笔结算。演出、取消或跳过均不得额外改变余额。

- **编辑源件**　[item-text.js](../src/item-text.js) · [item-text.css](../src/item-text.css) · [ferry.js](../tide/ferry.js) · [tide.js](../tide/tide.js) · [studies.html](../tide/studies.html) · [journey.js](../src/journey.js)
- **画面与记录**　[选中原文](proofs/inscription.png) · [此前画面](proofs/tide.png) · [递灯](proofs/crossing.png) · [明度](proofs/balance.png) · [实录](proofs/tide.mp4)
- **关联页面**　[器脏圣所](../temple/README.md) · [血契奇遇 · 试刃](../blade/README.md) · [背包与瓶内整备](../pack/README.md)

## 退出与采纳条件

测试缺额、撤回、成对入仓和超额重排。固定样本取骨爪组合后余 38.33 L，核对两件均可见。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/tide-check.py`](../tools/tide-check.py)　[`node tools/tide-snapshot.cjs`](../tools/tide-snapshot.cjs)
