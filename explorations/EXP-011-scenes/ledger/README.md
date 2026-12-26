---
title: EXP-011 · 旅程记录
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-18
page_order: 19
page_group: 终章
summary: 用航标回看本局的逐站入场资源与逐战结果，保留原有记录导出。
recent_change: 账页新增航标选择、键盘浏览和触屏布局，更新多战及首战落败样本。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-18-scene-pass/README.md
---

# 旅程记录

[打开独立样本](index.html)　·　[当前画面](proofs/route.png)　·　[全部页面](../README.md)

## 目标与核心假设

为终章提供可选的路线回顾、逐战摘要和本局记录导出。

### 构图与材质

书页覆盖终章暗部，沿途航标像印章一样横排在纸上，站号下方留一行显示该站的入场资源。战斗摘要在下方逐行排列。合上后回到原有胜败画面。

### 操作与反馈

点结局书册或按 I 打开。默认读最后一站。指向或聚焦航标预览，点按或回车选定，左右键换站。战斗站点亮相应行。点合上或 Esc 返回。导出下载本局 JSON。

## 已知结论与未决问题

记录是可选操作，不在普通战回图时强制出现。胜负两侧共享一份记录展示逻辑。

画册入口读取现有胜利样本。完整试玩从同一个 Run 取得种子、地点、访问记录与战斗。入场心血和凝血直接取自各次访问记录，不用相邻差额推测消费。导出用于回放，不能恢复为游戏存档。

- **编辑源件**　[ending.js](../src/ending.js) · [ending.css](../src/ending.css) · [voyage.js](../demo/voyage.js) · [demo-replay.cjs](../tools/demo-replay.cjs)
- **画面与记录**　[选中听潮](proofs/route.png) · [首战落败](proofs/stop.png) · [原通关样本](proofs/victorylog.png)
- **关联页面**　[胜利 · 潮落无声](../victory/README.md) · [失败 · 心跳止息](../defeat/README.md) · [回图与心血回充](../recharge/README.md)

## 退出与采纳条件

检查一战落败和多战通关。逐战行数、路径与下载内容相符。回放器验证战斗，导航和交易另由浏览器实测。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/ending-check.py`](../tools/ending-check.py)　[`node tools/demo-replay.cjs`](../tools/demo-replay.cjs)
