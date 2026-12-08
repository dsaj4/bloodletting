---
id: T-001
title: 核心玩法设计细化检查与规则正文构建
kind: record
subtype: task
status: 已完成
review: 不适用
owner: 核心玩法规则架构师
updated: 2026-12-08
stage: 用户逐卷审阅通过，任务已收官
summary: 承接 EXP-001 全部 17 项已拍板定案，完成遗留接口细化检查并在 workspaces/gameplay-content/ 正式构建核心体验 Wiki 与原子化系统规则正文。
recent_change: 用户 2026-12-08 逐卷审阅通过，wiki/01 与 rules/01–07 正式生效，T-001 收官。
baseline: 3c46795（工作树含 EXP-001 完整收官成果 D-01 至 D-17）
branch: codex/T-001-core-gameplay-rules
---

# T-001 核心玩法设计细化检查与规则正文构建

## 目标与范围

承接已收官探索 [EXP-001](../../../../explorations/EXP-001-core-gameplay-refinement/README.md) 锁定的全部核心定案（`D-01`–`D-17`）与淘汰防回退清单（`E-01`–`E-12`），完成**从“概念探索定型”到“正式主系统核心规则正文”的首次落地**，分两阶段推进：

1. **阶段 A · 细化检查与分卷架构对齐（先检查、再动笔）**：
   - 通盘审校 `D-01`–`D-17` 之间是否存在规则缝隙、边界冲突或未闭环接口，重点细化并提请用户拍板以下开放点：
     - **攻心 / 攻瓶跨瓶干扰细分机制**（承接 `D-11`，明确“攻击心脏”与“攻击瓶体”分别包含哪几类常规核心原语，不写冗长特例表）；
     - **水力学精细边界与基准节奏标定**（校验 `D-15` 合并 100% 需水直加下的单件/合并基准节奏、多股汇流注入计算、`D-14` 浸没抽水消耗与水位换算口径、漫顶/40s 阶梯血沸触发梯度）；
     - **经典地图探索节点与三维成长接口**（承接 `D-12`，定义单局地图节点类型、心脏/器物/瓶身替换强化边界及为远期远程联机共探 Boss 预留的规则接口）；
     - **核心规则分卷清单**：规划 `workspaces/gameplay-content/wiki/01-core-gdd-rules-wiki.md` 与 `workspaces/gameplay-content/rules/01`–`0N` 的精确文件划分与 `wiki_order` 顺序。
2. **阶段 B · 正式构建主系统规则正文**：
   - 在用户确认细化项与分卷清单后，严格按 [设计 Wiki 模板](../../../templates/wiki.md) 与 [玩法系统规则模板](../../../templates/rule.md) 在 `workspaces/gameplay-content/` 正式起草总纲 Wiki 与各原子系统规则正文；
   - 每份 `kind: rule` 必须严格包含三段统一结构章节（`## 核心职责与边界`、`## 核心规则正文`、`## 关联系统与未决项`）并挂载 `wiki_line: rules` 与递增 `wiki_order`；
   - 在本任务 `records/` 下留存逐批细化检查与落盘变更记录，将所有新建规则的 `change_record` 指向对应记录，并同步更新 [玩法与内容入口](../../../../workspaces/gameplay-content/README.md) 导航。

### 明确不做的内容与写入边界

- **独占写入边界**：`workspaces/gameplay-content/wiki/`、`workspaces/gameplay-content/rules/`、`workspaces/gameplay-content/README.md`、`docs/development/tasks/T-001-core-gameplay-rules/`（含 `records/`）。
- **严禁事项**：
  - 严禁推翻 `EXP-001` 台账中已锁定的 `D-01`–`D-17`，严禁把 `E-01`–`E-12` 换个名字塞回正式规则；
  - 核心规则正文**只写明确定型的常规核心规则**，不得对未拍板细节擅自补成默认行为，存在分歧时必须保留冲突交用户拍板；
  - 暂不展开庞大具体物品/配方/关卡全量实体库（`workspaces/gameplay-content/content/`）、长篇世界观剧情、具体引擎代码或美术管线；
  - 未经用户逐份审阅通过，**严禁**将新建正式规则标为 `review: 已通过` 或擅自修改 [版本基准](../../../governance/baseline.md) 中的 `accepted_design`；
  - 严禁修改跨仓库只读调研库 `D:/yanzhou/` 下任何文件。

## 输入与依赖

- **概念定案唯一权威源（`EXP-001` 收官留档）**：
  - [演进决策与防回退台账（D-01 至 D-17 / E-01 至 E-12）](../../../../explorations/EXP-001-core-gameplay-refinement/records/refinement-decision-ledger.md)
  - [概念种子卡（封板版）](../../../../explorations/EXP-001-core-gameplay-refinement/concept/01-core-concept-seed.md)
  - [体验标尺与四大反模式红线](../../../../explorations/EXP-001-core-gameplay-refinement/concept/02-tone-and-experience-bar.md)
  - 历轮详细方案与纸面压测证据：[R1-R2-02](../../../../explorations/EXP-001-core-gameplay-refinement/candidates/R1-R2-02-hydraulic-merge-and-realtime-refinement.md) ｜ [R3-R4-01](../../../../explorations/EXP-001-core-gameplay-refinement/candidates/R3-R4-01-synergy-and-tempo-refinement.md) ｜ [R5-R6-01](../../../../explorations/EXP-001-core-gameplay-refinement/candidates/R5-R6-01-readability-and-slice-stress-test.md)
- **项目治理与模板规范**：
  - [AGENTS.md](../../../../AGENTS.md) ｜ [文档职责合同](../../../governance/document-contract.md) ｜ [工作区日常流程](../../../governance/workspace-workflow.md) ｜ [版本基准](../../../governance/baseline.md)
  - [设计 Wiki 模板](../../../templates/wiki.md) ｜ [玩法系统规则模板](../../../templates/rule.md) ｜ [过程记录模板](../../../templates/record.md)
- **只读调研参考库**：[玩法调研参考库只读引用指南](../../../research/gameplay-library-ref.md)（按需三层漏斗只读查阅）

## 完成条件与进度

- [x] **阶段 A 细化检查**：完成 `D-01`–`D-17` 规则一致性审计，形成待拍板细化议题表（攻心/攻瓶细分机制、水力学精细口径、经典地图与三维接口、规则分卷清单）并获用户拍板确认（具体地图节点留作未决待专项打磨，`Q1-A` 标为当前版本可调设计）
- [x] **主线总纲 Wiki 落盘**：在 `workspaces/gameplay-content/wiki/` 创建核心体验与 GDD 规则总纲 Wiki（`kind: wiki`, `subtype: overview`, `wiki_line: rules`），以索引表挂载全部原子规则且不复制冗余细则
- [x] **原子系统规则正文落盘**：在 `workspaces/gameplay-content/rules/` 按流程顺序建立 `01`–`07` 核心规则正文（严格遵守 `rule.md` 三段章节、`recent_change` ≤100 字、`review: 待审阅`）
- [x] **导航与记录同步**：更新 `workspaces/gameplay-content/README.md` 导航，在 `docs/development/tasks/T-001-core-gameplay-rules/records/` 留存逐文件修改说明与自检证据，并更新本 `task.md` 状态为 `待审阅`
- [x] **全仓门禁校验通过**：运行 `npm.cmd run check` 确认零元数据错误、零模板门禁缺失、零断链且全部工作台测试通过，随后逐文件向用户汇报提请审阅

## 过程记录

- `2026-12-08` · [阶段 A 细化检查记录 · D-01 至 D-17 缝隙体检与规则分卷提案](records/2026-12-08-stage-a-gap-audit.md)：完成 17 项定案交叉缝隙审计并回填用户 `Q1`–`Q9` 拍板结论。
- `2026-12-08` · [阶段 B 落盘记录 · 核心体验总纲 Wiki 与七卷原子系统规则构建](records/2026-12-08-stage-b-rules-build.md)：正式构建 `wiki/01` 与 `rules/01`–`07` 共 8 份待审阅主系统规则文档，同步工作区导航并通过全仓 23/23 检查。
