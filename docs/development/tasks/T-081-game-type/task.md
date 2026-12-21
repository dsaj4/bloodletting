---
id: T-081
title: 游戏字体统一
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 游戏字体统一专项对话
updated: 2026-12-21
stage: 缝合像素字体两种用法已实测，待用户判断
summary: 在有声 r1 中比较系统字体和缝合像素 12px，记录样机、许可、回退与实机结果。
recent_change: 增加 C 像素标题和 D 像素正文对照，记录两档验证与未决取舍。
baseline: act1-20261221-r1 · 87cae61 · 有声 1d76ce4dde04af8f
branch: codex/game-type
change_record: docs/development/tasks/T-081-game-type/task.md
---

# T-081 游戏字体统一

## 目标与范围

负责主页面、战斗子页和画布文字的字体、字重、数字与单位、层级和缺字回退。保留手绘标题图形。字号和行高由本专项提出，文本框尺寸与位置交对应场景处理。不要全局替换字号或改写器物文案。

仅写本工作树 `docs/development/tasks/T-081-game-type/` 与[独立探索 EXP-018](../../../../explorations/EXP-018-game-type/README.md)，样机与复测证据留在探索目录，临时输出用本树 `.tmp/`。公共索引、共享构建与上线交给总控。

## 输入与依赖

[共同底版、还原步骤和分工](../T-076-demo-coordination/records/2026-12-21-three-studies.md)。以下是压缩包内的定位线索。主页面从 `EXP-011-scenes/src/scene.css`、`title/front.css` 开始，战斗另查 `combat/ritual.css` 和 `2026-12-17-combat-ui/ink.css`。检查画布的字体声明、查词和声音面板。

## 完成条件与进度

- [x] 接手前核对本树提交、已有修改与暂存区，通知 T-076，记录时间、范围和实际输入。
- [x] 完成首轮对照。同一件器物在试摆、战斗检视和战利品里并排看，再对照地图标题、按钮和心血数字。
- [x] 两档实寸核对长文案换行、缺字、按钮热区、读数跳动和离线加载。如引入字体文件，说明许可、体积与回退。
- [x] 整理源件、可复测入口和待决定项，检查差异并仅本地提交本任务。

## 过程记录

2026-12-21 总控直接登记。后续进度在本专项独立分支维护。

2026-12-21 17:27（UTC+8）向 T-076 对话 `01a28c88-12d8-7501-8ca5-556f9ea4dc5a` 发送开工通知成功。接手树 `C:/Users/Administrator/.codex/worktrees/6c25/bloodletting`，HEAD 和空闲分支均为 `205b0f6`，工作区与暂存区为空。挂接 `codex/game-type`，限本任务目录及 EXP-018，临时文件在本树 .tmp。无共享文件改动。

从本树发布构建器与 inputs.zip 还原，普通页 `04e291ada07c6f33`、有声页 `1d76ce4dde04af8f` 通过原版 smoke，均核对 56 件、70 种朝向、15 件圣物与四战 153 条事件。首轮独立有声样机 `6799adfe3eb3c0117aba5f42234bd2338f2379d1fc2588c8d7117fc885a4c239`，23,996,775 字节。见[试玩与对照](../../../../explorations/EXP-018-game-type/compare.html)和[实测数据](../../../../explorations/EXP-018-game-type/proof/report.json)。

两档 Windows Chrome 离线验证通过，32 张对照图可加载，两个入口均进入种子 8。初测背包切回时一张截图不一致，固定指针移出并等待界面稳定后，复核绘字调用及两档画面均一致。保留现行手绘、文案、布局和计时。系统回退在其他平台的字宽待测。下一步请用户判断正文风格和小屏检视可读性，组合版由总控另行安排。

Node 24.13.1 下 npm run check 改前 22 项通过、1 项失败，历史断链为 T-024 的 2026-12-12-validation.md 指向旧位置 T-023-first-playable/task.md。改后仍为 22 项通过、同一项失败，另核对本批两个文档中的相对链接均可定位。

### 2026-12-21 · 像素字体选型

用户要求寻找合适的像素字体。沿用已报备的范围和有声 r1，接续 `3f86a79`，开工时工作区和暂存区为空。建议缝合像素 12px 简体等宽版，详见[选型、许可及复测方式](../../../../explorations/EXP-018-game-type/README.md)。[像素对照](../../../../explorations/EXP-018-game-type/pixel/index.html)可进入两档样机，默认保留黑体长说明。候选摘要 `ceeaea6488449de853d61707bd9b1f403ce6d2d617af7ea7514499be7409c969`。未改变底稿或首轮生成页。

两种正文分别跑 1024 × 576、1280 × 720，检查 56 件说明、主页面和战斗页离线字体、背包画布复原、六处按钮、战报四战 153 事件和同位读数。正常战斗中切换后时钟继续推进。合上按钮保持原字形以保留热区。正文风格、跨平台小字清晰度待确认。npm run check 批前批后仍为 22 项通过、同一项历史断链失败。
