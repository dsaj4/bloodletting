---
id: T-018
title: S01 心瓶、器物与交互设计板
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-11
stage: 本地设计图交付
summary: 固定 S01 试做心脏、宽口瓶和器物的独立设计板，复用到第 03、05 组交互样张。
recent_change: 交付五张 PNG、可复现绘制源和回执，完成全尺寸与关键画面缩略复核。
baseline: ff032bd
branch: main
---

# T-018 S01 心瓶、器物与交互设计板

## 目标与范围

对主要画面主体分别出图，在单一风格内并排对照细节。复用同一套心瓶和器物造型，画出战前拖放与战中预警的静态样张。

## 输入与依赖

- [T-017 出图简报](../../../../workspaces/audiovisual-interaction/ui/core-scene-visual-breakdown.md)和[当前灰度稿](../../../../workspaces/audiovisual-interaction/art/composition/README.md)。
- [S01 风格卡](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/README.md)与[同构图审阅](../../../../workspaces/audiovisual-interaction/reviews/2026-12-10-three-style-compare.md)。

## 完成条件与进度

- [x] 心脏与宽口瓶分别出图，每张含三种细节试法。
- [x] 器物独立出图，含六件同尺度设定及功能或状态对照。
- [x] 交付第 03 组战前水路和第 05 组战中预警。
- [x] 五张图在本地生成，登记图像校验值、复现源件与审阅入口。

## 过程记录

- [审图页及五张原图](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-s01-core-plates.md)。
- 使用本地 SVG 绘制与 Edge 导出。图像解码、尺寸、全尺寸检查及关键画面缩略检查通过。动态预警与点击体验仍需可玩验证。
- 输入、成图和源文件的 SHA-256 与回执一致，本轮文档引用可定位。全仓测试 22 项通过、1 项失败，失败项为 T-013 的历史构图入口缺失，与 T-017 检查一致。
