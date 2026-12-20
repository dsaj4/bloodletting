---
id: T-076
title: 第一幕 Demo 版本与跨任务协作
kind: record
subtype: task
status: 进行中
review: 不适用
owner: Bloodletting 开发总控
updated: 2026-12-20
stage: 器物文案第二版已同步，第六轮美术在独立工作树试作
summary: 总控维护第一幕试玩版本、专项分工和交接复核，区分当前开发稿、独立美术试验与固定对照。
recent_change: 当前器物有声版为 1e83a553c8850489。第六轮美术从 899a382 接手，仅使用第五轮样机对照。
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-20-item-handoff.md
baseline: af304bd 加本地器物有声版 1e83a553c8850489，固定对照 7bea36b97d487c83
branch: codex/first-playable
---

# T-076 第一幕 Demo 版本与跨任务协作

**[当前交接 · 器物文案与美术试验](records/2026-12-20-item-handoff.md)**　·　[血流接入](records/2026-12-20-flow-handoff.md)　·　[视觉专项初始分工](records/2026-12-19-visual-studies.md)

## 目标与范围

用户指定本对话负责 Demo 版本维护、指导 Agent 协作、避免冲突和版本不一致。总控维护本任务、Demo 统筹台账、导航和独立检查工具。场景与内容源件由各自对话负责，不代为决定玩法或发布版本。

T-078 已完成血流接入，T-075 已同步器物说明。T-079 第六轮只在自己的工作树试作。总控本轮只写本任务记录和验证证据，保留现行入口和原固定试玩。

## 输入与依赖

- [工作区日常流程](../../../governance/workspace-workflow.md)与[版本基准](../../../governance/baseline.md)。本批登记本地试玩情况，不升级正式基准。
- [T-078](../T-078-flow-3d/task.md) 的第三轮样机为 `codex/flow-3d` 上的 `544a5d9`。专项进度在其独立工作树中维护。主工作树的四个开发文件与已验证的固定试玩分开核验。

## 完成条件与进度

- [x] 识别现行整局、内容试用、声音派生和独立原型，核查共享写入点。
- [x] 建立可复用的只读检查和交接入口，实测一致与过期两种情况。
- [x] 登记初次交付的输入输出摘要、验证、遗留差异和下一次核对条件。
- [x] 确认 T-066 交接版本、T-078 本轮写入范围和固定试玩保护范围。
- [x] 复核接入后四个开发入口、战斗结算、器物与声音来源，确认原固定文件未变化。[血流接入清单](records/2026-12-20-flow-demo.json)
- [x] 复核文案第二版的开发入口和第五轮美术参照，登记第六轮工作树。[当前比对清单](records/2026-12-20-wording-demo.json)

## 过程记录

- 2026-12-20 14:54 总控直接承接[文案与美术版本核对](records/2026-12-20-item-handoff.md)，T-079 的新旧工作树未出现交叉写入。
- 2026-12-20 总控直接承接本批协调及只读复测。已收到 T-078 扩大范围补报，按用户授权回执一次。详见[总控交接与复测](records/2026-12-20-flow-handoff.md)。
