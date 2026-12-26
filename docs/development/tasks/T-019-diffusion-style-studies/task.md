---
id: T-019
title: 核心美术生图与风格对照
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-11
stage: 生图与审阅对照交付
summary: 用本地扩散模型重做核心设计图，固定对象与取景，对照铜版蚀刻、暗黑手绘和烛光像素。
recent_change: 交付十一张模型生成原图与三张风格对照板，登记参考、模型参数和输出摘要。
baseline: ff032bd
branch: main
---

# T-019 核心美术生图与风格对照

## 目标与范围

用图像模型生成心脏、宽口瓶与器物的设计图，以可辨认的绘制差异支持选风格。第 03 组战前拖放与第 05 组战中预警沿用原简报的关键读点，用生成稿试表现。

## 输入与依赖

- [出图简报](../../../../workspaces/audiovisual-interaction/ui/core-scene-visual-breakdown.md)与[灰度基准](../../../../workspaces/audiovisual-interaction/art/composition/README.md)。
- [首批造型研究](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-s01-core-plates.md)用作共同造型参照。风格输入分别取 S01、S03、S08 的画风和既有同构图图样。

## 完成条件与进度

- [x] 完成本地模型推理并保存十一张独立生成原图。
- [x] 心脏、瓶身和器物各有同题材的三风格对比，并补齐第 03、05 项的 S01 视觉样图。
- [x] 出图回执可查实际参考、提示词、种子和文件校验值。

## 过程记录

- [三种风格的审阅入口](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-ai-style-studies/README.md)。
- FLUX.2 Klein 4B 在本机 NVIDIA Vulkan 设备推理，项目图片就地读取。核对三类对象的素材形体，重跑 S01 器物以修正斜嘴与骨爪。
- 图像已目检。瓶内格数与局部 UI 仍需要以交互规则校验，动态体验未运行。
- 复核十一张原图和三张对照板、相对链接、模型回执的输入与输出 SHA-256。同一对象三张图的构图输入与种子一致。全仓检查为 22 项通过、1 项失败，失败仍由 T-013 已缺失的历史构图入口触发。
