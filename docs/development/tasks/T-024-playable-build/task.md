---
id: T-024
title: Bloodletting 一幕可玩原型开发与实机复测
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: Codex
updated: 2026-12-12
stage: 原型交付与真人试玩待审阅
summary: Bloodletting 第一幕已可离线试玩，登记 26 卡、八层分支、S01 双瓶交互和复测范围。
recent_change: 三次通关和一次败北均可重开，19 组测试及 11 场实机重放通过，登记截图与未验证项。
change_record: docs/development/tasks/T-024-playable-build/records/2026-12-12-validation.md
baseline: ff032bd0109555d7e866c650877055fae5862114 及 2026-12-12 本地输入
branch: codex/first-playable
---

# T-024 Bloodletting 一幕可玩原型开发与实机复测

## 目标与范围

依用户 2026-12-12 授权在 `prototypes/first-playable/` 实作一幕，负责本任务记录与原型索引。保留既有未提交输入，不修改规则、源卡、图板或版本基准，不合并或推送。排除三幕、联机、局外成长和正式工程。

## 输入与依赖

- [T-023](../T-023-first-playable/task.md)、[一幕蓝图](../../../../workspaces/demo-planning/01-first-playable.md)、[试配表](../../../../workspaces/gameplay-content/content/locations/first-playable.md)。
- [核心 GDD](../../../../workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md)、七卷规则、[内容库](../../../../workspaces/gameplay-content/content/README.md)及两份纸面复摆。
- [交互拆解](../../../../workspaces/audiovisual-interaction/ui/core-scene-visual-breakdown.md)、[灰度母版](../../../../workspaces/audiovisual-interaction/art/composition/README.md)、[S01](../../../../workspaces/audiovisual-interaction/art/style-cards/s01-silver-copperplate/README.md)、[设计板](../../../../workspaces/audiovisual-interaction/reviews/2026-12-11-s01-core-plates.md)。源卡与图板包含未跟踪文件，按实际工作树固定输入。

## 完成条件与进度

- [x] 同源分流、共边合炉、浸没生态和串行触发，复测巨炮与震荡。
- [x] S01 双瓶、可逆拖放、预警、分轨回执、回看与音效。
- [x] 18 节点、26 卡、两变阵、经济和跨战成长，胜败均可重开。
- [x] 离线入口、两档分辨率、完整路线试玩、迭代记录与证据。

## 过程记录

- 开工前检查。当前 main 领先远端 3 个提交，保留 6 个已修改文件和未跟踪目录，原地新建任务分支。Node 24.13.1 全仓检查已有 T-013 历史归档链接缺失。
- 首轮 `node --test qa/engine.test.cjs` 在原型目录运行。修复活水跨蓄满点的余量路由，并将盾杯留满后自然分流计入己方底水期望。9 组通过，含 45 个组合的重放守恒。巨潮兽首轮 8 秒预警、9.5 秒释放、11.375 秒双爪触发后剩 7 L。
- S01 制作。按灰度母版和图板，用内置 image_gen 生成 10 张本地原图，分层绘制玻璃、内外液面、器物、光效与心脏。初轮实机后更换宽腹与细颈图版，补齐多格横竖器身，修正同路复流的宽度、泄洪波传播和预警中断。复盘增加与瓶阵联动的心血曲线。
- 整幕。离线浏览器用真实时钟走过稳健、听潮震断、双精英换窄瓶和首战落败。固定点击策略遍历 35 条路线，暂将战后回充由上限的 25% 调至 55%。只改原型试配。
- [离线启动与实机截图](../../../../prototypes/first-playable/README.md) · [逐项复测记录](records/2026-12-12-validation.md)。新增 26 卡图鉴，已核对解压包和 Windows 启动入口。19 组测试、11 场重放、449 条事件通过。外部真人读图、听感和跨设备兼容性留待试玩审阅。未合并或推送。
