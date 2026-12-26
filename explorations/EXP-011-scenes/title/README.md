---
title: EXP-011 · 标题主界面
kind: proposal
subtype: exploration
status: 待审阅
review: 待审阅
updated: 2026-12-18
page_order: 2
page_group: 起航
summary: 无人圣堂以悬心和主印开局，铜钟控制声音，皮面手册解释操作。
recent_change: 重绘钟身、钟舌与书封，让金属、压纹和书页与烛光下的桌面一致。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-18-scene-controls/README.md
---

# 标题主界面

[打开独立样本](index.html)　·　[当前画面](proofs/binding.png)　·　[全部页面](../README.md)

## 目标与核心假设

在空无一人的圣堂开局，让玩家认出放血仪式的悬心与金属器物。

### 构图与材质

高窗和烛光框住祭台。中央悬心、标题字形和台前开关组成一条垂线。画面中不出现人像。左侧铜钟的拱纹、厚口和钟舌各自受光，右侧手册以暗红压纹皮、铜扣和旧纸页呼应桌面。两件都按场景的像素尺度绘制。

### 操作与反馈

点祭台开始游戏。点铜钟切换声音，听铃时钟舌随之摆动，静音时斜纹留在钟身上。吊坠控制减弱动效与全屏。手册在原景打开。从地图返回时主操作显示继续旅程。

## 已知结论与未决问题

无人构图已按复审意见保留。续局只覆盖当前页面。

标题与地图共用本页进度。翻书、切换声音或退出手册都不消耗局内资源。

- **编辑源件**　[front.js](../title/front.js) · [front-art.js](../title/front-art.js) · [front-type.js](../title/front-type.js) · [front.css](../title/front.css) · [reliquary.js](../title/reliquary.js) · [studies.html](../title/studies.html)
- **画面与记录**　[早期入场实录](proofs/entrance.mp4) · [早期明度](proofs/tones.png) · [继续旅程](proofs/resume.png)
- **关联页面**　[仪式手册](../manual/README.md) · [分岔地图](../map/README.md)

## 退出与采纳条件

从地图返回标题再继续，位置、背包和资源应保持。减弱动效可立即过场，窄屏下手册和主按钮可点。

在 EXP-011 目录复核，涉及整局时先按[组装说明](../README.md)重建。

[`python tools/title-check.py`](../tools/title-check.py)
