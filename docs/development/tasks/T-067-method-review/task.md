---
id: T-067
title: 方法设计 Agent 的独立工作区与分阶段交接
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 方法设计交接准备
updated: 2026-12-15
stage: 已交付空白工作包及启动词，独立方法设计尚未启动
summary: 登记方法设计独立交接的分段材料、封存与复核边界、初始工作包指纹和检查。
recent_change: 完成独立工作区与启动词交付，验证跳步、错引、改判留痕和独立读者先答后读。
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 与 2026-12-15 本地工作副本
branch: codex/first-playable
---

# T-067 方法设计 Agent 的独立工作区与分阶段交接

## 目标与范围

按用户委托准备一个可供新 Agent 在无原对话上下文的情况下启动的工作区。先写自己的判断依据，再逐步披露研究，限制自我验证。交付说明、规则、启动词、隔离工作包与检查。仅维护本任务、两个目录索引及 [EXP-012](../../../../explorations/EXP-012-method-review/README.md) 的交接材料。运行包单独放在仓库外。未获派工、采纳、修改设计、提交或推送授权。

## 输入与依赖

- [正式玩法与内容](../../../../workspaces/gameplay-content/README.md)及[原型](../../../../prototypes/first-playable/README.md)，实际身份逐份核对。仓库旧基准页与单页审阅记录有时间差，本次不更新认可版本。
- [研究结项](../../archive/tasks/T-065-research-closeout/task.md)列出的 25 项及两组原始材料。交接读取工作副本，历史后续委托无效。
- [工作区日常流程](../../../governance/workspace-workflow.md)及[文档职责合同](../../../governance/document-contract.md)。主库任务入口本身含研究摘要，不作为独立会话起点。

## 完成条件与进度

- [x] 独立目录可直接打开，首屏和启动提示词不透露旧答案或手册框架。
- [x] 阶段材料、封存条件、处理分歧及自证风险的要求均可执行。
- [x] 在一次性样本上验证隔离、拒绝缺项、续接、交付与停机，正式包保持初始状态。
- [x] 检查工作区及研究输入，交付启动提示词，不启动新 Agent。

## 过程记录

- 2026-12-15 核对分支、现有未提交修改、模板、项目入口、结项和文件归属。
- 2026-12-15 先明确不改主库框架及正式设计。以本地工作副本取证，保持 T-065 结项。三份 `retire-*.md` 的 `change_record` 指向 T-047，但 [T-048 原任务](../T-048-keep-or-melt/task.md)逐份列入、结项索引亦指向 T-048。实际定位归 T-048，保留原文件及清单中的不一致说明。
- 2026-12-15 单独生成 `D:\BloodlettingRuns\Method-067`。只向新会话开放 `Work`。主持人保管 `START.txt` 及 `Desk`，`Reader` 要到最后封存才生成。初始 `Desk/pack.json` SHA-256 为 `3d4653caf50b1684a1adca50e079a72cb63f98ba5509ca7bec406e1a835e75f4`。数据来自工作副本，指纹识别输入，不证明审查独立性或方法质量。

| 文件 | 内容与影响 | 实际检查 |
| --- | --- | --- |
| [交接入口](../../../../explorations/EXP-012-method-review/README.md) | 给用户的开包、续接、终止和独立验证说明及唯一启动词 | 已核对运行包启动词和目录，proposal 地图收录 |
| [分阶段指令](../../../../explorations/EXP-012-method-review/research/protocol.md) | 工作约定、各阶段交付与陌生任务原文，仅主持人可通读 | 检查指令抽取、题目后置、文件名与章节，record 地图收录 |
| [prepare.cjs](../../../../explorations/EXP-012-method-review/prototypes/prepare.cjs) | 固定材料、去导航、核对归属、生成独立包 | 路径与摘要逐项比较，现有目录、主库内目录拒绝覆盖 |
| [gate.cjs](../../../../explorations/EXP-012-method-review/prototypes/gate.cjs) | 按序开放、核对输入、保存原稿与指纹、终止和独立使用者投递 | 临时包完整走通，跳步、缺项、错引、重复、变动及完结后续跑均拒绝 |
| [check.test.cjs](../../../../explorations/EXP-012-method-review/prototypes/check.test.cjs) | 仅以临时目录和机械样稿检查投递行为 | 7 项测试通过，含独立读者先保存初判再取手册，未执行方法审查 |
| [探索入口](../../../../explorations/README.md) | 登记 EXP-012，区分准备和执行 | index 地图收录，链接与空白检查通过 |
| [任务入口](../../README.md) | 登记 T-067，保留 T-065 结项和 T-066 任务 | index 地图收录，链接与空白检查通过 |
| [本页](task.md) | 记载范围、输入与检查 | record 地图收录，编号唯一 |

运行包核对 411 份原始来源和 414 个投递条目。包括 8 份玩法、31 份内容、1 份原型配置、52 个原型文件、293 个研究文件、25 份任务和 1 份结项，另生成 3 张表。原型的 `.tmp` 构建缓存未投递。正式工作包只运行 `node step.cjs status`，初始 8 份资料、0 份封存、输出和草稿为空。`node --check` 校验三个脚本。`npm run map` 按性质检查五页。`npm run check` 通过 33 项。

独立性限于空白会话、材料隔离、预先承诺及可核对的变更历史，无系统账号隔离。未执行新 Agent、未跑真人验证、未验收方法、未改正式设计和历史研究，未提交或推送。
