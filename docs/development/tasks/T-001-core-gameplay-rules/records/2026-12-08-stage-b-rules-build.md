---
title: 阶段 B 落盘记录 · 核心体验总纲 Wiki 与七卷原子系统规则构建
kind: record
subtype: change-log
status: 已完成
review: 不适用
updated: 2026-12-08
summary: 记录 T-001 阶段 B 在 workspaces/gameplay-content/ 首次落盘总纲 Wiki（wiki/01）与七卷原子核心规则（rules/01–07），并登记用户 2026-12-08 审阅通过收官事实。
recent_change: 补录用户 2026-12-08 逐卷审阅全部通过结论，wiki/01 与 rules/01–07 切换为已通过并生效。
change_record: docs/development/tasks/T-001-core-gameplay-rules/task.md
---

# 阶段 B 落盘记录 · 核心体验总纲 Wiki 与七卷原子系统规则构建

## 背景与固定输入

- **日期**：2026-12-08
- **承接任务**：[T-001 · 核心玩法设计细化检查与规则正文构建](../task.md)
- **前置拍板输入**：
  - [EXP-001 演进决策与防回退台账（D-01 至 D-17 / E-01 至 E-12）](../../../../../explorations/EXP-001-core-gameplay-refinement/records/refinement-decision-ledger.md)
  - [阶段 A 细化检查与拍板记录（Q1–Q9）](2026-12-08-stage-a-gap-audit.md)：除具体地图节点类型体系留待额外打磨外，其余推荐项全部确认；`Q1-A` 攻心/攻瓶四原语作为当前版本设计写入并明确标注可随整体设计调整不定死。
- **写入边界与纪律**：仅修改 `workspaces/gameplay-content/` 与 `docs/development/tasks/T-001-core-gameplay-rules/`；所有新建主系统文档均标 `review: 待审阅`，不触碰 `docs/governance/baseline.md` 与跨仓库只读调研库 `D:/yanzhou/`。

## 执行过程与登记明细

| 文件路径 | 变更类型 | `kind` / `subtype` / `wiki_order` | 核心职责与落盘要点 |
| --- | :---: | :---: | --- |
| [01-core-gdd-rules-wiki.md](../../../../../workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md) | 新建 | `wiki` / `overview` / `10` | 汇总体验定位、平台前提、四大概念灵魂、全局循环流程图、防回退红线（引用 `EXP-001`）及 7 份原子规则挂载总表 |
| [01-run-loop-and-map-exploration.md](../../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md) | 新建 | `rule` / `exploration` / `20` | 单局主循环骨架、经典路线图明牌预览接口、持久心血 + 胜后自动回充续航、远期多人共探 Boss 四条架构预留；**具体地图节点体系保留未决项待专项打磨** |
| [02-three-dimensional-progression.md](../../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md) | 新建 | `rule` / `economy` / `30` | 心脏/瓶身/器物三维度数据接口、单槽替换、换瓶越界自动退回暂存仓、战外整备 90° 旋转与零成本拆合规则 |
| [03-hydraulic-flow-and-conservation.md](../../../../../workspaces/gameplay-content/rules/03-hydraulic-flow-and-conservation.md) | 新建 | `rule` / `combat` / `40` | 命血同源流干即死、注水口拓扑与底线流速、无体积活水流、满溢悬停 1 劈 2 流量守恒、多股汇流、贴壁直坠与非容器圣物活水沾血规则 |
| [04-vessel-merging-and-synergy.md](../../../../../workspaces/gameplay-content/rules/04-vessel-merging-and-synergy.md) | 新建 | `rule` / `combat` / `50` | 仅容器纯几何共边必合并、留缝隔断与泄水道、100% 需水直加零折减、基础数值线性相加 + 同池词条交融与叠加口径、三档基准效率定位 |
| [05-water-level-and-submersion-ecology.md](../../../../../workspaces/gameplay-content/rules/05-water-level-and-submersion-ecology.md) | 新建 | `rule` / `combat` / `60` | 活水触发泄洪入底、瓶身几何与水位容积换算、顶缘 100% 浸没抽底水快充与触发消耗守恒、顶缘启/底缘止回差与等比例争水、淹顶统一转态、【洁净】底缘沾血、局部漫顶过载（可脱困）与 40s 每 5s 阶梯血沸 |
| [06-realtime-combat-and-cross-bottle-interference.md](../../../../../workspaces/gameplay-content/rules/06-realtime-combat-and-cross-bottle-interference.md) | 新建 | `rule` / `combat` / `70` | 无暂停纯单动词串行结算、敌方 1.2–1.5s 明牌预警、攻心/攻瓶四原语（**明确标注为当前版本设计，后续可调不定死**）、震荡防连震保护、护盾回心优先级与胜负判定 |
| [07-combat-information-and-interaction-contract.md](../../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md) | 新建 | `rule` / `combat` / `80` | 垂直单列双瓶信息暴露硬约束、战前实时水流虚线与融框预览契约、L1/L2/L3 分层与战中禁自动悬停遮挡（右键查 L2）、色彩弹道分轨与战后复盘归因契约 |
| [workspaces/gameplay-content/README.md](../../../../../workspaces/gameplay-content/README.md) | 更新 | `index` / `workspace` | 挂载主线一（`wiki_line: rules`）总纲 Wiki 与 `rules/01`–`07` 顺序导航入口 |
| [task.md](../task.md) | 更新 | `record` / `task` | 勾选阶段 A/B 完成项，状态切换为 `待审阅`，登记本阶段 B 记录链接 |

## 实际结果与证据

- **门禁与测试验证**：已实际运行 `npm.cmd run check` —— `check-workspace.mjs`（八大性质白名单、同类统一结构三段章节门禁、`recent_change` ≤100 字、任务身份与 `change_record` 溯源）通过，工作台与全仓零断链测试 **23/23 通过（0 失败）**；
- **主线连读验证**：已实际运行 `npm.cmd run map -- --wiki rules` —— 主线一（`wiki_line: rules`）完整按 `wiki_order: 10–80` 挂载 8 篇核心文档（`wiki/01` + `rules/01`–`07`），全部审阅状态均准确标注为 `待审阅`。

## 局限与下一步

- **显式保留的未决项（待后续专项任务/用户审阅）**：
  1. **具体地图节点类型体系、功能拆分与事件机制**（`rules/01` 未决项，遵照用户要求留待额外专项设计打磨）；
  2. **攻心 / 攻瓶四原语集合**（`rules/06` 当前版本设计，后续可随整体构筑与敌人原型调整迭代）；
  3. **具体数值标尺与首批实体内容**（胜后自动回充比例、标准瓶尺寸与行容积、浸没快充基准秒数、血沸每步加压斜率、具体心脏/瓶身/器物条目，留待后续内容库与数值验证任务）；
  4. **视觉样式与像素级 UI 规格**（交由 `workspaces/audiovisual-interaction/ui/` 承接 `rules/07` 交互契约）；
  5. **多人远程联机共探地图打 Boss 与连通器具体同步细则**（留待单人核心规则经审阅定型后单开专项任务）。
- **用户审阅结果（2026-12-08）**：用户逐卷审阅 `wiki/01` 与 `rules/01`–`07` 共 8 篇核心文档全部通过，已同步回写 `review: 已通过`、`reviewed: 2026-12-08` 与生效状态；`T-001` 正式收官，转入后续「地图探索专项设计」与「具体内容库框架与实体卡设计」两条下游任务。
