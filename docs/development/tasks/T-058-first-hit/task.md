---
id: T-058
title: 第一锤出手前，玩家能看出水会到哪里吗
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-15
stage: 初见工具、脚本对照与浏览器验证完成，待审阅，暂无真人数据
summary: 对照预计水线、原读数、金框与操作余量，交付两场无解法实战、战后复盘和离线判读工具。
recent_change: 完成两批脚本比较与同读数反例，核对自动化分流和首击前可见状态。
change_record: explorations/EXP-009-content-generation/research/first-hit-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与当前第一幕原型和 EXP-009 工作副本
branch: codex/first-playable
---

# T-058 第一锤出手前，玩家能看出水会到哪里吗

## 目标与范围

承接[第一锤委托](../../../../explorations/EXP-009-content-generation/width.md)。验证初见能否在原信息或只加预计水线的条件下理解并使用分炉。无真人时只交付可操作的试验、机制检查和记录判读办法。范围限 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md)、本页和[任务入口](../../README.md)。不改原型、正式规则或已有探索结论，不派工或推送。

## 输入与依赖

- [实时对抗](../../../../workspaces/gameplay-content/rules/06-realtime-combat-and-cross-bottle-interference.md)与[战斗信息约束](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)。
- [原型画面](../../../../prototypes/first-playable/src/art.js)、[原交互](../../../../prototypes/first-playable/src/game.js)、[引擎](../../../../prototypes/first-playable/src/engine.js)、[宽瓶实战](../../../../explorations/EXP-009-content-generation/research/width-results.md)。

## 完成条件与进度

- [x] 在试跑前写定两个条件、可见线索、判读和不能推出的结论。
- [x] 完成先预测、实时点击、换容量、主动选阵与事后对照。首次出手前不泄露答案。
- [x] 在已知与新增开局复核信息精度和执行余量，区分脚本、复盘、真人。
- [x] 完成可导出的本地记录、独立校对、浏览器验证与下一次委托。

## 过程记录

- 2026-12-15 核对分支、已有未提交改动、任务编号、根入口、模板、原规则与原型。已有文件保留原状。
- 先登记试验，按既有原型入口建立独立试玩。复查两批真实报价下的时点与显示精度。已看过宽瓶解法的试玩一律单列。未接入正式工程。
- 交付[设计判断与下一轮委托](../../../../explorations/EXP-009-content-generation/first-hit.md)。没有真人初见记录，不裁定画面优胜或采纳。

### 逐文件范围与实际检查

| 文件 | 改动与作用范围 | 检查结果 |
| --- | --- | --- |
| [research/first-hit-plan.md](../../../../explorations/EXP-009-content-generation/research/first-hit-plan.md) | 固定初见、分组、复查和解释边界 | 核对事前文件 SHA-256 未变 |
| [research/first-hit-references.md](../../../../explorations/EXP-009-content-generation/research/first-hit-references.md) | 参照游戏与原型可见信息 | 核对开发者访谈、玩家分歧和战报功能，将三者分开使用 |
| [research/first-hit-results.md](../../../../explorations/EXP-009-content-generation/research/first-hit-results.md) | 记录输入、两批数据、主持与判读 | 对照实际输出和临界步，注明程序与真人范围 |
| [first-hit.md](../../../../explorations/EXP-009-content-generation/first-hit.md) | 设计取舍、可推翻的判断和下一轮委托 | 核对 128 局比较与两种相同显示的战后对照 |
| [prototypes/first-hit.html](../../../../explorations/EXP-009-content-generation/prototypes/first-hit.html) | 独立试玩入口，仅加载本地资产和原型脚本 | Edge 正常计时和推进测试时钟均走到复盘并可重试 |
| [prototypes/first-hit.css](../../../../explorations/EXP-009-content-generation/prototypes/first-hit.css) | 双瓶画面、操作说明和战后布局 | 实测宽度 1366、1280、1100、812、390 和 320，无横向溢出。小屏的读数仍小 |
| [prototypes/first-hit-core.js](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-core.js) | 原型战斗入口、预计水线、读图和点击重放 | 逐步检查预测与浸没，核对两战六类结果、按步回放及同刻先后 |
| [prototypes/first-hit-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-cases.cjs) | 从真实开局取整备与定时操作表 | 比对两种容量及 1752 两阵的关底入口，核对 1655、2065 两个反例 |
| [prototypes/first-hit-data.js](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-data.js) | 只存指定场景的时点输入 | 默认案例命令重算后比较一致 |
| [prototypes/first-hit-ui.js](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-ui.js) | 随机画面与顺序、手动输入、选阵、读图和本地下载 | 浏览器覆盖两组与两种顺序、按住右键、未满点击、点空、无点击、预想文本和换画面复盘 |
| [prototypes/first-hit-check.cjs](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-check.cjs) | 旧批、复查和精度测试 | 101 份旧与 128 份新开局各比较 12 种条件，检查 840 个释放前状态与 12 个临界点 |
| [prototypes/first-hit-report.cjs](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-report.cjs) | 汇总本地记录、坐标检验、重放与匿名预测 | 6 份完整、5 份中途导出去重后重放 6 组，均归入自动化，主表为零 |
| [prototypes/first-hit-test.cjs](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-test.cjs) | 独立合成测试，不落地模拟玩家文件 | 通过 6 类结束情况、8 类排除、重复与篡改检测、读图和定时输入断言 |
| [prototypes/first-hit-review.html](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-review.html) | 战后刻度放大页，标明包含答案 | 三种宽度检查画面、控制与重试链接路径 |
| [prototypes/first-hit-review.js](../../../../explorations/EXP-009-content-generation/prototypes/first-hit-review.js) | 同相位绘制两幅首击图并按原型结算 | Edge 在 1280、390 和 320 像素各跑 12 种组合，核对两边浸没、双爪与结算 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 接入第十六轮与两种用途的入口 | proposal 地图与链接通过 |
| [任务入口](../../README.md) | 增加 T-058 | index 地图与 Git 空白检查通过 |
| [本页](task.md) | 任务范围与交付 | 检查编号唯一，record 地图收录 |

`npm run map` 按性质查到七份文档，`node --check` 检查本轮八个脚本及数据文件，`npm run check` 全部 29 项通过。工作区检查不含真人测试。未派工、提交、合并或推送。
