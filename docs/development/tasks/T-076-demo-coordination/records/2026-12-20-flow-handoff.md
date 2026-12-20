---
title: 第三轮血流接入第一幕 · 总控交接
kind: record
subtype: ticket
status: 已完成
review: 不适用
updated: 2026-12-20
summary: 第三轮血流接入第一幕的分工、四个入口的来源与版本、固定试玩保护、跨版本重放和离线通关结果。
recent_change: 核对四个开发入口和八个文件的变化，复测 432 场模拟和种子 24 的新旧操作，固定试玩未变。
change_record: docs/development/tasks/T-076-demo-coordination/task.md
---

# 第三轮血流接入第一幕

## 背景与固定输入

2026-12-20，用户在 [T-078](../../T-078-flow-3d/task.md) 选定以最新场景为准，将第三轮血流接入四个现有开发入口，保留固定试玩。[原分工](2026-12-19-visual-studies.md)中 T-079 的范围不变。本次不变更玩法结算，亦不授权合并分支或发布。

- 总控主工作树 `D:/bloodletting`，`codex/first-playable` 接手时为 `c280d76`。当前场景以本地交接的 `4ffbd639a690e1a7` 为准，仅检出该提交无法还原全部输入。
- T-078 分支 `codex/flow-3d`，第三轮样机 `544a5d9`。开工补报与用户选择已核对。10:07 总控按授权发送一次回执，T-078 已确认收到。

## 执行过程与登记明细

本轮由 **T-078 独占血流接入、组装和回写**。T-066 已完成本轮场景交接。T-076 仅维护本任务和交接记录，复核时只读共享产物。其他专项不改本批文件。

| 部位 | 允许写入范围 | 改前 SHA-256 前 16 位 |
| --- | --- | --- |
| 场景接入 | `2026-12-18-pack/build.cjs` 及本次独立血流源件 | `20702484a773fa64` |
| 背包与场景整局 | 同目录 `index.html`、`demo.html` | `02ca07777636ac29`、`4ffbd639a690e1a7` |
| 器物整局 | `2026-12-18-ebb-tide-items/demo.html` 和配套 `effects/wording-parity.json` | `4bd7aeec4d0f953a`、`1291dd30a496281c` |
| 有声整局 | `ui/audio/demo.html`、`ui/audio/ebb-tide.html` | `ad2702b349d64f86`、`c87612ff8e018d63` |

前两类目录在 `docs/development/tasks/T-066-scene-art/records/` 下，声音目录在 `workspaces/audiovisual-interaction/` 下。回写前先隔离组装、验证和备份，输入或目标有新变化时先核对差异。

## 实际结果与证据

### 回写前

- 改前 `check-demo.mjs` 显示场景整局通过，器物版需重组，场景有声仍指向旧场景 `ee2354b264e8a635`。器物有声与旧器物版相符，也随器物版更新。
- 总控记录了 330 个输入和产物的摘要，以及 12 月 19 日 12:34 的试玩、源件包、清单、路线和战报五个文件的摘要。`--snapshot` 验证固定试玩 `7bea36b97d487c83` 和源件包 `fe92932b2cae93cd` 通过。
- 用器物组装器的实际战斗引擎重放种子 24 的 1A、3A、6A、8A。接入前四场共 19 次操作、153 条事件，胜负、终止时刻、余血、双方账本和逐条事件均与固定战报相符。

### 回写后

T-078 完成回写，T-076 从主目录直接核对。[复核清单](2026-12-20-flow-demo.json)含改前检查、八个文件的变化、固定文件摘要和新旧战报对照。10:23 的四个开发入口如下，均为 SHA-256 前 16 位。

| 入口 | 文件 | 有声版内嵌来源 |
| --- | --- | --- |
| 场景整局 | `9a185be35a0fa1d1` | — |
| 器物整局 | `c24a8b8455a3f8dd` | — |
| 场景有声 | `06d614566ac241da` | `9a185be35a0fa1d1` |
| 器物有声 | `4d67269aadb45a22` | `c24a8b8455a3f8dd` |

1. **版本**　330 个原文件中 7 个变化，另新增 `2026-12-18-pack/flow-3d.js`。变化均在约定范围内。场景、器物和声音组装检查全部通过，声音来源与对应普通版一致。含固定试玩在内的五个对照文件逐一比对无变化。
2. **结算**　逐个提取四个入口中卡表、引擎和旅程三个脚本，与改前对应版本核对 SHA-256，全部一致。器物普通版和有声版按固定战报的同一组输入重放，四战 153 条事件及结算一致。`effects/verify.cjs --check` 的 432 场、25,639 条事件与既有基准相符。T-075 复核 56 件器物、32 个词条通过。
3. **实际游玩**　将改前、改后主目录的器物有声入口分别复制到隔离目录，用 T-075 的 `journey.py` 在 Chrome 159 离线运行。1280 × 720、减弱动效、种子 24，两次都完成 1A 至 8A。战利品和工坊各测 56 件说明，均无溢出，打开、关闭词条不改变选择和资金。
4. **末战差异**　改前点击 5 次，在 13 秒以自流耗尽取胜。改后第 6 次点击赶在 12.925 秒发动，以攻心击杀取胜。两次的四战输入都放回新旧页面的引擎各跑一遍，使用相同操作时结果逐项相符。复核清单保留两组末战配置和操作时间。

从主工作目录运行以下命令可复核当前开发入口是否仍为本次交接版本，以及固定对照是否完好。

```powershell
node workspaces/engineering-tools/tools/check-demo.mjs --against docs/development/tasks/T-076-demo-coordination/records/2026-12-20-flow-demo.json
node workspaces/engineering-tools/tools/check-demo.mjs --snapshot docs/development/tasks/T-076-demo-coordination/records/2026-12-19-1234.json
```

## 局限与下一步

本次总控的整局实测覆盖器物有声版一条路线。其余入口由总控核对组装、来源和代码。画面测试和接入源件见 `codex/flow-3d` 的 `docs/development/tasks/T-078-flow-3d/records/2026-12-20-integration.md` 和 `explorations/EXP-016-flow-3d/integration/`。本轮独占限此次交接。下次改动按[工作区日常流程](../../../../governance/workspace-workflow.md)重新核对来源和写入人。

`npm run check` 在主工作区仍有 6 项并行工具测试受规则 02 待审阅影响。仅以 Git 检出时，T-024 引用的部分历史材料未入库，原有链接检查仍失败。本次未新增失败。开发产物保留在本机，复核清单用于比对，无法单独还原完整游戏。
