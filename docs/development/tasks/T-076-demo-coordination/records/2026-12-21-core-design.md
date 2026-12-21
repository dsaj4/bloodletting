---
title: T-084 核心设计长期研究交接
kind: record
subtype: ticket
status: 已完成
review: 不适用
updated: 2026-12-21
summary: 登记 T-084 与 T-080 的分工、研究快照和已发布第一幕的区别。完成仅指范围登记。
recent_change: 固定 T-080 研究提交和第一幕体验参照，将确立目标的讨论交给独立专项。
change_record: docs/development/tasks/T-084-core-design/task.md
---

# 游戏核心设计长期研究交接

## 背景与固定输入

用户要求在[成长与平衡研究](2026-12-20-balance-handoff.md)基础上独立探索核心设计，先与用户讨论怎样使探索有效，再由专项为自己确立目标。总控自 `18f8051` 登记 [T-084](../../T-084-core-design/task.md)，不接管 T-080 工作树。

## 执行过程与登记明细

专用分支 `codex/core-design`。只写本树 `docs/development/tasks/T-084-core-design/` 和 `explorations/EXP-021-core-design/`，临时输出放本树 `.tmp/`。总控维护公共索引和版本交接。T-081 至 T-083 的样机不混入体验基准。

## 实际结果与证据

已核对 T-080 独立分支 `codex/progression-balance` 的 `1feb5a5df639708c7c2c75beb73aad8c37a6eadf`。从本树读取下列快照，主目录同名任务页仅是早期讨论稿。

```powershell
$study = '1feb5a5:docs/development/tasks/T-080-progression-balance'
git show "$study/task.md"
git show "$study/records/2026-12-20-autonomous-balance.md"
git show "$study/records/2026-12-20-reef2.md"
git show "$study/records/2026-12-20-voyage.md"
```

研究固定试玩有声摘要前缀 `7bea36b97d487c83`。A2 是试算候选，三幕使用了代理敌阵和交易。现行体验参照[第一幕 r1](2026-12-21-act1-release.md) 有声摘要前缀 `1d76ce4dde04af8f`，未采用这些试算。沿用用户已定的强化上限、多件配合、可零强化通关等原则。

## 局限与下一步

先讨论哪些体验值得验证、哪些证据足以改变判断。专项可把模拟中的分歧作为讨论起点。此次不安排新模拟、定时运行、正式规则变更或共享版本更新。
