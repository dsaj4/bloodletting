---
id: T-003
title: 核心内容库方法论架构、词条原典与 Batch 1 实体建设
kind: record
subtype: task
status: 已完成
review: 不适用
owner: 核心内容架构师与系统平衡设计师
updated: 2026-12-08
stage: 用户审阅全部通过，任务已收官
summary: 建立 Bloodletting 内容库方法论 Wiki、正交词条原典与首批 26 张实体卡，并完成逐拍水力学与极端反证复摆验算。
recent_change: 用户 2026-12-08 审阅全部通过，主线二 33 篇文档与入口正式生效，T-003 收官。
baseline: 3c46795（加工作区已审阅通过的主线一 wiki/01 与 rules/01–07；预留 T-002 给地图节点专项）
branch: codex/T-003-content-library-framework
---

# T-003 核心内容库方法论架构、词条原典与 Batch 1 实体建设

## 目标与范围

承接主线一已审阅通过的核心规则（[01-core-gdd-rules-wiki.md](../../../../workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md) 与 `rules/01`–`07`）及用户 2026-12-08 拍板通过的 `C1`–`C7` 顶层设计框架，在 `workspaces/gameplay-content/content/` 建立完整的内容方法论教科书、权威词条原典、首批最小可玩内容集（Batch 1 共 26 张实体卡）及纸面复摆验算体系。

### 已拍板核心框架口径（`C1`–`C7`）

- **`C1-A` 稳定编号**：语义五前缀（`HRT-` 心脏 / `BTL-` 瓶身 / `VSL-` 容器器物 / `RLC-` 非容器圣物 / `ENM-` 敌方原型），统一登记为 `kind: content` / `subtype: item`。
- **`C2-A` 心脏基准**：标准心血 `60 L`、基准流速 `2.0 L/s`、全局硬底线 `Q_min = 1.2 L/s`（多口每口 ≥ `0.6 L/s`）。
- **`C3-A` 瓶身标尺**：统一格容积 `2.0 L/格` + 全奇数列宽（标准 `5×5 / 10L行 / 50L`、宽腹 `7×4 / 14L行 / 56L`、细颈 `3×7 / 6L行 / 42L`）。
- **`C4-A` 浸没与终局**：`T_sub = 3.0s`（既有活水按剩余比例平滑折算）；局部漫顶心流 `+1.5 L/s` + 溢出 `0.5:1` 额外失血；`40s` 双边每 `5s` 阶梯血沸（心流 `+1.0 L/s`、回心 `-25%`，`55s+` 禁疗）。
- **`C5-A` 干扰边界**：Batch 1 保持 `rules/06` 四原语不动，【虹吸退潮】留作 Batch 2 候选提案；护盾 `3.0s`（上限 `50%` 最大心血）、预警 `1.2–1.5s`、震荡 `3/6 L`（`3.0s` 防连震）、割裂/凝血 `4.0s`。
- **`C6-A` 四档效率预算**：分流小杯 `1.00–1.25 EV/L`、重型基底 `1.60–1.85 EV/L`、词条辅件单摆 `0.50–0.80 EV/L` → 合炉 `2.00–2.35 EV/L`、浸没二手水 `1.10–1.40 EV/L`；纯基础回心 `< 0.75 L/L`，单池总回心 `< 1.0 × C_total`。
- **`C7` 首批配额**：`3` 卷方法论 Wiki + `2` 卷词条原典 + `26` 张实体卡（`3` 心 + `3` 瓶 + `14` 容器 + `3` 圣物 + `3` 敌方原型）+ 纸面复摆验算记录。

### 明确不做的内容与独占写入边界

- **独占写入边界**：
  - `workspaces/gameplay-content/content/`（含 `README.md`、`wiki/`、`lexicon/`、`items/`、`rehearsals/`）
  - `docs/development/tasks/T-003-content-library-framework/`（含 `task.md` 与 `records/`）
  - `docs/development/README.md`（仅登记 `T-003` 入口行）
- **严守红线**：
  - 严禁修改已通过的 `workspaces/gameplay-content/wiki/01` 与 `rules/01`–`07`；
  - 严禁修改 [版本基准](../../../governance/baseline.md) 与跨仓库只读调研库 `D:/yanzhou/` 下任何文件；
  - 不替预留任务 `T-002` 定案具体地图节点体系、事件机制、商店定价与局外元成长；
  - 所有新建内容与方法论文档 `review` 一律标为 `待审阅`、`recent_change` ≤100 字并挂载有效 `change_record`。

## 输入与依赖

- **核心规则权威输入（只读）**：
  - [01-core-gdd-rules-wiki.md](../../../../workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md) 与 `workspaces/gameplay-content/rules/01`–`07`
- **防回退与切片压测基准（只读）**：
  - [refinement-decision-ledger.md](../../../../explorations/EXP-001-core-gameplay-refinement/records/refinement-decision-ledger.md)（严守 `D-01`–`D-17`，绝不回退 `E-01`–`E-12`）
  - [R3-R4-01](../../../../explorations/EXP-001-core-gameplay-refinement/candidates/R3-R4-01-synergy-and-tempo-refinement.md) ｜ [R5-R6-01](../../../../explorations/EXP-001-core-gameplay-refinement/candidates/R5-R6-01-readability-and-slice-stress-test.md)
- **治理契约与模板**：
  - [AGENTS.md](../../../../AGENTS.md) ｜ [文档职责合同](../../../governance/document-contract.md) ｜ [工作区日常流程](../../../governance/workspace-workflow.md)
  - [wiki.md](../../../templates/wiki.md) ｜ [content-item.md](../../../templates/content-item.md) ｜ [record.md](../../../templates/record.md)
- **只读调研参考库**：[玩法调研参考库只读引用指南](../../../research/gameplay-library-ref.md)（重点参照 `SYS-spatial-inventory`、`SYS-spellcraft-programming`）

## 完成条件与进度

- [x] **阶段 A 整体框架拍板**：提交五大顶层框架提案、关键数值标尺表与 Batch 1 配额矩阵，获用户 2026-12-08 确认 `C1`–`C7`
- [x] **Batch B1 · 方法论 Wiki 与词条原典落盘**：建立 `T-003` 任务单、3 卷 `content/wiki/`、2 卷 `content/lexicon/` 与 `content/README.md`，通过 `npm.cmd run check`
- [x] **Batch B2 · 心脏、瓶身与基础活水容器落盘（13 张）**：落盘 `HRT-0001`–`0003`、`BTL-0001`–`0003` 与 `VSL-0001`–`0007`，通过 `npm.cmd run check`
- [x] **Batch B3 · 词条辅件、水位生态器物、圣物与敌方原型落盘（13 张）**：落盘 `VSL-0008`–`0014`、`RLC-0001`–`0003` 与 `ENM-0001`–`0003`，通过 `npm.cmd run check`
- [x] **Batch B4 · 纸面复摆验算与收官校验**：在 `content/rehearsals/` 完成全流派逐拍复摆与双重极端反证验算，同步索引与记录，通过 `npm.cmd run check` 后转 `待审阅`

## 过程记录

- `2026-12-08` · [Batch B1 落盘记录 · 方法论 Wiki 与正交词条原典构建](records/2026-12-08-batch-b1-framework-and-lexicon.md)
- `2026-12-08` · [Batch B2 落盘记录 · 心脏、瓶身与基础活水容器实体卡（13 张）](records/2026-12-08-batch-b2-hearts-bottles-base-vessels.md)
- `2026-12-08` · [Batch B3 落盘记录 · 词条辅件、水位生态、圣物与敌方原型卡（13 张）](records/2026-12-08-batch-b3-adjuncts-ecology-relics-enemies.md)
- `2026-12-08` · [Batch B4 落盘记录 · 四流派纸面复摆验算、极端反证与主线索引收官](records/2026-12-08-batch-b4-rehearsals-and-qa.md)
