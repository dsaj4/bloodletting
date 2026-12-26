---
id: T-025
title: 独立第二版像素渲染路线调研
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-12
stage: 公开案例核验及单器物技术试样
summary: 比较四种美术和渲染路线，核对 GPT-6.3 Astra 公开案例，实测代码建模与低分辨率实时着色。
recent_change: 提交第二版路线建议及离线可调斜嘴导流皿，保留第一版原件，未启动新游戏工程。
baseline: a03c3fe 与 2026-12-12 工作树内的内容卡及前序调研
branch: codex/first-playable
---

# T-025 独立第二版像素渲染路线调研

## 目标与范围

用户反馈第一版图版感强、修改成本高，拟归档后独立重做，目标转向像素游戏并发挥代码建模能力。本次只在本任务与调研目录记录证据、制作技术试样、建议第二版方向。未移动或删除第一版，未改正式规则、原卡和基准。

## 输入与依赖

[第一版任务](../T-024-playable-build/task.md)、[渲染源码](../../../../prototypes/first-playable/src/art.js)、[斜嘴导流皿](../../../../workspaces/gameplay-content/content/items/vessels/VSL-0003-spouted-funnel-dish.md)、[前序像素管线调研](../../../research/pixel-art-pipelines/evaluation.md)。外部来源、方法与限制见[调研报告](../../../research/pixel-art-pipelines/t025/report.md)。

## 完成条件与进度

- [x] 识别首版编辑瓶颈，分开标明官方 6.3 案例、其他版本与本地实测。
- [x] 比较四条候选路线，提出推荐组合、适用边界和下一步验证问题。
- [x] 验证单件 Blender 可编辑源、重导出、断网交互、三档像素尺寸与还原。

## 过程记录

- 2026-12-12 在本机 Blender 4.5.5、Edge 上运行。修正重导出时误清空场景的问题，重新从已保存的模型连续导出，网格文件哈希相同。脚本默认保护已有源件。详见[实测与局限](../../../research/pixel-art-pipelines/t025/report.md)。
- 技术试样只用于路线评估。是否采用方案、第二版视觉定稿、第一版归档与独立开发均分开处理。
