---
id: T-077
title: Agent 开工通知与自动整理提交
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Bloodletting 开发总控
updated: 2026-12-19
stage: 条文和模板已更新，改前改后对照无新增失败
summary: 将开发前通知总控、分批整理和自动本地提交接入 Agent 入口、工作区流程与任务模板。
recent_change: 已写入开工通知、自动本地提交和冲突处理要求，核对改前与改后链接和测试结果。
change_record: docs/development/tasks/T-077-agent-workflow/records/2026-12-19-workflow.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 加本地既有工作副本
branch: codex/first-playable
---

# T-077 Agent 开工通知与自动整理提交

## 目标与范围

用户要求在工作区规范中写明开工时通知开发总控，并自动整理提交。本批只改根 AGENTS、协作约定、工作区日常流程、任务模板、任务索引和本任务。保留此前工作树上的其他改动，不批量收录历史成果。

## 输入与依赖

- [AI 入口](../../../../AGENTS.md)、[协作约定](../../../governance/collaboration.md)、[工作区日常流程](../../../governance/workspace-workflow.md)、[任务模板](../../../templates/task.md)和[任务索引](../../README.md)。
- 2026-12-19 13:05 已核对分支、暂存区及本任务涉及的既有差异。总控本人在指定对话承接，已在本对话说明范围，无需给自己发送消息。

## 完成条件与进度

- [x] 明确开工通知对象、时点、必要信息与无法送达时的处理。
- [x] 明确整理、检查、自动本地提交、冲突处理与远端操作的边界。
- [x] 复核工作区和本批拟提交内容，单独提取本任务的 7 份文档改动。

## 过程记录

- 开工前在总控对话给出条文草案。[逐文件变化与检查](records/2026-12-19-workflow.md)列出本次隔离验证和原有失败。实际提交号及复核结果随交付回复报告。
