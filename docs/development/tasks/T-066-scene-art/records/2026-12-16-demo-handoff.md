---
title: T-066 · 第一幕 Demo 调整交接
kind: record
subtype: reference
status: 已完成
review: 不适用
updated: 2026-12-16
summary: 接手当前离线试玩，按同级目录定位整局与单页，明确用户决定、只读输入、修改和复测步骤。
recent_change: 改用同级页面目录与现行画册接手，明确审阅、重建与实测的区别。
change_record: docs/development/tasks/T-066-scene-art/records/2026-12-16-layout.md
---

# 第一幕 Demo 调整交接

**[先看画册](../../../../../explorations/EXP-011-scenes/review.html)**　·　[页面目录](../../../../../explorations/EXP-011-scenes/README.md)　·　[当前可玩版](../../../../../explorations/EXP-011-scenes/demo.html)　·　[任务状态](../task.md)

## 背景与固定输入

接手 `D:\bloodletting` 本地工作区，分支 `codex/first-playable`。交接时 HEAD 为 `a03c3fe94a93458a8fb99deac72d5a54ce563331`。**两个任务目录都未被 Git 跟踪**，原型等输入也有本地更改。仅检出提交无法还原当前工作。

先看 [AGENTS.md](../../../../../AGENTS.md)、[根入口](../../../../../README.md)、[任务入口](../../../../../docs/development/README.md) 和 `git status --short --branch`。仅写 `docs/development/tasks/T-066-scene-art/` 与 `explorations/EXP-011-scenes/`。正式玩法、战斗原件、EXP-008 和现行美术基准只读。不得自行派工、提交、推送、合并。

## 执行过程与登记明细

1. 用户要求整体 Demo 与各页面并列维护。改一页就从该页的 `README.md` 看目标、操作、验收和源件。改选路衔接、支付或整局状态先看[整局设计](../../../../../explorations/EXP-011-scenes/demo/README.md)与[旅程衔接](../../../../../explorations/EXP-011-scenes/demo/voyage.js)。独立样本与真实旅程分别验证。
2. 战斗以 [T-041 美术基准](../../../../../workspaces/audiovisual-interaction/art/baseline.md)和[确认画面](../../../../../workspaces/audiovisual-interaction/art/combat-atlas/plates/duel.png)为准。不要把原型的旧战斗图版接回来。暮祷第八稿仍是候选。格架与拾取不同步先核对 [rack 与 layout](../../../../../explorations/EXP-011-scenes/combat/table-models.js) 的横纵格距。读取上游片段失败时只调整[本地组装](../../../../../explorations/EXP-011-scenes/tools/ritual-build.cjs)。
3. 以当前目录内可编辑源件为准。在 EXP-011 下运行 `node tools/pages.cjs` 更新画册，用 `node tools/demo-build.cjs` 重建试玩。避免直接改 `src/page-index.js` 和 `demo.html`。编辑前保留当页最佳证据，复测脚本可能覆盖同名截图或导出。
4. 先运行 `python tools/pages-check.py`，再按页面文档复测。整局可执行 `python tools/demo-check.py steady`，另有 `bell`、`elite`、`west`、`east`、`loss`。专测入场与合炉用 `table`，专测倾倒和回充用 `motion`。末尾在仓库根运行 `npm run check`，更新 T-066 和对应页面。

## 实际结果与证据

[仪式桌实测](2026-12-16-ritual.md)覆盖六局、18 个地点、19 场战斗。见[本轮整理与验证](2026-12-16-layout.md)。`node tools/demo-replay.cjs` 只复放已导出的记录。要验证新改动必须打开新生成的文件操作。首次分岔可用根目录的 `node explorations/EXP-011-scenes/sample.cjs` 对照。

## 局限与下一步

等待用户指定下一项调整。整局从首层开始，分景从各自的固定状态进入。战前与战斗入口选首层双刃。换装、强化和商店随机库存要回到整局验证。未覆盖所有设备、种子和真人读图，刷新页面不能续局。

### 建议技能（Suggested skills）

后续交接可用 `handoff` 提炼新增决定和证据。遵循上述工作区边界，把交接留在 T-066。
