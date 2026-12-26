---
id: T-044
title: 从单个玩法到构筑生态
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-13
stage: 已交付构筑方法、换件推演和供给对照，未真人验证或采纳
summary: 从三款游戏提取构筑问题，用第一幕路线复查三战转向、早晚拿取、可替代性与奖励组合，形成 Agent 创作委托。
recent_change: 完成 12,288 次路线复跑、4096 个种子的报价查验和 192 种界面状态复核，记录适用范围。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与本地第一幕原型、EXP-005、EXP-009 工作副本
branch: codex/first-playable
---

# T-044 从单个玩法到构筑生态

## 目标与范围

用户确认继续研究构筑生态。以当前规则原型检验单件、组合和连续选择之间的关系，给出一位 Agent 可以独自执行的办法。只写本页、[任务入口](../../README.md)和 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 的本轮内容。其他工作副本只读，不派工，不改变正式设计、原型和基准。

## 输入与依赖

- [地图与恢复](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[三维整备](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)和[内容设计库](../../../../workspaces/gameplay-content/content/README.md)。
- [赤潮圣堂](../../../../prototypes/first-playable/README.md)、[前轮对照](../../../../explorations/EXP-009-content-generation/research/results.md)与[策略比较办法](../../../../explorations/EXP-005-quality-calibration/evaluation.md)。实际以本地输入文件为准，首幕不推及三幕。

## 完成条件与进度

- [x] 参照三款游戏，提出可检验的构筑问题。
- [x] 对照固定方案、转向、简单替代和实际获取成本，保留失败结果。
- [x] 从供给与替代讨论何时值得扩充，给出可再用的办法。
- [x] 复跑对照，检查文件和工作台入口。

## 过程记录

- 2026-12-13 已核查 Git、任务入口和在用探索。工作树已有其他任务改动，任务与探索按本轮增量维护。
- 2026-12-13 各轮开始前分别记录假设。先复查旧摆法和两次血契，后查 5B 路线中单格转向、进入供给的时机、相同出现率下的不同三选一。发现只让一方调整会反转结论，追加同场双方各八种安排。诊断性去除穿盾仅用于隔离实例。

| 文件 | 内容与影响 | 实际检查 |
| --- | --- | --- |
| [构筑组织与委托](../../../../explorations/EXP-009-content-generation/builds.md) | 把组件、局部换阵和长期选择分开，提议停止扩池的判断方式 | proposal 地图与链接检查通过 |
| [同类案例](../../../../explorations/EXP-009-content-generation/research/build-references.md) | 记录开发者说明、玩家选择和迁移边界 | 核对访谈、机制资料和原帖，未在原作中重演 |
| [第一轮计划](../../../../explorations/EXP-009-content-generation/research/build-plan.md) | 固定连续路线、支付与原有预测 | 前后 SHA-256 一致 |
| [追加设计](../../../../explorations/EXP-009-content-generation/research/build-extension.md) | 明确哪些信息来自首轮，固定首件和八种安排 | 前后 SHA-256 一致 |
| [路线实测](../../../../explorations/EXP-009-content-generation/research/build-results.md) | 记录失败、同局阶段转换与替代 | 与标准节拍、56 号节拍及扩展结果对照 |
| [供给实测](../../../../explorations/EXP-009-content-generation/research/build-offers.md) | 对比早晚报价、三种分发和同场价值 | 核对分母、分组与同种子收益 |
| [单局脚本](../../../../explorations/EXP-009-content-generation/prototypes/journey.cjs) | 调用原型完成连续合法移动、支付、奖励与恢复 | 逐节点断言，未向原型写入 |
| [单格试验](../../../../explorations/EXP-009-content-generation/prototypes/slots.cjs) | 两种上限、12 件、各 8 种安排 | 两组各 6144 次运行全部复现 |
| [替代测试](../../../../explorations/EXP-009-content-generation/prototypes/checks-route.cjs) | 旧题、移位、取消钩子、便宜替代与节拍打乱 | 固定三战、27 种替代和节拍敏感性复跑通过 |
| [供给计数](../../../../explorations/EXP-009-content-generation/prototypes/supply.cjs) | 同件多次出现、首战抽取和组合覆盖 | 220 种组合、4096 个种子，另取 96 条路径走全程或至失败核对 |
| [分发和同场比较](../../../../explorations/EXP-009-content-generation/prototypes/bundles.cjs) | 在纸面调整共现并复测同一手的两种选择 | 三种分发的单件概率均为 25%，同场预算对照通过 |
| [页面数据](../../../../explorations/EXP-009-content-generation/prototypes/branch-data.cjs) | 从真实结算取数 | 逐项核对样例与全部矩阵 |
| [三场战斗，同一个位置](../../../../explorations/EXP-009-content-generation/prototypes/builds.html) | 本地离线换件、全局对照与供给展示 | Edge 在 1366、390、320 像素宽分别检查 192 种状态和导航、重置，复看图表和截图 |
| [复跑入口](../../../../explorations/EXP-009-content-generation/prototypes/build-verify.cjs) | 独立检查数据、控制组和归因 | Node.js 24.13.1 执行 `--all` 通过 |
| [探索主页](../../../../explorations/EXP-009-content-generation/README.md) | 保留第一轮结论并接续第二轮 | proposal 地图可查 |
| [任务入口](../../README.md) | 增列本任务 | index 地图和 `git diff --check` 通过 |
| 本页 | 输入、边界与交付清单 | record 地图可查，编号唯一 |

`npm run check` 通过，29 项测试均通过。没有更改正式规则、实体库、游戏原型、其他任务或共享调研库，未派工、提交或推送。下一步建议先查第一份奖励是否会改变后续选路和花费，再判断如何设计长线投入。没有真实玩家行为、三幕验证或采纳决定。
