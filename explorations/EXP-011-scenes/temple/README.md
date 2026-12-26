---
title: EXP-011 · 器脏圣所
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-16
page_order: 11
page_group: 战外节点
summary: 比较现役与候选心瓶，决定保留、转印或换装，并处理格架变化。
recent_change: 单列器脏圣所的设计、交互边界、实现入口与验收依据，按当前仪式桌版管理。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-16-layout.md
---

# 器脏圣所

[打开独立样本](index.html)　·　[当前画面](proofs/temple.png)　·　[全部页面](../README.md)

## 目标与核心假设

比较现役与候选心瓶，决定保留、转印或换装，并处理格架变化。

### 构图与材质

两掌呈现候选，胸前悬现役器物。星印、轮盘和烛光提示强化归属，实物位置明确区分现役与候选。

### 操作与反馈

先选心或瓶，再选替代物，点勾印提交。可回退或离开。换装后进入背包重排，越界件退仓。

## 已知结论与未决问题

此页管理换装决策。格内拖放与退仓超限由背包页管理。

价格、转印条件与换装结果取自当前旅程。避免用样本值代替当局数据。仓位超限时先调整，再返回地图。

- **编辑源件**　[temple.js](../temple/temple.js) · [apse.js](../temple/apse.js) · [glass.js](../temple/glass.js) · [studies.html](../temple/studies.html) · [rite.js](../src/rite.js)
- **画面与记录**　[交换](proofs/swap.png) · [整备](proofs/fit.png) · [对比](proofs/contrast.png) · [实录](proofs/temple.mp4)
- **关联页面**　[养血庭](../court/README.md) · [背包与瓶内整备](../pack/README.md) · [血契奇遇 · 听潮](../tide/README.md)

## 退出与采纳条件

检查保留、换心、窄瓶退仓与转印。换心按当局比例更新，换瓶后每个器物实例都能在格架或暂存袋中找到。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/temple-check.py`](../tools/temple-check.py)　[`python tools/demo-check.py elite`](../tools/demo-check.py)
