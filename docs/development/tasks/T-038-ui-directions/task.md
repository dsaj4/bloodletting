---
id: T-038
title: 战斗与整备界面的信息结构探索
kind: record
subtype: task
status: 已完成
review: 不适用
owner: 项目统筹与独立美术设计 Agent
updated: 2026-12-13
stage: 设计草案待用户审阅
summary: 独立美术设计 Agent 用同一场战斗的八个切片，比较操作区、时间尺和环形威胁三种界面结构。
recent_change: 交付 EXP-006 三稿和离线审阅页，标明环形稿的规则偏离，未采纳为正式设计。
change_record: docs/development/tasks/T-038-ui-directions/task.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与 T-034 本地收件
branch: codex/first-playable
---

# T-038 战斗与整备界面的信息结构探索

## 目标与范围

用户认为上一轮画面质量提高，各风格已趋稳定，下一步交给另一位美术设计 Agent 拓展 UI 结构与表现方式。由独立设计者负责 EXP-006，统筹负责本任务与导航。新设计限于探索，不替换现行构图、玩法和原型，不启动新一轮技术开发。

## 输入与依赖

[上一轮总览](../T-034-astra63-retry/overview.png) · [同题事件](../T-034-astra63-retry/B05.json) · [战斗与交互](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md) · [核心画面拆解初稿](../../../../workspaces/audiovisual-interaction/ui/core-scene-visual-breakdown.md) · [战前构图基准](../../../../workspaces/audiovisual-interaction/art/composition/README.md)。

## 完成条件与进度

- [x] 独立美术设计 Agent 接手，核对会话模型。
- [x] 呈现可直接比较的视觉方案、信息取舍、适用边界与后续设计问题。
- [x] 确认离线入口和关键画面可读，交付用户审阅。

## 过程记录

- 2026-12-13 新建无历史上下文的 art_direction，核实会话模型为 gpt-6.3-astra，推理强度 max。仅设计者可写 EXP-006。旧作品供观察，禁止转为生产素材。
- [设计说明](../../../../explorations/EXP-006-ui-directions/README.md) · [离线交互对照](../../../../explorations/EXP-006-ui-directions/index.html) · [4.8 秒双分支总览](../../../../explorations/EXP-006-ui-directions/overview.png)。药师窗将预警靠近操作处，刻时机把敌我事件排在同一时间尺，环颚用包围己方的亮齿表达倒计时。环颚改变左右分区并省略敌方完整水路，仅供探索。
- 统筹用 Edge 从本地文件打开，切换三稿各八个战局切片和六图对照，试用灰阶、视线图及对照跳转，未见脚本报错。在 1280、1440 和 390 像素宽度下检查单稿页面未横向溢出。检查只涉及审阅页，未验证实际战斗或真人读图效果。
