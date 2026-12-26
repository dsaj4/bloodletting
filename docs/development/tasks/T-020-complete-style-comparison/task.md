---
id: T-020
title: 补齐十种风格的主体与器物生图对照
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-11
stage: 十风格对照交付
summary: 补齐七张风格卡的心脏、宽口瓶与器物生成稿，与既有三种方向组成可同屏审阅的十风格对照。
recent_change: 交付七种风格的 21 张生成原图、十风格对照板及回执，完成素材与链接核验。
baseline: ff032bd
branch: main
---

# T-020 十种风格的主体与器物生图对照

## 目标与范围

把剩余七种风格补到上一轮的心脏、宽口瓶、器物三类同题材比较。输出原图、分类对照与来源回执，供用户选择候选方向。

## 输入与依赖

- [十个风格方向](../../../../workspaces/audiovisual-interaction/art/style-cards/README.md)及各自的代表图与风格提示词。
- [T-019 三风格生图](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-ai-style-studies/README.md)的模型参数、形体参照、种子与九张已生成原图。

## 完成条件与进度

- [x] 补齐七种风格各三类原图。
- [x] 交付三张全十种风格同屏对照。
- [x] 核验出图、引用及回执，登记模型漂移与审阅状态。

## 过程记录

- [十风格对照及原图入口](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-full-style-comparison/README.md)。
- 本机运行 FLUX.2 Klein 4B，使用共同形体参照和各卡裁切的代表图。针对 S05、S06 的护盾杯口单独重跑，保留开口与盾标都清楚的一版。
- 三张对照板已目检，30 张原图通过解码与 SHA-256 核对。共同构图参照、种子、分辨率与采样设置和首轮对齐，新链接均可定位。全仓测试 22 项通过、1 项失败，失败项仍是 T-013 旧构图归档入口缺失。
