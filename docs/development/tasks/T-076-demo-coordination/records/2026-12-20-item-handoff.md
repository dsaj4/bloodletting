---
title: 器物文案第二版与第六轮美术试验交接
kind: record
subtype: ticket
status: 已完成
review: 不适用
updated: 2026-12-20
summary: 登记器物新版文案的四个开发入口，区分第五轮样机与第六轮独立美术工作树，说明后续接入的版本差异。
recent_change: 主试玩已采用第二版文案，第六轮以第五轮画面做独立对照。原样机和固定试玩保持不变。
change_record: docs/development/tasks/T-076-demo-coordination/task.md
---

# 器物文案与美术试验交接

## 背景与固定输入

[文案第二版](../../T-075-item-wording/records/2026-12-20-plain-language.md)已在主工作树生效，提交 `af304bd`。当前试玩依赖本机的场景和声音源件。第六轮美术试验从第五轮提交 `899a382` 接手，沿用当时的五器战斗画面。

## 执行过程与登记明细

| 用途 | 工作位置 | 本轮边界 |
| --- | --- | --- |
| 玩现行版、核对文案 | `codex/first-playable` · `D:/bloodletting` | 普通器物版 `0a07f4c877026fe1`，有声器物版 `1e83a553c8850489` |
| 第五轮美术参照 | `codex/item-pixels` · `cc93` | 保留 `prototypes/battle/index.html` 及 `prototypes/foundry/` |
| 第六轮墨绘与简模厚度 | `codex/item-ink-depth` · `0aa2` | 仅在新工作树的 T-079 与 EXP-017 中试作。小丧钟、断桅斧、白瓷寄居蟹的样机放入 `prototypes/ink-depth/` |

两棵美术工作树位于 `C:/Users/Administrator/.codex/worktrees/<编号>/bloodletting/`。试验路径相对 `explorations/EXP-017-item-pixels/`。第六轮对话 `01a29239-7529-7861-b06c-aae4da62267a` 已发开工通知，旧对话无并发写入。第六轮进度由新分支维护。

## 实际结果与证据

- [复核清单](2026-12-20-wording-demo.json)记录四个入口的完整摘要与有声版来源。场景与场景有声仍为 `9a185be35a0fa1d1`、`06d614566ac241da`。12 月 19 日 12:34 的固定试玩及配套文件共五份，摘要均未变。
- 旧、新工作树与 `899a382` 中的第五轮样机摘要均为 `aeb16bf57f6960a2`，模型目录在两棵工作树均无差异。这里核对的是输入，第六轮作品尚未验收。
- 总控复跑 T-075 的 `check.cjs`，56 件、26 个词条、166 处链接和 33 项精修显示通过。器物 `effects/verify.cjs --check` 的 432 场、25,639 条事件和 2,455 次操作与原记录一致。

```powershell
node workspaces/engineering-tools/tools/check-demo.mjs --against docs/development/tasks/T-076-demo-coordination/records/2026-12-20-wording-demo.json
```

## 局限与下一步

第五轮样机仍含“创击”，主试玩已使用“伤害”。本轮仅比较画法。若以后采纳美术，按当时的器物版移植绘制改动，复查血腔、血流、词条与战报，避免用旧样机整页覆盖。总控未改动任何试玩或专项文件。
