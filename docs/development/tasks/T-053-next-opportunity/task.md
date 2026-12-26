---
id: T-053
title: 上一战学到的东西，什么时候还能用
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 总设计与策划
updated: 2026-12-14
stage: 已完成行程重演、固定做法对照与离线观察页，结论待审阅
summary: 复查第一幕 35 条路线中的追击与工坊投资，比较再次相遇、固定带盾、临场调整和换阵的代价。
recent_change: 完成两次休整演练和对调试排，以固定做法复核两组相反结局，保留原图的建议待审阅。
change_record: explorations/EXP-009-content-generation/research/return-results.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与第一幕原型及 EXP-009 工作副本
branch: codex/first-playable
---

# T-053 上一战学到的东西，什么时候还能用

## 目标与范围

用户确认继续深入[战败学习的后续问题](../../../../explorations/EXP-009-content-generation/lesson.md)。在 [EXP-009](../../../../explorations/EXP-009-content-generation/README.md) 核实同幕实践与跨局再遇，另维护本页和[任务总入口](../../README.md)。不修改原型、正式规则或内容库，不派工、不推送。

## 输入与依赖

- [上轮证据](../../../../explorations/EXP-009-content-generation/research/lesson-results.md)、[第一幕原型](../../../../prototypes/first-playable/README.md)与[原型地图及节点操作](../../../../prototypes/first-playable/src/run.js)。
- [路线和情报契约](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md)、[战外整备](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md)、[战斗信息](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md)。

## 完成条件与进度

- [x] 核读三款参照，梳理地图上首次可见、付钱与再遇时点。
- [x] 比较可达路线和不同奖励、操作表的实际行程，分开同题、相似判断和照搬的代价。
- [x] 若发现共通的机会缺口，只试一项隔离变化，记录受益、受损与替代做法。
- [x] 交付可操作的观察材料与后续 Agent 委托，检查脚本、文档、页面和工作区。

## 过程记录

- 2026-12-14 核对分支、输入提交、工作副本、项目与任务入口、上轮委托、规则、模板、原型地图和战斗逻辑。保留其他任务工作。
- 2026-12-14 读三款参照并核对情报。登记后枚举 35 条路线，对照快攻、关底和工坊。只在探索脚本中交换 3A、5B 的常规敌人。
- 2026-12-14 发现两次不同的休整可能夸大换阵的价值，追加共同做法及换种子检查。移除演练首屏的炮前暗示。确认的是继续研究，保留原图、评价办法和下一步均为建议。没有真人学习记录。

| 文件 | 修改与影响 | 实际检查 |
| --- | --- | --- |
| [return.md](../../../../explorations/EXP-009-content-generation/return.md) | 提出经验复用检查，撤回先前只看换盾的推断，交付下一轮委托 | 对照固定选择、到达条件和界面情报，proposal 地图收录 |
| [research/return-plan.md](../../../../explorations/EXP-009-content-generation/research/return-plan.md) | 预先登记两条经验、选路与一次试排的边界 | SHA-256 前缀 97F997FD418236C2 未变 |
| [research/return-references.md](../../../../explorations/EXP-009-content-generation/research/return-references.md) | 三款游戏的玩家判断、历史改动和本作可见时点 | 查阅公开材料与原型界面逻辑，未在三款游戏里重演 |
| [research/return-results.md](../../../../explorations/EXP-009-content-generation/research/return-results.md) | 区分完整路径、前缀、实际到达和例外，记录命令 | 按原图、对调和追加固定做法分别复核，record 地图收录 |
| [prototypes/return.cjs](../../../../explorations/EXP-009-content-generation/prototypes/return.cjs) | 沿用原型结算并列举路线，仅在探索对象中对调敌人 | 原图与试排各 35 条，原图第一次快攻有 15 种前缀 |
| [prototypes/return-atlas.cjs](../../../../explorations/EXP-009-content-generation/prototypes/return-atlas.cjs) | 比较常用、直承与对调三组，核对两次追击 | 默认与 `--other` 各 3 × 2,240 个计划。原图两次自流追击分别 16、0 |
| [prototypes/return-transfer.cjs](../../../../explorations/EXP-009-content-generation/prototypes/return-transfer.cjs) | 重演两组休整与提前按的影响 | 旧、新表各 64，核对 20 与 5 两处临界帧，另错开关底操作 |
| [prototypes/return-supply.cjs](../../../../explorations/EXP-009-content-generation/prototypes/return-supply.cjs) | 改变可选战利品和精修去向 | 四条原路线及一条试排行程各 128 组，核对报价与 7A 满血精修 |
| [prototypes/return-audit.cjs](../../../../explorations/EXP-009-content-generation/prototypes/return-audit.cjs) | 复核同价改投、换阵的损失和试排第二战 | 比较 128 组及错位复测。三条重复路线共 192 组两种投资均通关 |
| [prototypes/return-control.cjs](../../../../explorations/EXP-009-content-generation/prototypes/return-control.cjs) | 追加统一静养优先、带盾，比较前期止步和提前结束 | 默认重跑输出一致。四组双瓣及一组保留原心各 2,240 个计划。`--swap` 两组通过 |
| [prototypes/return-cases.cjs](../../../../explorations/EXP-009-content-generation/prototypes/return-cases.cjs) | 生成并重算演练所需状态 | `--write` 后再无参数比对通过，逐场核对案例事件，核对额外点击结果 |
| [prototypes/return-data.js](../../../../explorations/EXP-009-content-generation/prototypes/return-data.js) | 保存重算所得离线数据 | 8 种关底结果、12 种工坊安排、两版各 35 条路线 |
| [prototypes/return-lab.js](../../../../explorations/EXP-009-content-generation/prototypes/return-lab.js) | 两次选择、时间线、手动第三锤、路线、投资与导出 | Edge 测试早按、及时按、等到 12.017 秒、切换中止和 JSON 回读。长文字按纯文本显示 |
| [prototypes/return.html](../../../../explorations/EXP-009-content-generation/prototypes/return.html) | 提供离线演练，把原图与试排分开，不预设炮前目标 | Edge 1280、390、320 像素分别核对选项和两图全部行程。无页面脚本异常及横向溢出 |
| [README.md](../../../../explorations/EXP-009-content-generation/README.md) | 新增第十一轮入口 | 核对链接和 proposal 地图 |
| [任务总入口](../../README.md) | 登记任务 | 核对任务入口、index 地图与 Git 空白检查 |
| [task.md](task.md) | 记录范围、追加检查和文件归属 | record 地图收录，T-053 编号唯一 |

运行 `npm run map` 分类型检查七份文档，`node --check` 检查本轮九个脚本文件，`npm run check` 通过 29 项。检查范围为工作副本的文档与工具及探索重演。未修改原型和正式内容，未采纳玩法、提交或推送。
