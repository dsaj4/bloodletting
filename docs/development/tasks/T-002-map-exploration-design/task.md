---
id: T-002
title: 经典路线地图节点体系与局内探索循环设计
kind: record
subtype: task
status: 已完成
review: 不适用
owner: 地图探索与局内循环设计师
updated: 2026-12-08
stage: 用户复审通过，rules/01–02 正式生效，任务已收官
summary: 承接 T-001 留白，定型 Bloodletting 三幕路线拓扑、七型奇遇增强节点体系、凝血与放血双轨经济及 3–5 件暂存仓收口，并回填核心规则 01–02。
recent_change: 用户 2026-12-08 复审通过 rules/01–02 全部回填内容，T-002 正式收官。
baseline: 217d1246a395127fac9cb901067a638bc13f3bcd
branch: codex/T-002-map-exploration-design
---

# T-002 经典路线地图节点体系与局内探索循环设计

## 目标与范围

承接已收官任务 [T-001](../T-001-core-gameplay-rules/task.md) 在 `rules/01` 与 `rules/02` 明确留白的经典路线地图节点体系与局内探索循环未决项，紧扣 **「命血同源持久续航 × 心脏/瓶身/器物三维进化 × 战前明牌针对换阵 × 兼容远期多人远程联机共探 Boss」**，分两阶段完成规则闭环：

1. **阶段 A · 地图探索机制打磨与方案裁决**：输出核心体验诊断、路线图拓扑与情报粒度、精简正交节点体系对比、局内经济与三维替换未决项方案、远期联机兼容性自检及规则改动范围建议，提请用户拍板。
2. **阶段 B · 正式落盘与全仓校验**：先固定 `T-001` 已通过核心规则基线提交（`217d124`），再按用户拍板结论严格遵守 [工作区日常流程 §2](../../../governance/workspace-workflow.md) 复审规范，直接回填更新 `rules/01` 与 `rules/02`（标 `review: 待审阅`、保留上次 `reviewed: 2026-12-08`、写入 `review_base` 与 `change_record`），留存逐文件变更记录并通过 `npm.cmd run check` 全仓门禁验证。

### 独占写入边界与严禁事项

- **独占写入边界**：
  - `docs/development/tasks/T-002-map-exploration-design/`（含 `task.md` 与 `records/`）
  - `docs/development/README.md`（仅登记 `T-002` 入口）
  - `workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md`
  - `workspaces/gameplay-content/rules/02-three-dimensional-progression.md`
- **严禁事项**：
  - 严禁触碰 `workspaces/gameplay-content/content/`（由并行任务 `T-003` 独占）、`docs/governance/baseline.md`、`workspaces/gameplay-content/wiki/01`、`rules/03`–`07` 及跨仓只读调研库 `D:/yanzhou/` 下任何文件；
  - 严守 [EXP-001 防回退台账](../../../../explorations/EXP-001-core-gameplay-refinement/records/refinement-decision-ledger.md) `D-01`–`D-17`，绝不回退 `E-01`–`E-12`（尤其严禁回退 `E-10` 纯阶段商店壳层或破坏水力学守恒铁律）；
  - 严禁脑补未拍板的具体数值参数，未定标参数一律显式保留在对应未决项。

## 输入与依赖

- **治理与复审规范**：[AGENTS.md](../../../../AGENTS.md) ｜ [文档职责合同](../../../governance/document-contract.md) ｜ [工作区日常流程](../../../governance/workspace-workflow.md)
- **固定基线提交**：`217d1246a395127fac9cb901067a638bc13f3bcd`（`T-001` 审阅通过核心规则权威基线）
- **核心规则权威源**：[01 核心 GDD 总纲](../../../../workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md) ｜ [rules/01](../../../../workspaces/gameplay-content/rules/01-run-loop-and-map-exploration.md) ｜ [rules/02](../../../../workspaces/gameplay-content/rules/02-three-dimensional-progression.md) ｜ `rules/03`–`07`
- **防回退基准与体验红线**：[EXP-001 决策与防回退台账](../../../../explorations/EXP-001-core-gameplay-refinement/records/refinement-decision-ledger.md) ｜ [体验标尺与反模式红线](../../../../explorations/EXP-001-core-gameplay-refinement/concept/02-tone-and-experience-bar.md)
- **只读调研参考库**：[玩法调研参考库只读引用指南](../../../research/gameplay-library-ref.md)（按需只读查阅 `SYS-tile-map`、`SYS-risk-reward-pushluck`、`SYS-shop-reroll-econ`）

## 完成条件与进度

- [x] **基线固定**：将 `EXP-001` 与 `T-001` 已通过核心规则成果做独立本地基线提交（`217d124`），未混入并行任务 `T-003` 文件
- [x] **阶段 A 拍板裁决**：完成核心体验诊断、候选方案对比、联机兼容性自检并获用户明确拍板（`T1 / I1 / N2 / E2 / H1 / R1 / 3–5 件较紧暂存仓软上限 / B1 + F1 / W1`）
- [x] **阶段 B 规则回填**：创建 `T-002` 任务页与变更记录，登记 [任务总入口](../../README.md)，并按复审规范回填 `rules/01` 与 `rules/02`
- [x] **全仓门禁校验与用户复审**：运行 `npm.cmd run check` 确认零错误、零断链、工作台全套测试通过（23/23），用户于 2026-12-08 确认 `rules/01`–`02` 均通过审阅并正式生效

## 过程记录

- `2026-12-08` · [阶段 A 拍板与阶段 B 规则回填变更记录](records/2026-12-08-map-exploration-and-economy-update.md)：记录 `M1`–`M9` 全部拍板结论、`rules/01`–`02` 逐文件变更明细、联机兼容自检与全仓校验结果。
