---
id: T-074
title: 第一幕音效与配乐
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 音频 Agent
updated: 2026-12-18
stage: 主版与退潮版均已离线实测，候选声音与混音待用户审听
summary: 第一幕两份独立有声试玩、原创配乐、动作与环境音、分轨试听、首战实录和浏览器验证。
recent_change: 交付 11 首配乐、55 个动作音效和 5 条环境循环。核对 5 条路线、15 场战斗和两份原版的关键画面。
change_record: docs/development/tasks/T-074-first-act-audio/records/2026-12-18-audio.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 及本地 T-066 图册与整局
branch: codex/first-playable
---

# T-074 第一幕音效与配乐

## 目标与范围

用户委托只负责游戏音效和 BGM，场景创作独立进行。只写本任务目录和 `workspaces/audiovisual-interaction/ui/audio/`。读取已有离线游戏，在音频目录组装可试玩版本。场景的输入、构建、原图、交互和玩法由原任务维护，不回写上游，不修改公共入口，不自行提交、合并或发布。

## 输入与依赖

- [图册](../T-066-scene-art/records/2026-12-18-baseline/index.html)八章，以厚玻璃、暗木、骨、金属和悬心对应声音。对照[战中基准](../../../../workspaces/audiovisual-interaction/art/baseline.md)与[进战演出](../T-066-scene-art/records/2026-12-18-arrival/README.md)。
- [图册所指整局](../T-066-scene-art/records/2026-12-18-pack/demo.html)起始 SHA-256 前 16 位 `ee805804fd80162b`。另核对[退潮时分 56 件器物版](../T-066-scene-art/records/2026-12-18-ebb-tide-items/demo.html)。
- [任务入口](../../README.md)、[工作区流程](../../../governance/workspace-workflow.md)、[文档职责](../../../governance/document-contract.md)及[视听与交互工作区](../../../../workspaces/audiovisual-interaction/README.md)。

## 完成条件与进度

- [x] 读取指定图册，检查 Git 状态、已有声音入口和改前检查结果，明确写入边界。
- [x] 原创配乐、场景音与操作音效可[单独试听](../../../../workspaces/audiovisual-interaction/ui/audio/index.html)，可直接打开[整局](../../../../workspaces/audiovisual-interaction/ui/audio/demo.html)或[退潮时分](../../../../workspaces/audiovisual-interaction/ui/audio/ebb-tide.html)。
- [x] 铜铃与战中静音共用状态，音乐与音效可分别调节，已检查入场跳过、快速切场与重开。
- [x] 解码 71 个文件并检查接缝、峰值和可复现性。核对空目录独立试玩、两种浏览器、5 条路线及首战实录。

## 过程记录

- [声音规格与重装方法](../../../../workspaces/audiovisual-interaction/ui/audio/README.md) · [实测记录](records/2026-12-18-audio.md) · [首战实录](records/first-battle.mp4)
- [音频、路线与浏览器结果](records/audio-checks.json)。首次读取后，场景仍在独立更新。实际用到的两份本地 HTML 以记录内的完整摘要为准。
- 全仓 `npm run check` 前后均因规则 02 的来源审阅状态有 6 项并行工具测试失败。音频任务未修改该规则或测试，未合并、推送或发布。
