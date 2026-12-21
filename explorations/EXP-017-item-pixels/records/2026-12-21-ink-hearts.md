---
title: 心脏造型 · 三组墨绘简模方案
kind: record
subtype: review-board
status: 已完成
review: 不适用
updated: 2026-12-21
summary: 三套墨绘心脏提案与原版的同场比较、模型复测和审图结论。
recent_change: 用户认为新旧心脏效果相近，倾向暂沿用原版。三套提案保留作参考。
change_record: docs/development/tasks/T-079-item-pixels/task.md
---

# 心脏造型 · 三组墨绘简模方案

[离线审图](../prototypes/ink-depth/hearts/index.html)　·　[九件正面](heart-proposals.png)　·　[战斗同场](heart-compare.png)

## 背景与固定输入

**审图结论**　2026-12-21 用户反馈“当前方案和原方案效果差不多，我倾向于先不修改。”心脏暂沿用原版造型和动效，三套提案保留作参考。

本轮按[正式物品美术基准](../../../docs/development/tasks/T-079-item-pixels/records/2026-12-21-art-baseline.md)试作心脏方案。取 `105298f` 的[全表试玩](../prototypes/ink-depth/series/library/index.html)，普通页 SHA-256 前缀为 `50bd912b845bf1a5`。

## 执行过程与登记明细

三套都画齐原有三种心脏。审图页可切换正面、战斗对照、左右各 22° 与素模。点心脏打开双瓶定帧，左右键换方案，上下键换心脏。每行以同款心脏开局，在 1A 战斗的第 2.475 秒截取原版与三个候选画面。换稿只影响左侧心脏和悬链，右侧敌心、双方读数和血流保持这一局的状态。

| 原稿 | 造型重点 | 同场观察 |
| --- | --- | --- |
| [A 赤肌金脉](../prototypes/ink-depth/hearts/art/sinew.png) | 大肌束、分叉金脉和少量悬架 | 与现有活体感衔接自然。暗部面积最大，双瓣上桥在暗背景上较细。 |
| [B 骨瓷护心](../prototypes/ink-depth/hearts/art/ivory.png) | 骨白肋片围住红色心肌，留出瓣间空隙 | 左右分瓣、外沿与出口易辨认。上方白瓷面积若再增加，容易盖过出血口。 |
| [C 铆铁心甲](../prototypes/ink-depth/hearts/art/iron.png) | 冷钢斜甲、黄铜铆钉和下方承重弧 | 沉钟慢心分量最足，常搏凡心也更像带甲器物。 |

**前期 AI 建议**　曾建议优先用 B 试搏动，沉钟慢心参考 C 的底托。该试验暂缓。

## 实际结果与证据

![悬链、心脏和瓶口同场比较](heart-compare.png)

[原稿说明](../prototypes/ink-depth/hearts/art/brief.json)记录两张项目参考与三套生成方向。[九件参数](../prototypes/ink-depth/hearts/plan.cjs)标定悬点、出血口、心肌和护片。[造型脚本](../prototypes/ink-depth/hearts/cast.cjs)沿用物品的闭合切边、前后分件、投影与接触阴影。调整双瓣下半段间距，单口轴线居中，双口轴线相对中心各偏 13.3 个场景单位，出口高度均为 58.5。

[取景脚本](../prototypes/ink-depth/hearts/capture.cjs)只在本树临时目录生成取景副本。用 1600 × 900 构图核对 WebP 压缩前的候选画面与同一行现行画面，心脏矩形以外红通道差值超过 6 的像素为零。断网 Chromium 通过[审图复测](../prototypes/ink-depth/hearts/check.cjs)，覆盖 48 个查看入口、12 张双瓶定帧、12 个出血口与 1600 × 900、1024 × 576、390 × 844 三种窗口。另复查侧转时护片边缘，收低突出的侧壁。

## 局限与下一步

本轮只比较美术方向。尚未验证随心肌收缩的护片遮挡、两瓣错拍、重搏、受击和低血状态。当前图面不能代替动态验证。正式物品基准、玩法、敌方设计和共享入口不变。

在 `prototypes/ink-depth/hearts/` 中用 Node.js 24、sharp、Playwright 和 Chromium，依次运行 `node cast.cjs`、`node capture.cjs` 和 `node check.cjs`。可用 `CHROMIUM` 指定浏览器路径。截图默认输出到本树 `.tmp/ink/hearts/`。
