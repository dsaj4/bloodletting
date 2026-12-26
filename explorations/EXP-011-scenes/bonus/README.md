---
title: EXP-011 · 精英馈赠
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-16
page_order: 15
page_group: 战后
summary: 精英战领取完毕后，在心与瓶之间选择一项额外强化，或直接走。
recent_change: 单列精英馈赠的设计、交互边界、实现入口与验收依据，按当前仪式桌版管理。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-16-layout.md
---

# 精英馈赠

[打开独立样本](index.html)　·　[当前画面](proofs/bonus.png)　·　[全部页面](../README.md)

## 目标与核心假设

精英战领取完毕后，在心与瓶之间选择一项额外强化，或直接走。

### 构图与材质

延续敌桌与血泊。左右分置悬心与瓶身，将选择焦点从战利品移到强化目标。

### 操作与反馈

选心或瓶后点勾印，点门放弃这次强化。画册有精英战后入口，可从倾倒开始复看。

## 已知结论与未决问题

分景直达样本先通过正常选择收下第一件。心血上限、瓶身行容量各自生效，不在本页重复付费。

该页与战利品共用领取逻辑。前一步已入仓的器物不受放弃影响，确认或退出后再提示回充。

- **编辑源件**　[loot.js](../loot/loot.js) · [loot-sample.js](../src/loot-sample.js) · [app.js](../src/app.js) · [voyage.js](../demo/voyage.js)
- **画面与记录**　[灰度](proofs/bonus-gray.png) · [选心](proofs/heart.png) · [选瓶](proofs/bottle.png)
- **关联页面**　[战利品](../loot/README.md) · [回图与心血回充](../recharge/README.md)

## 退出与采纳条件

依次检查心、瓶和放弃。前一笔奖励保持，强化只执行一次，回图无中途结算页。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/loot-check.py`](../tools/loot-check.py)　[`python tools/return-check.py`](../tools/return-check.py)
