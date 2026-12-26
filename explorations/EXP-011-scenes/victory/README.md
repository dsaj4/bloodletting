---
title: EXP-011 · 胜利 · 潮落无声
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-16
page_order: 17
page_group: 终章
summary: 击败关底后让玩家看见潮退与前路，明确一局已经完成。
recent_change: 单列胜利 · 潮落无声的设计、交互边界、实现入口与验收依据，按当前仪式桌版管理。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-16-layout.md
---

# 胜利 · 潮落无声

[打开独立样本](index.html)　·　[当前画面](proofs/victory.png)　·　[全部页面](../README.md)

## 目标与核心假设

击败关底后让玩家看见潮退与前路，明确一局已经完成。

### 构图与材质

钟楼向外俯视圣堂，暖色落在钟与退潮露出的长堤。文字留在暗部，远景和交互物件分层。

### 操作与反馈

可跳过演出，点钟重播。回标题、重新开始和旅程记录始终在同一组位置。

## 已知结论与未决问题

当前胜利与失败是互相呼应的两幅构图，独立管理画面并共用出口。

整局由实际关底结果进入。独立入口复现一份通关样本。胜败共用终章交互与记录导出。

- **编辑源件**　[ebb.js](../victory/ebb.js) · [studies.html](../victory/studies.html) · [ending.js](../src/ending.js) · [ending.css](../src/ending.css) · [ending-sample.js](../src/ending-sample.js)
- **画面与记录**　[胜败两幕](proofs/finale.mp4) · [退潮](proofs/victoryreveal.png) · [两幕明度](proofs/tones.png)
- **关联页面**　[旅程记录](../ledger/README.md) · [失败 · 心跳止息](../defeat/README.md) · [标题主界面](../title/README.md)

## 退出与采纳条件

验证跳过、重播、查阅与重新开始。新局回到首层前，资源、记录和路线清空。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/ending-check.py`](../tools/ending-check.py)
