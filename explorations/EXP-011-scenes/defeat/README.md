---
title: EXP-011 · 失败 · 心跳止息
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-16
page_order: 18
page_group: 终章
summary: 在任意战斗败北后表现心跳停止和沉落，保留复看记录与重开的出口。
recent_change: 单列失败 · 心跳止息的设计、交互边界、实现入口与验收依据，按当前仪式桌版管理。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-16-layout.md
---

# 失败 · 心跳止息

[打开独立样本](index.html)　·　[当前画面](proofs/defeat.png)　·　[全部页面](../README.md)

## 目标与核心假设

在任意战斗败北后表现心跳停止和沉落，保留复看记录与重开的出口。

### 构图与材质

由水下向上看。冷色微光透过水面，悬心最后搏动，玻璃破裂、链条松脱，碎片与气泡分向漂移。

### 操作与反馈

点画面跳过，点沉心重播。与胜利页保持相同的回标题、重开和书册操作。

## 已知结论与未决问题

画面单独维护。出口行为与记录格式由共享终章逻辑管理。

独立入口为第一层失败样本。实际试玩中保留失败所在地点、交战历史与本场结果，败北不发战利品。

- **编辑源件**　[hush.js](../defeat/hush.js) · [ending.js](../src/ending.js) · [ending.css](../src/ending.css) · [ending-sample.js](../src/ending-sample.js)
- **画面与记录**　[断链](proofs/defeatstrike.png) · [明度](proofs/defeatgray.png) · [首战落败](proofs/loss-end.png)
- **关联页面**　[旅程记录](../ledger/README.md) · [胜利 · 潮落无声](../victory/README.md) · [标题主界面](../title/README.md)

## 退出与采纳条件

在首战右路不主动施法，核对心血归零后进入败北。导出后返回标题，下一次开始应创建新旅程。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/ending-check.py`](../tools/ending-check.py)　[`python tools/demo-check.py loss`](../tools/demo-check.py)
