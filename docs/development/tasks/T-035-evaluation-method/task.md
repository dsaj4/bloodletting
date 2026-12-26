---
id: T-035
title: 从六问到 Agent 可执行的设计评价
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-13
stage: 自动化对照和实机回放已完成，尚无真人证据
summary: 用首战、补救和整局通关实测 Agent 评价方法，提供玩家观察与原型战报核对工具。
recent_change: 完成六问的执行办法、单点上杯实机通关和玩家验证方案，复核五份自动化战报。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 及本地未提交的 T-024 与 EXP-005
branch: codex/first-playable
---

# T-035 从六问到 Agent 可执行的设计评价

## 目标与范围

用户要求深入研究如何从定性评价走向能指导 Agent 的设计判断，继续保持实用导向。只写本任务、任务总入口和 EXP-005 内的探索成果。沿用 T-033 的六问作为待检验假设。不开启派工，不改变原型、玩法、工作台与正式验收标准。

## 输入与依赖

- [T-033 任务](../T-033-quality-calibration/task.md)与[评价六问](../../../../explorations/EXP-005-quality-calibration/README.md)。
- [现行玩法规则和内容设计](../../../../workspaces/gameplay-content/README.md)、[第一幕原型](../../../../prototypes/first-playable/README.md)的工作副本与原有 QA 记录。现有本地变更未提交，提交号本身不能复原输入。

## 完成条件与进度

- [x] 把六问转成可区分的假设、观察、对照和结论边界。
- [x] 用原型验证不同判断会如何改变，包括跨战、跨策略、操作时序及容易误导的正面指标。
- [x] 给出无需预先告知答案的玩家验证办法，核查现有导出数据能支持什么结论。
- [x] 复跑工具，检查文档、来源和代码边界。

## 过程记录

- 2026-12-13 对照首战界面、现行规则和回放格式，先探索可区分的案例，再做结构化复测。因同时在做的另一任务使用了 T-034，本任务调整为 T-035，未改动对方内容。

| 文件 | 变化和影响 | 实际检查 |
| --- | --- | --- |
| [评价办法](../../../../explorations/EXP-005-quality-calibration/evaluation.md) | 列出六问的测试、反例和可下判断的范围。 | proposal 地图可查，文档校验通过。 |
| [玩家方案](../../../../explorations/EXP-005-quality-calibration/playtest.md) | 记录自然发现、理解迁移、感受和自愿复选，列研究来源。 | proposal 地图可查。真人试玩未运行。 |
| [对照记录](../../../../explorations/EXP-005-quality-calibration/research/decision-tests.md) | 区分合法路线、节拍、机会和同成本替代。 | 核对输入摘要、结果及 record 地图。 |
| [模拟脚本](../../../../explorations/EXP-005-quality-calibration/prototypes/matrix.cjs) | 内存模拟首战、150 个摆放变化、35 条路线、两类计时和圣所条件。 | Node.js 24.13.1 复跑，断言通过。 |
| [离线界面脚本](../../../../explorations/EXP-005-quality-calibration/prototypes/upper-ui.py) | 在原有界面走一条低操作复杂度路线。 | Python Playwright、Edge 离线运行通关，无页面错误。 |
| [原型直接导出](../../../../explorations/EXP-005-quality-calibration/research/evidence/upper.json) | 留存该次自动化输入、战前状态和三场结果。 | 原有 qa/replay.cjs 校验三战通过。 |
| [战报脚本](../../../../explorations/EXP-005-quality-calibration/prototypes/inspect.cjs) | 核对战斗后给出行为记录，不推断动机。 | upper、bell、elite、steady、loss 共 14 场复演通过。分别修改内存中的第一场余血，五次均拒绝。 |
| [探索入口](../../../../explorations/EXP-005-quality-calibration/README.md) | 在原六问之后增加问题二入口。 | proposal 地图可查，链接检查通过。 |
| [任务总入口](../../README.md)和本页 | 登记 T-035 的状态与交付。 | index 与 record 地图可查，编号检查通过。 |

`npm run check` 通过，29 项自动测试通过。仅生成本地探索与记录，未提交、未改动原型或正式规则。下一轮优先检验玩家能否解释同一场胜利里的不同策略，以及掌握分流后是否还自愿选择单点。
