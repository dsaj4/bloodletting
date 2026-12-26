---
id: T-012
title: 像素美术技能与制作管线多轮评估
kind: record
subtype: task
status: 已完成
review: 不适用
owner: Codex
updated: 2026-12-09
stage: 调研交付
summary: 横向评估 18 个像素美术项目及可编辑交付证据，并给出 Bloodletting 的本地风格确定方案。
recent_change: 补充排除云端后的第一阶段建议，明确构图、画风和跨画面可读性的验收范围。
baseline: ff032bd
branch: main
---

# T-012 像素美术技能与制作管线多轮评估

## 目标与范围

扩展像素美术候选，比较风格、创作、编辑、动画、地图、验收和导出的覆盖边界。主要成果写入调研目录，任务页维护范围与验证状态。

## 输入与依赖

- 参考 [T-005 技能调研](../T-005-pixel-art-skills/task.md)、[T-010 单血瓶试做](../T-010-single-vessel-style-trial/task.md)与 [T-011 A-Lucious 源码调研](../T-011-alucious-pixel-art-research/task.md)的工作副本。
- 仓库固定输入为 `ff032bd`。外部证据包括上游文档、锁定版本的源码、案例清单和公开二进制样本。

## 完成条件与进度

- [x] 扩展候选并区分制作管线、云工具和单环节技能。
- [x] 追查六条优先管线的创建、复用、验证、导出和部署边界。
- [x] 核对可取得的公开 `.aseprite` 产物，区分真源件、精灵表元数据与项目包。
- [x] 给出 Bloodletting 可比较的试制范围和证据标准。
- [x] 补充本地构图与风格确定的推荐方案。

## 过程记录

- [18 项横向评估及证据表](../../../research/pixel-art-pipelines/evaluation.md)。本轮读取五份公开 `.aseprite` 的文件头、帧表和块结构。第三方工具安装、启动、联网生成和引擎导入未运行。
