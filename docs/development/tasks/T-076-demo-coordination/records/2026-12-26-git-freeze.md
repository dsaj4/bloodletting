---
title: 第一幕版本固定与专项分支清单
kind: record
subtype: release
status: 已完成
review: 不适用
updated: 2026-12-26
summary: 固定第一幕 r4 与听潮候选的可重建工作区，记录分笔归档、专项边界、公开历史和验收范围。
recent_change: 整理九批改动，保留七个独立专项分支，固定整局与快速审阅，不纳入 T-083 未合入的演出。
change_record: docs/development/tasks/T-076-demo-coordination/task.md
---

# 第一幕版本固定与专项分支清单

## 背景与固定输入

用户要求分笔整理并推送战斗演出动画专项之外的工作，固定相对稳定的版本。总控核查九个工作树，开发树 `codex/first-playable` 从 `d53e531` 起有 31 个已修改文件、2,841 个未跟踪文件，暂存区为空。其他八个工作树干净。起点远端仅有 `main` 的 `82d946a`，本地 `main` 领先的三笔已包含在本版本祖先中。

Git 分支 `stable/act1-20261226`，固定标签 `act1-r4-tide-20261226`。按[上轮交付](2026-12-26-tide-candidate.md)锁定 r4 和已通过的听潮断阶画面。保留 [r4 原发布包](2026-12-25-act1-r4.md)的重建能力和线上状态，不切换服务器。研究结论及待审稿保留各自状态。

## 执行过程与登记明细

| 公开历史中的提交 | 整理范围 |
| --- | --- |
| `0baea1c` | 并行工具、工作台、协作原稿、测试与固定输入换行约定 |
| `d86d482` | 美术基准、参考、制作工具与审图记录 |
| `3fca75d` | 早期像素、场景、脉冲原型与研究 |
| `0329f20` | 并行实验、界面与内容探索、研究收尾 |
| `68b0582` | 圣物四向照射、首批卡库和原型验证，保留待审状态 |
| `140fac5` | 场景研究、第一幕场景构建源件与证据 |
| `b08e1c7` | 器物、第三版文案、退潮时分和音频 |
| `9958978` | 固定试玩、恢复包与开发入口验证 |
| `54e7b69` | 工作区索引、任务与探索导航 |

独立保留 `codex/flow-3d`（`b25903b`）、`codex/item-pixels`（`899a382`）、`codex/item-ink-depth`（`a6bc1a6`）、`codex/progression-balance`（`1feb5a5`）、`codex/game-type`（`2424b77`）、`codex/outside-scenes`（`a58731e`）及 `codex/core-design`（`2da7dc0`）。不把各分支的全部试稿合入游戏。

`codex/battle-motion` 相对共同起点的 18 笔独立提交全部排除。此前已随 r2 交付的手部与声音是 r4 重建输入，继续保留。发布历史从 r4 部署记录开始去掉邀请地址，逐笔核对其余路径一致。原开发分支旧历史仍含该地址，后续公开发布应从稳定分支延续，避免直接推送旧分支或批量推送全部引用。

## 实际结果与证据

在 Node.js 24、Python 和离线 Chrome 环境从独立检出复测。整局与快速审阅的 [SHA-256 清单](../../../../../prototypes/first-act/candidate-20261226-tide/sha256.json)未变。

```powershell
npm run check
node workspaces/engineering-tools/tools/check-demo.mjs
node workspaces/engineering-tools/tools/check-demo.mjs --snapshot docs/development/tasks/T-076-demo-coordination/records/2026-12-19-1234.json
node prototypes/first-playable/qa/sources.cjs
node --test prototypes/first-playable/qa/*.test.cjs
python -B prototypes/first-act/candidate-20261226-tide/build.py
python -B prototypes/first-act/candidate-20261226-tide/check.py
```

- 全仓从 27/33 到 34/34。并行工具测试使用隔离样本，新增规则和器物卡均须通过审阅才可分发的反例。实际 `npm run lab -- plan` 仍按预期拦截待审规则 02。
- 固定证据保留原字节，656 个按摘要命名的并行归档对象可核对。首幕原型修正内容索引摘要，66 个输入、26 个卡片映射及 25 项测试通过。四个开发入口同源，固定试玩与恢复包校验通过。
- 整局和快速审阅分别重建为 `fefaf6d4f5925e0c` 与 `5232fa3c3c00c4c0`。73 件器物、92 种摆向、四战 153 条事件、听潮交易及鼠标和模拟触控通过。生成的入口位于 `prototypes/first-act/candidate-20261226-tide/dist/public/index.html` 和 `dist/review/index.html`。

## 局限与下一步

不更改线上 r4，不推进远端默认分支，不包含本轮新增战后演出。未在实体触屏复验。历史脚本、固定试玩和生成文件保留整理前已有的尾空格与末尾空行，`git diff --check` 在九笔导入中共报告 133 处，逐项核对未新增。后续调整按原任务分别推进。
