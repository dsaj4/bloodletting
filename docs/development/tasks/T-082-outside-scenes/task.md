---
id: T-082
title: 战外场景调整
kind: record
subtype: task
status: 进行中
review: 不适用
owner: 战外场景调整专项对话
updated: 2026-12-21
stage: 首轮地图可玩对照待审阅
summary: 登记战外场景职责、首轮地图选路对照和整备至战利品回归结果。
recent_change: 试验用金色水纹区分可走与仅可查阅的节点，两档尺寸通过专项检查，未采纳。
baseline: act1-20261221-r1 · 87cae61 · 有声 1d76ce4dde04af8f
branch: codex/outside-scenes
change_record: docs/development/tasks/T-082-outside-scenes/task.md
---

# T-082 战外场景调整

## 目标与范围

负责战斗以外的画面构图、光影层次、操作反馈和战外页面切换。负责进战前的地图和战后可操作的战利品页。进战、碎瓶、转镜归 T-083。字体沿用底版，布局变化列出可用文字宽高。

仅写本工作树 `docs/development/tasks/T-082-outside-scenes/` 与[独立探索 EXP-019](../../../../explorations/EXP-019-outside-scenes/README.md)，样机与复测证据留在探索目录，临时输出用本树 `.tmp/`。公共索引、共享构建与上线交给总控。

## 输入与依赖

[共同底版、还原步骤和分工](../T-076-demo-coordination/records/2026-12-21-three-studies.md)。以下是压缩包内的定位线索。查看 `EXP-011-scenes/map/estuary.js`、`pack/refit.js`、`loot/loot.js` 与 `src/scene.css`。整备与战斗共用的器物绘制保持原样。

## 完成条件与进度

- [x] 接手前核对本树提交、已有修改与暂存区，通知 T-076，记录时间、范围和实际输入。
- [x] 首轮以地图落点为对照。从地图选路、整备拿放到战利品选择连看一遍，挑最影响辨识的一处先做原位对照。
- [x] 核对可选与未开放路径、鼠标与触控、拿放退回、查阅、领取与返回地图。保留原热区、掉落和资金结算。
- [x] 整理源件、可复测入口和待决定项，检查差异并仅本地提交本任务。

## 过程记录

2026-12-21 总控直接登记。后续进度在本专项独立分支维护。

### 2026-12-21 首轮

17:27（UTC+8）已向 T-076 总控对话 01a28c88-12d8-7501-8ca5-556f9ea4dc5a 发送开工简报，发送返回 01a297e9-94df-7c10-9815-f9863d506a30。042f/bloodletting 从干净的 205b0f6 挂接同提交空闲分支 codex/outside-scenes，无暂存。范围为本任务、EXP-019 与本树临时输出。输入为 r1 有声版 1d76ce4dde04af8f。没有公共写入。

用户确定战外专项。连看实机后，本轮选取地图可走节点与远处查阅节点的光影区别，保留文字框、点击区域和操作。详见[试验源件、截图和复测步骤](../../../../explorations/EXP-019-outside-scenes/README.md)。待用户判断水纹和远景明暗，未进入集成。

原版两页均通过发布检查，四战 153 条事件。专项在 Chrome 完成两档尺寸的种子 24 首战对照，另测右路进战与正常动效。全仓 npm run check 改前及改后均为 22/23，通过项相同，失败项为历史 Markdown 引用，首条从 T-024 的 2026-12-12-validation.md 指向 T-023。按工作台同一规则遍历，改前后均有 282 处（含重复），清单相同。
