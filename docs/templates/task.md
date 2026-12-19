---
title: 模板 · 正式任务
kind: standard
subtype: template
status: 生效
review: 待审阅
updated: 2026-12-19
summary: 启动、追踪与交接正式任务的模板，包含开工通知、写入范围、验证与本地提交记录。
recent_change: 增加开工通知状态、生成文件、分批整理和本地提交的交接检查项。
change_record: docs/development/tasks/T-077-agent-workflow/records/2026-12-19-workflow.md
---

# 正式任务模板

复制到 `docs/development/tasks/T-编号-主题/task.md` 使用；编号顺次分配，不复用。普通小任务可仅保留本文件，较长过程记录放同目录 `records/`。

写入前按[工作区日常流程](../governance/workspace-workflow.md)通知开发总控。每批交付前自动整理并本地提交，实际提交号在交付回复中报告，后续交接时引用。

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

写清目标、范围外事项、独占写入路径、会被脚本改写的产物和共享文件负责人。

## 输入与依赖

列出工作目录、权威文档、固定提交、本地输入差异、依赖任务与潜在冲突。

## 完成条件与进度

- [ ] 可判断的成果与对应检查项
- [ ] 本批成果、源件、记录与验证证据已整理，暂存差异仅包含本任务改动。
- [ ] 已自动本地提交并复核，或已注明未提交的原因和保留范围。

## 过程记录

- 开工通知时间、收件人、写入范围与状态（已发送、待送达或总控直接承接）。待送达时附简报和原因。
- 交接时列出已提交版本、验证结果、剩余文件、阻塞与下一步。
- 链接本任务 `records/` 下的逐批修改与验证记录（无则写暂无）。
```
