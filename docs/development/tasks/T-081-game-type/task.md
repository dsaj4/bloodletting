---
id: T-081
title: 游戏字体统一
kind: record
subtype: task
status: 待开始
review: 不适用
owner: 游戏字体统一专项对话
updated: 2026-12-21
stage: 总控已登记，待专项接手
summary: 以第一幕集中试玩 r1 为对照，专项处理游戏字体统一。
recent_change: 固定首轮输入与交接范围，保留现行玩法和已部署版本。
baseline: act1-20261221-r1 · 87cae61 · 有声 1d76ce4dde04af8f
branch: codex/game-type
change_record: docs/development/tasks/T-076-demo-coordination/records/2026-12-21-three-studies.md
---

# T-081 游戏字体统一

## 目标与范围

负责主页面、战斗子页和画布文字的字体、字重、数字与单位、层级和缺字回退。保留手绘标题图形。字号和行高由本专项提出，文本框尺寸与位置交对应场景处理。不要全局替换字号或改写器物文案。

仅写本工作树 `docs/development/tasks/T-081-game-type/` 与[独立探索 EXP-018](../../../../explorations/EXP-018-game-type/README.md)，样机与复测证据留在探索目录，临时输出用本树 `.tmp/`。公共索引、共享构建与上线交给总控。

## 输入与依赖

[共同底版、还原步骤和分工](../T-076-demo-coordination/records/2026-12-21-three-studies.md)。以下是压缩包内的定位线索。主页面从 `EXP-011-scenes/src/scene.css`、`title/front.css` 开始，战斗另查 `combat/ritual.css` 和 `2026-12-17-combat-ui/ink.css`。检查画布的字体声明、查词和声音面板。

## 完成条件与进度

- [ ] 接手前核对本树提交、已有修改与暂存区，通知 T-076，记录时间、范围和实际输入。
- [ ] 建议先做一组对照。同一件器物在试摆、战斗检视和战利品里并排看，再对照地图标题、按钮和心血数字。
- [ ] 两档实寸核对长文案换行、缺字、按钮热区、读数跳动和离线加载。如引入字体文件，说明许可、体积与回退。
- [ ] 整理源件、可复测入口和待决定项，检查差异并仅本地提交本任务。

## 过程记录

2026-12-21 总控直接登记。后续进度在本专项独立分支维护。
