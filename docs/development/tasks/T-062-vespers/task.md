---
id: T-062
title: 暮祷 · 战斗美术候选与同帧审阅
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 美术与技术美术
updated: 2026-12-15
stage: 第八稿、同帧图、短片与源件包已交付，待用户决定采纳范围
summary: 在独立探索中完成八轮实绘和同帧复核，推荐暮祷第八稿，保留原稿、上轮留稿及失败方向。
recent_change: 交付离线回放、八轮审画、无声短片和可编辑源件包，完成反向定位与原始输入检查。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 及磁盘上 T-041 已确认画面
branch: codex/first-playable
change_record: docs/development/tasks/T-062-vespers/records/2026-12-15-checks.md
---

# T-062 暮祷 · 战斗美术候选与同帧审阅

## 目标与范围

只在本任务与 [EXP-010](../../../../explorations/EXP-010-vespers/README.md) 内自主试画。保留左己右敌、悬心与瓶口的关系、装配和施法分工。最多八轮，完整候选胜过原稿后连续两轮无实质收益即停。保留原稿和最佳候选。不改规则、不代定未决项、不派工、不提交、不推送、不合并。

## 输入与依赖

[T-060 核验](../T-060-art-baseline/records/2026-12-15-art.md) · [美术基准](../../../../workspaces/audiovisual-interaction/art/baseline.md) · [分工](../../../../workspaces/audiovisual-interaction/art/combat-rendering.md) · [改稿方法](../../../../workspaces/audiovisual-interaction/art/agent-workflow.md) · [战斗图录](../../../../workspaces/audiovisual-interaction/art/combat-atlas/index.html)

## 完成条件与进度

- [x] 检查工作树与原稿，识别画面问题。
- [x] 从源件实绘，逐轮对照整桌、局部、缩图、灰度与动态，保留取舍证据。
- [x] 交付[独立回放](../../../../explorations/EXP-010-vespers/index.html)、[同帧比较](../../../../explorations/EXP-010-vespers/proofs/r8/pair-duel.png)、[源件包](../../../../explorations/EXP-010-vespers/vespers-source.zip)及[简报](../../../../explorations/EXP-010-vespers/README.md)。
- [x] 核验原稿、自动检查、离线运行与关键帧，交用户审阅。

## 过程记录

- 2026-12-15 当前分支已有其他未提交工作。用 Node.js 24.13.1 运行 `npm run art`，按对象读取 EXP-008 本地源件。优先处理整桌明暗集中于白瓶口和手印的问题，随后检查装配、器物以及流动与受击。当前无阻塞。
- 2026-12-15 完成八轮。第五轮的骨节读不清，隔轮保留第四稿作比较。第八稿兼顾暗场与瓶底重量，保留第七稿供判断。只修复候选播放时的缓存边界，未追加造型试验。
- 2026-12-15 [逐轮观察](records/2026-12-15-review.md)与[交付检查](records/2026-12-15-checks.md)已登记。复核[八轮图版](../../../../explorations/EXP-010-vespers/proofs/index.html)与[短片](../../../../explorations/EXP-010-vespers/vespers.mp4)。原稿和其他工作区不变。当前待用户判断第八稿的远景、瓶壁与器物方向，尚未采纳。
