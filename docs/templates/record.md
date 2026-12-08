---
title: 模板 · 过程、验证与台账记录
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 变更记录、数值推演、审图板与交付台账等登记类文档的统一结构模板（kind: record）。
recent_change: 初始化 Bloodletting 过程、验证与台账记录统一模板。
---

# 模板 · 过程、验证与台账记录（`kind: record`）

用于任务 `records/`、内容推演验证、审图板与交付台账。

```markdown
---
title: <记录类型> · <主题>
kind: record
subtype: change-log | rehearsal | review-board | ticket | reference
status: 已完成 | 待审阅
review: 不适用
updated: YYYY-MM-DD
summary: 一句话概括本轮改动、推演或登记的核心事实。
recent_change: 100字以内概括本条记录的核心内容。
change_record: docs/development/tasks/T-XXX-主题/task.md
---

# <记录标题>

## 背景与固定输入

注明日期、触发决策、参考提交或固定输入基准。

## 执行过程与登记明细

逐文件或逐项列出改动内容、映射关系、推演步骤或审图明细。

## 实际结果与证据

列出实际运行的命令、验证通过范围与产物路径（未运行的检查写“未运行”）。

## 局限与下一步

明确未覆盖范围与仍需用户确认的事项。
```
