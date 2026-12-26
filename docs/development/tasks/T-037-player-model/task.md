---
id: T-037
title: 玩家模型与经验迁移
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-13
stage: 条件策略与离线判断题已完成，未做真人验证，未采纳
summary: 在 924 种摆位和 64 个首奖种子上检查条件决策，提供七道离线题、记录读取与设计改判方法。
recent_change: 记录预先预测、未通过项和追加实验，检查四种题序与反馈组合，完成复跑和文档检查。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与本地未提交的 EXP-005
branch: codex/first-playable
---

# T-037 玩家模型与经验迁移

## 目标与范围

用户确认继续研究玩家模型。用两个原型场景检验不同知识、尝试范围、目标和学习假设能否改变具体设计判断。写入本任务、[任务入口](../../README.md)和 EXP-005。原型、正式规则和验收标准只读。无并行派工，无真人数据。

## 输入与依赖

- [T-036 原型回查](../../../../explorations/EXP-005-quality-calibration/research/reward-check.md)、[评价方法](../../../../explorations/EXP-005-quality-calibration/evaluation.md)、[试玩观察](../../../../explorations/EXP-005-quality-calibration/playtest.md)。
- [本地首个可玩原型](../../../../prototypes/first-playable/README.md)的战前预览、奖励、战报与旅程，沿用已有时序控制。研究依据与适用限制在探索正文列出。

## 完成条件与进度

- [x] 固定哪些信息可以用于选择，写出新局面的相反预期。
- [x] 隔离做决定的策略和事后评分，检验学习、目标与可比较方案数。
- [x] 把结果落实到可区分解释的操作、提问和设计取舍，保留失败案例。
- [x] 复跑、核对来源和文档检查，明确真人验证缺口。

## 过程记录

- 2026-12-13 先核对首版界面和数据接口。前轮已有的结果用作示范，未用来证明模型可以预测真人。
- 2026-12-13 按预设比较条件执行，保留两处失准。对零释放局面、报价顺序和时序敏感性追加检查。第一版着重辨别多种可行解释，未拟合玩家群体。以下相对路径均指向本轮实际工作副本。

| 文件 | 变化与影响 | 实际检查 |
| --- | --- | --- |
| [运行前计划](../../../../explorations/EXP-005-quality-calibration/research/player-plan.md) | 固定预期、已知旧局面和比较分母。 | 批量计算前后 SHA-256 一致，record 地图可查。 |
| [实测记录](../../../../explorations/EXP-005-quality-calibration/research/player-results.md) | 区分计划、结果与后续补查，记录运行方式。 | 与脚本输出核对，Edge 离线核查 1B、2C 奖励和 3B 三次悬停。 |
| [玩家模型](../../../../explorations/EXP-005-quality-calibration/player-model.md) | 登记策略输入、相反预测、使用办法及改判条件。 | proposal 地图与文档检查通过。真人试验未运行。 |
| [选择逻辑](../../../../explorations/EXP-005-quality-calibration/prototypes/choices.cjs) | 仅接收展示字段或报价记忆。 | 用已知与未知报价、不同目标和未见败局测试。 |
| [战斗实验](../../../../explorations/EXP-005-quality-calibration/prototypes/player.cjs) | 复用前轮时序，比较候选范围和上游留满。 | Node.js 24.13.1 复跑，924 种摆位及补查断言通过。 |
| [报价实验](../../../../explorations/EXP-005-quality-calibration/prototypes/memory.cjs) | 比较先前接触、搜索次序、冻结记忆和工坊目标。 | 前后区段各 32 个种子，正反两序断言通过。 |
| [离线判断题](../../../../explorations/EXP-005-quality-calibration/prototypes/diagnosis.html) | 四对摆位、一次出手判断和两次奖励取舍。可选下载，页面不上传。 | Edge 离线完成 4 种组合、4 种视口宽度，核对桌面与移动截图。 |
| [题目与记录核对](../../../../explorations/EXP-005-quality-calibration/prototypes/probe.cjs) | 检查题设，读取定向作答并并列呈现条件预测。 | 4 份自动作答导出读回，改动摆位后 4 次均拒绝。核对 9 份提示和每对 64 组节拍。 |
| [探索入口](../../../../explorations/EXP-005-quality-calibration/README.md) | 区分自由观察、定向题和策略模拟，补充链接。 | proposal 地图及断链检查通过。 |
| [任务总入口](../../README.md) | 增列 T-037，保留并行任务登记。 | index 地图可查，`git diff --check` 通过。 |
| 本页 | 登记边界、证据和后续工作。 | record 地图可查，任务编号唯一。 |

`npm run check` 通过，29 项自动测试通过。未改动正式规则、游戏原型与验收标准，未提交。后续优先比较只看到战报和另获时机解释时的迁移表现。进入真人研究之前，模拟结论只用于安排设计对照。
