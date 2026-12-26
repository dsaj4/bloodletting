---
id: T-060
title: 战中美术基准、资产检索与历史归档
kind: record
subtype: task
status: 待审阅
review: 不适用
owner: 美术设计
updated: 2026-12-15
stage: 已完成整理、原位归档、查件与同帧验证，基准文字待审阅
summary: 汇总开场与战中美术基准、逐件查询、原位归档和同帧比较。区分已采用画法、试画、历史与未决项。
recent_change: 核对 393 份文件与 26 张内容卡。19 份旧文档退出默认目录，完成 25 个取样点的独立复绘和护盾改稿试验。
change_record: docs/development/tasks/T-060-art-baseline/records/2026-12-15-art.md
baseline: a03c3fe94a93458a8fb99deac72d5a54ce563331 及本地 T-041 用户通过的画面与源件
branch: codex/first-playable
---

# T-060 战中美术基准、资产检索与历史归档

## 目标与范围

用户要求治理美术相关工作区，归档过时方案，规范各项资产、关键要求与风格约束，让后续 Agent 能独立找到适用输入、修改位置、基准画面和验证方式。范围限于视听美术、相关探索归档标识、必要的入口与检查。不代定新画法、玩法、界面或正式工程，不改已确认图像和动画。

## 输入与依赖

[T-041 采纳记录](../T-041-ritual-table/task.md) · [美术工作区](../../../../workspaces/audiovisual-interaction/art/README.md) · [规则 07](../../../../workspaces/gameplay-content/rules/07-combat-information-and-interaction-contract.md) · [工作区日常流程](../../../governance/workspace-workflow.md)

## 完成条件与进度

- [x] 明确现行基准、可调整项和暂搁项，清理默认入口的旧指示。
- [x] 追踪资产与依赖，保护原稿、历史链接和比较工具。
- [x] 核对新任务能否按对象定位、快速检查、隔离改稿并回溯。

## 过程记录

- 2026-12-15 修改前核对 Git。现有美术文件大多未跟踪，另有其他任务在写入。以当前磁盘内容检查依赖、保留原稿和其他任务的工作。
- 改前拟将美术入口改为“先读现行美术基准，再按对象查源件和验证方法。战前灰度比较、风格卡和旧审图仅在复查对应阶段时读取。” 任务入口增加本任务。保留原有命令和其他工作区的行为。
- 2026-12-15 完成[美术基准](../../../../workspaces/audiovisual-interaction/art/baseline.md)、[资产登记](../../../../workspaces/audiovisual-interaction/art/assets.json)和[按对象改稿](../../../../workspaces/audiovisual-interaction/art/agent-workflow.md)。旧风格、审图与 UI 研究见[归档目录](../../../../workspaces/audiovisual-interaction/art/archive/README.md)。保留已通过画法规格和原样画面。
- 2026-12-15 检查 13 个对象、26 张内容卡、19 份原位归档。验证原型和并行比较输入不变，完成独立复绘和试改对照。连续拖动护盾时仍有局部差异。见[逐文件核验、已知差异及缺件](records/2026-12-15-art.md)。用户已通过的设计沿用 T-041，整理稿待审阅。
