---
title: T-084 核心设计长期研究交接
kind: record
subtype: ticket
status: 已完成
review: 不适用
updated: 2026-12-21
summary: 登记 T-084 的研究输入、首幕成长与选择研究和自主试验范围。完成仅指交接登记。
recent_change: 用户已确认长期目标和第一阶段计划。专项已挂接独立分支，开始研究首幕成长与选择。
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

2026-12-21 18:16（北京时间），总控核实 T-084 对话 `01a29819-795a-7863-a7d1-a0422f69837b` 已启动。独立工作树 `C:/Users/Administrator/.codex/worktrees/5980/bloodletting` 从 `bcccf01` 干净检出，初始为分离头，能够定位上述 T-080 提交。当时已创建专用分支，待挂接。主树保留启动卡，后续以专项工作树的任务页为准。

启动登记前后，主目录检查均为 27/33，六项并行工具测试受规则 02 审阅状态影响。独立检出均为 22/23，已有 T-024 到 T-023 的历史断链。任务地图可检索到 T-084。

### 第一阶段开工

2026-12-21 19:04（北京时间），总控核实 `5980/bloodletting` 已挂接 `codex/core-design`，起点 `bcccf01`，核对时工作树和暂存区干净。上列研究快照、第一幕 r1 和用户提供的 `D:/Game` 参考资料均只读，写入范围不变。

用户已确认长期目标和第一阶段计划。研究聚焦有限内容下的组合深度、成长满足感和重复游玩价值。构筑主导胜负，战斗判断可部分弥补构筑不足，避免手速决定结果。首阶段从第一幕的成长与选择切入，考察玩家享受已有力量时，为什么仍会期待下一次成长。完整任务书、候选和验证进度由专项分支维护。

## 局限与下一步

首轮讨论已结束。专项可在独立范围内自主设计、试算、对照和淘汰候选。涉及核心定位变化、已定原则冲突、需要真人体验证据或拟正式采纳时，交用户判断。此次开工不改变正式规则、共享 Demo 或服务器版本。
