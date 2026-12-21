---
title: 退潮时分器物 · 墨绘简模基准与批量重制交接
kind: record
subtype: ticket
status: 已完成
review: 不适用
updated: 2026-12-21
summary: 登记用户确认的器物美术基准、八件样稿、剩余 48 件的范围和第三版文案输入。完成状态仅指本次开工交接。
recent_change: 核对八件战利品页与 56 件卡表。墨绘简模作为新画法基准，独立试玩沿用第三版文案和现行血流。
change_record: docs/development/tasks/T-076-demo-coordination/task.md
---

# 器物美术基准与批量重制交接

## 背景与固定输入

2026-12-21，用户在 T-079 对话确认将八件样稿所用的墨绘简模设为《退潮时分》器物的正式新美术基准，并批量重制余下物品。T-079 负责登记采纳和制作。T-076 核对范围与版本。现有八件用来判断画法，后续作品仍需逐批核对。

| 用途 | 版本与范围 |
| --- | --- |
| 画法参照 | `codex/item-ink-depth` 的 `bef7088`，战利品页摘要 `cef6c7bf320aa543`。原页含第二版文案，保留作视觉对照 |
| 内容参照 | [第三版卡面、29 个词条与第 04 卷](../../T-075-item-wording/records/2026-12-21-adoption.md)，正文 `e35c0f3`，采纳登记 `7081d21` |
| 本轮独立试玩的接入来源 | 当前器物普通版 `793d49a5d4ecf198`、有声版 `2a816bddc04443e0`。场景普通版和有声版仍为 `9a185be35a0fa1d1`、`06d614566ac241da` |

## 执行过程与登记明细

T-079 继续使用 `C:/Users/Administrator/.codex/worktrees/0aa2/bloodletting`。任务进度在该树 `docs/development/tasks/T-079-item-pixels/task.md`。样稿及新源件在 `explorations/EXP-017-item-pixels/`，本次复核的战利品页为其下 `prototypes/ink-depth/series/index.html`。

- 已确认的八件为船医的提灯、鲸油长灯、母鹈鹕、断桅斧、小丧钟、浮标钟、白瓷寄居蟹和鲸落，均是容器。
- [编号及文件摘要清单](2026-12-21-ink-inputs.json)按交接时状态分为 8 件样稿、33 件待重制容器与 15 件待重制圣物。三组无重叠，共 56 件。后续进度以独立任务页为准。
- 复测时分开检查容器血腔和旋转后的接血口、圣物静态外形，以及整备、实战与战利品显示。保留原八件对照、动态血流和玩法结算。

## 实际结果与证据

从 `bef7088` 直接读取八件图集清单与战利品页。八件编号均能唯一对应现行卡表。两份现行器物试玩的卡表、战斗引擎和旅程脚本一致。样稿页与现行版的战斗引擎和旅程脚本也一致，56 件卡片的差异仅在六个文案字段。将样稿页整页复制回主目录会带回旧说明。

四个开发入口的组装和有声来源均核验通过。12 月 19 日 12:34 的固定试玩及四份配套文件均未变化。可在主工作区复核本次输入。

```powershell
node workspaces/engineering-tools/tools/check-demo.mjs --against docs/development/tasks/T-076-demo-coordination/records/2026-12-21-ink-inputs.json
```

## 局限与下一步

本记录只确认基准和开工输入。剩余 48 件的成品、整库独立试玩和回归结果尚待 T-079 交付。共享试玩保持现状，接入时另核对当时版本与写入分工。
