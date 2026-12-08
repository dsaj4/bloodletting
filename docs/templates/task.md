---
title: 模板 · 正式任务
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-08
summary: 启动、追踪与交接正式任务的最小字段与正文结构（kind: record, subtype: task）。
recent_change: 初始化 Bloodletting 正式任务模板，对齐 kind: record 与 subtype: task 校验门禁。
---

# 正式任务模板

复制到 `docs/development/tasks/T-编号-主题/task.md` 使用；编号顺次分配，不复用。普通小任务可仅保留本文件，较长过程记录放同目录 `records/`。

```markdown
---
id: T-001
title: 任务名称
kind: record
subtype: task
status: 待开始
review: 不适用
owner: 负责人
updated: YYYY-MM-DD
stage: 当前阶段
summary: 一句话说明目标与范围。
recent_change: 100字以内概括最近一次任务推进。
baseline: 当前输入提交或基准版本
branch: codex/任务名
---

# T-001 任务名称

## 目标与范围

写清要解决的问题、明确不做的内容与独占写入边界。

## 输入与依赖

列出依据的权威文档、固定提交或依赖任务。

## 完成条件与进度

- [ ] 可判断的成果与对应检查项

## 过程记录

- 链接本任务 `records/` 下的逐批修改与验证记录（无则写暂无）。
```
