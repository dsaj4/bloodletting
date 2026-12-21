---
id: T-082
title: 战外场景调整
kind: record
subtype: task
status: 待开始
review: 不适用
owner: 战外场景调整专项对话
updated: 2026-12-21
stage: 总控已登记，待专项接手
summary: 以第一幕集中试玩 r1 为对照，专项处理战外场景调整。
recent_change: 固定首轮输入与交接范围，保留现行玩法和已部署版本。
baseline: act1-20261221-r1 · 87cae61 · 有声 1d76ce4dde04af8f
branch: codex/outside-scenes
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-21-three-studies.md
---

# T-082 战外场景调整

## 目标与范围

负责战斗以外的画面构图、光影层次、操作反馈和战外页面切换。负责进战前的地图和战后可操作的战利品页。进战、碎瓶、转镜归 T-083。字体沿用底版，布局变化列出可用文字宽高。

仅写本工作树 `docs/development/tasks/T-082-outside-scenes/` 与[独立探索 EXP-019](../../../../explorations/EXP-019-outside-scenes/README.md)，样机与复测证据留在探索目录，临时输出用本树 `.tmp/`。公共索引、共享构建与上线交给总控。

## 输入与依赖

[共同底版、还原步骤和分工](../T-076-demo-coordination/records/2026-12-21-three-studies.md)。以下是压缩包内的定位线索。查看 `EXP-011-scenes/map/estuary.js`、`pack/refit.js`、`loot/loot.js` 与 `src/scene.css`。整备与战斗共用的器物绘制保持原样。

## 完成条件与进度

- [ ] 接手前核对本树提交、已有修改与暂存区，通知 T-076，记录时间、范围和实际输入。
- [ ] 建议先做一组对照。从地图选路、整备拿放到战利品选择连看一遍，挑最影响辨识的一处先做原位对照。
- [ ] 核对可选与未开放路径、鼠标与触控、拿放退回、查阅、领取与返回地图。保留原热区、掉落和资金结算。
- [ ] 整理源件、可复测入口和待决定项，检查差异并仅本地提交本任务。

## 过程记录

2026-12-21 总控直接登记。后续进度在本专项独立分支维护。
