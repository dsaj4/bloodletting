---
title: 多路线并行探索与收件
kind: proposal
subtype: exploration
status: 两期及同题重试已收件
review: 待审阅
updated: 2026-12-13
summary: 六条路线的原批 24 件与同题重试 20 件。首期 R01 已复建，后续按文件收件。
recent_change: B05、B06 已收齐，核实五位总控及二十位创作者的模型并提供新旧对照。
change_record: docs/development/tasks/T-034-astra63-retry/task.md
---

# EXP-004 多路线并行探索

## 目标与核心假设

相同游戏事实和观察事件下，独立创作者是否能找到有明显差异又可持续修改的表现方式？按[并行开发规格](../../workspaces/engineering-tools/parallel/README.md)建包与复验。每轮记录自己的游戏输入、假设和授权。

## 已知结论与未决问题

[T-030](../../docs/development/tasks/T-030-parallel-infrastructure/task.md) 完成工具建设。演示只读 [EXP-003](../EXP-003-clean-render/README.md) 里三路线各三段同期作品，D 组为不同题目的重建，未混入。历史意见写到本探索的 `records/EXP003/reviews/`。演示不会创建正式批次。

| 实际建包后按需生成 | 存放内容 |
| --- | --- |
| `records/<批次>/freeze.json` | 批次配置、实际导出文本、摘要、编号和排期 |
| `records/<批次>/<任务>/result.json` 与同级 `objects/` | 成功或失败回执、文件映射及按摘要保存的字节 |
| `records/<批次>/handoffs/` | 各路线总控复验与推荐 |
| `records/<批次>/reviews/` | 匿名与知情意见，按保存次序追加 |

[T-031](../../docs/development/tasks/T-031-r01-pilot/task.md) 已完成首期 R01 原生实时渲染试验。B01 为指定风格三件，B02 为自由表达一件。见[实测和预算](../../docs/development/tasks/T-031-r01-pilot/records/budget.md)及[统一 E03 勘误](../../docs/development/tasks/T-031-r01-pilot/records/2026-12-12-E03.md)。工作台选择 B01 或 B02，先对照再揭晓。历史演示与示例计划不计入四件。

[第二期 T-032](../../docs/development/tasks/T-032-parallel-dispatch/task.md) 的 B03 指定风格与 B04 自由表达分别收齐 15 件与 5 件。路线总控仅派发，无复建和评价。见[匿名总览](../../docs/development/tasks/T-032-parallel-dispatch/overview.png)。

[T-034](../../docs/development/tasks/T-034-astra63-retry/task.md) 在 B05 和 B06 使用 6.3 Astra 重做上述二十件。旧批使用 6.2 Sol。保留两批供同题对比，未做质量判定。

## 退出与采纳条件

用户决定保留、复测、移植或暂停的范围。保留完整失败记录。入选组件另立任务验证移植与规则回归，未获授权不改正式工作区。
